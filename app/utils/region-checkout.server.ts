// What checkout reads, and the market-driven refresh on page load.
import type { PrismaClient } from "@prisma/client";
import { VARIANTSYNCSTATE } from "../graphql/Inventory_queries";
import { unauthenticated } from "../shopify.server";
import { isGid } from "./checkout-auth.server";
import { canSellOut } from "./inventory-helpers.server";
import {
  getLowStockThreshold,
  processMarketInventory,
} from "./market-inventory.server";
import { isMarketDrivenShop } from "./market-shipping.server";
import { clearRegionStock } from "./region-stock.server";

const SHOP_TYPE_TTL_MS = 10 * 60 * 1000;
// Short, because market, shipping and location changes send us no webhook. Only
// stops many checkouts with the same product from repeating the calculation.
const STOCK_MAX_AGE_MS = 60 * 1000;

const shopTypes = new Map<string, { marketDriven: boolean; expires: number }>();

/** Cached, so that stock polling doesn't call Shopify every few seconds. */
export async function isMarketDrivenCheckout(
  shopName: string,
): Promise<boolean> {
  const cached = shopTypes.get(shopName);
  if (cached && cached.expires > Date.now()) return cached.marketDriven;

  const { admin } = await unauthenticated.admin(shopName);
  const marketDriven = await isMarketDrivenShop(admin, shopName);
  shopTypes.set(shopName, {
    marketDriven,
    expires: Date.now() + SHOP_TYPE_TTL_MS,
  });
  return marketDriven;
}

const MAX_LINES = 500; // Shopify's own cart limit

export type StockLine = {
  variantId: string;
  optionName: string | null;
  /** Delivery option type at checkout: shipping, local, pickup, pickupPoint */
  type: string | null;
};

export type StockRequest = {
  country: string | null;
  lines: StockLine[];
  syncVariantIds: string[];
};

const toText = (value: unknown) =>
  typeof value === "string" ? value.trim().slice(0, 255) || null : null;

/** This comes from the buyer's browser. Returns null if it isn't usable. */
export function parseStockRequest(body: unknown): StockRequest | null {
  const { country, lines, syncVariantIds } = (body ?? {}) as Record<
    string,
    unknown
  >;
  if (!Array.isArray(lines) || !lines.length || lines.length > MAX_LINES) {
    return null;
  }
  if (!lines.every((line) => isGid(line?.variantId, "ProductVariant"))) {
    return null;
  }

  const variantIds = new Set<string>(lines.map(({ variantId }) => variantId));
  const toSync = new Set(Array.isArray(syncVariantIds) ? syncVariantIds : []);

  return {
    country:
      typeof country === "string" && /^[A-Z]{2}$/.test(country)
        ? country
        : null,
    lines: lines.map((line) => ({
      variantId: line.variantId,
      optionName: toText(line.shippingOption),
      type: toText(line.deliveryType),
    })),
    // Only variants that are in the cart
    syncVariantIds: [...variantIds].filter((id) => toSync.has(id)),
  };
}

const toAlert = (
  variantId: string,
  stock: { status: string; available: number } | null,
) => ({
  variantId,
  isZeroInventory: stock?.status === "ZERO_STOCK",
  isLowInventory: stock?.status === "LOW_STOCK",
  inventoryQty: stock && stock.status !== "IN_STOCK" ? stock.available : null,
});

/** Shops still on delivery profiles: one query for the whole cart. */
export async function getProfileStockAlerts(
  db: PrismaClient,
  shopId: string,
  lines: StockLine[],
) {
  const rows = await db.inventory_stock_alert.findMany({
    where: { shopId, variantId: { in: lines.map((l) => l.variantId) } },
    select: { variantId: true, status: true, inventoryQty: true },
  });
  const byVariant = new Map(rows.map((row) => [row.variantId, row]));

  return lines.map(({ variantId }) => {
    const row = byVariant.get(variantId);
    return toAlert(
      variantId,
      row ? { status: row.status, available: row.inventoryQty } : null,
    );
  });
}

/** Market-driven shops: same response shape, one query for the whole cart. */
export async function getRegionStockAlerts(
  db: PrismaClient,
  shopId: string,
  country: string | null,
  lines: StockLine[],
) {
  const variantId = { in: lines.map((l) => l.variantId) };

  if (!country) {
    // Address not entered yet: only certain if it is sold out everywhere
    const rows = await db.region_stock.findMany({
      where: { shopId, variantId },
      select: { variantId: true, status: true },
      distinct: ["variantId", "status"],
    });
    return lines.map((line) => {
      const regions = rows.filter((row) => row.variantId === line.variantId);
      const soldOutEverywhere =
        !isCollected(line) &&
        regions.length === 1 &&
        regions[0].status === "ZERO_STOCK";
      return toAlert(
        line.variantId,
        soldOutEverywhere ? { status: "ZERO_STOCK", available: 0 } : null,
      );
    });
  }

  const rows = await db.region_stock.findMany({
    where: { shopId, variantId, region: country },
    include: { options: { where: { isCarrierCalculated: false } } },
  });
  const byVariant = new Map(rows.map((row) => [row.variantId, row]));

  return lines.map((line) => {
    const region = byVariant.get(line.variantId);
    if (!region || isCollected(line)) return toAlert(line.variantId, null);

    // Carrier and translated names don't match: use the region total for those
    const option = region.options.find(
      ({ name }) => name.trim() === line.optionName,
    );
    return toAlert(
      line.variantId,
      option ?? { status: region.status, available: region.totalAvailable },
    );
  });
}

// The engine only knows shipping stock, not store pickup or local delivery
const isCollected = ({ type }: StockLine) =>
  type === "pickup" || type === "local";

type VariantSyncState = {
  shop: {
    id: string;
    metafield: {
      jsonValue?: { stockAlert?: { lowStockThreshold?: number | string } };
    } | null;
  };
  productVariant: {
    inventoryPolicy: string;
    inventoryItem: { id: string; tracked: boolean };
  } | null;
};

/**
 * Refreshes a variant when checkout loads, and again every few minutes while it
 * stays open. One light query decides whether the
 * full calculation is needed. Returns false if the variant doesn't exist.
 */
export async function syncRegionStock(
  db: PrismaClient,
  shopName: string,
  variantId: string,
): Promise<boolean> {
  const { admin } = await unauthenticated.admin(shopName);
  const response = await admin.graphql(VARIANTSYNCSTATE, {
    variables: { variantId },
  });
  const data = (await response.json()).data as VariantSyncState | undefined;
  if (!data) throw new Error("Shopify returned no data");
  if (!data.productVariant) return false;

  const { shop, productVariant } = data;
  const { inventoryItem, inventoryPolicy } = productVariant;

  if (!canSellOut(inventoryItem.tracked, inventoryPolicy)) {
    await clearRegionStock(db, shop.id, [variantId]);
    return true;
  }

  const latest = await db.region_stock.findFirst({
    where: { shopId: shop.id, variantId },
    orderBy: { updated_at: "desc" },
    select: { updated_at: true, lowStockThreshold: true },
  });
  const threshold = getLowStockThreshold(
    shop.metafield?.jsonValue?.stockAlert?.lowStockThreshold,
  );
  const isFresh =
    latest !== null &&
    latest.lowStockThreshold === threshold &&
    Date.now() - latest.updated_at.getTime() < STOCK_MAX_AGE_MS;

  if (!isFresh) {
    await processMarketInventory({
      admin,
      shopName,
      inventoryItemId: inventoryItem.id,
      updatedAt: new Date().toISOString(),
    });
  }
  return true;
}
