// Market-driven shops: what checkout reads, and the refresh on page load.
import type { PrismaClient } from "@prisma/client";
import { VARIANTSYNCSTATE } from "../graphql/Inventory_queries";
import { unauthenticated } from "../shopify.server";
import { canSellOut } from "./inventory-helpers.server";
import {
  getLowStockThreshold,
  processMarketInventory,
} from "./market-inventory.server";
import { isMarketDrivenShop } from "./market-shipping.server";
import { clearRegionStock } from "./region-stock.server";

const SHOP_TYPE_TTL_MS = 10 * 60 * 1000;
const STOCK_MAX_AGE_MS = 10 * 60 * 1000;

const shopTypes = new Map<string, { marketDriven: boolean; expires: number }>();

/** Cached, so that stock polling doesn't call Shopify every few seconds. */
export async function isMarketDrivenCheckout(
  shopName: string,
): Promise<boolean> {
  const cached = shopTypes.get(shopName);
  if (cached && cached.expires > Date.now()) return cached.marketDriven;

  const { admin } = await unauthenticated.admin(shopName);
  const marketDriven = await isMarketDrivenShop(admin);
  shopTypes.set(shopName, {
    marketDriven,
    expires: Date.now() + SHOP_TYPE_TTL_MS,
  });
  return marketDriven;
}

export type CheckoutDelivery = {
  country: string | null;
  optionName: string | null;
  /** Delivery option type at checkout: shipping, local, pickup, pickupPoint */
  type: string | null;
};

/** These come from the buyer's browser, so anything unexpected is ignored. */
export const parseCheckoutDelivery = (
  params: URLSearchParams,
): CheckoutDelivery => {
  const country = params.get("country");
  return {
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    optionName: params.get("shippingOption")?.trim().slice(0, 255) || null,
    type: params.get("deliveryType"),
  };
};

const toAlert = (
  variantId: string,
  stock: { status: string; available: number } | null,
) => ({
  variantId,
  isZeroInventory: stock?.status === "ZERO_STOCK",
  isLowInventory: stock?.status === "LOW_STOCK",
  inventoryQty: stock && stock.status !== "IN_STOCK" ? stock.available : null,
});

/** Same response shape as the delivery profile path. */
export async function getRegionStockAlert(
  db: PrismaClient,
  shopId: string,
  variantId: string,
  { country, optionName, type }: CheckoutDelivery,
) {
  // The engine only knows shipping stock, not store pickup or local delivery
  if (type === "pickup" || type === "local") return toAlert(variantId, null);

  if (!country) {
    // Address not entered yet: only certain if it is sold out everywhere
    const regions = await db.region_stock.findMany({
      where: { shopId, variantId },
      select: { status: true },
      distinct: ["status"],
    });
    const soldOutEverywhere =
      regions.length === 1 && regions[0].status === "ZERO_STOCK";
    return toAlert(
      variantId,
      soldOutEverywhere ? { status: "ZERO_STOCK", available: 0 } : null,
    );
  }

  const region = await db.region_stock.findUnique({
    where: { shopId_variantId_region: { shopId, variantId, region: country } },
    include: { options: { where: { isCarrierCalculated: false } } },
  });
  if (!region) return toAlert(variantId, null);

  // Carrier and translated names don't match: use the region total for those
  const option = region.options.find(({ name }) => name.trim() === optionName);
  return toAlert(
    variantId,
    option ?? { status: region.status, available: region.totalAvailable },
  );
}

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
 * Refreshes a variant when checkout loads. One light query decides whether the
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
