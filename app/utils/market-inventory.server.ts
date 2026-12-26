// Market-driven shipping flow: fetch the data, calculate, save.
import db from "../db.server";
import { defaultConfig } from "../constants";
import { canSellOut } from "./inventory-helpers.server";
import {
  evaluateRegionalInventory,
  getStockByLocation,
  resolveRegionShipping,
} from "./market-shipping";
import {
  fetchInventoryContext,
  fetchRegionMarkets,
  type AdminClient,
} from "./market-shipping.server";
import { clearRegionStock, saveRegionStock } from "./region-stock.server";

/**
 * The merchant's saved threshold, or the default if there isn't a valid one.
 * Rounded down, because the database only takes whole numbers.
 */
export const getLowStockThreshold = (saved: unknown): number => {
  const threshold = Math.floor(Number(saved));
  return threshold >= 1
    ? threshold
    : defaultConfig.stockAlert.lowStockThreshold;
};

export async function processMarketInventory({
  admin,
  shopName,
  inventoryItemId,
  updatedAt,
}: {
  admin: AdminClient;
  shopName: string;
  inventoryItemId: string;
  updatedAt: string;
}): Promise<void> {
  // Loaded side by side to save time. An early return below never reads the
  // markets, so their error is caught here too; the await further down throws.
  const marketsRequest = fetchRegionMarkets(admin, shopName);
  marketsRequest.catch(() => {});

  const context = await fetchInventoryContext(admin, inventoryItemId);
  if (!context) return;

  const variants = context.variants.filter((variant) =>
    canSellOut(context.tracked, variant.inventoryPolicy),
  );

  // Untracked or "continue selling" never sells out: no alerts, so no rows
  const neverSoldOut = context.variants
    .filter((variant) => !variants.includes(variant))
    .map(({ id }) => id);
  if (neverSoldOut.length > 0) {
    await clearRegionStock(db, context.shopId, neverSoldOut);
    console.log("[shipping-engine] Can't sell out, cleared:", neverSoldOut);
  }
  if (variants.length === 0) return;

  const regionShipping = resolveRegionShipping(await marketsRequest);
  const lowStockThreshold = getLowStockThreshold(context.savedThreshold);

  console.log(
    "[shipping-engine] Stock by location:",
    Object.fromEntries(getStockByLocation(context.inventoryLevels)),
  );

  for (const variant of variants) {
    const regionalInventory = evaluateRegionalInventory({
      shopId: context.shopId,
      shopName,
      variantId: variant.id,
      productId: variant.productId,
      inventoryItemId,
      collectionIds: variant.collectionIds,
      inventoryLevels: context.inventoryLevels,
      regionShipping,
      lowStockThreshold,
      updatedAt,
    });

    console.log(
      "[shipping-engine] Final payload:",
      JSON.stringify(regionalInventory, null, 2),
    );

    const saved = await saveRegionStock(db, {
      shopId: context.shopId,
      variantId: variant.id,
      updatedAt: new Date(updatedAt),
      result: regionalInventory,
    });
    console.log(
      saved
        ? "[shipping-engine] Saved to DB"
        : "[shipping-engine] Skipped: a newer result is already saved",
    );
  }
}
