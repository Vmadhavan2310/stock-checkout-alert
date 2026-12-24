// Market-driven shipping flow: fetch the data, calculate, output the payload.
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
  const context = await fetchInventoryContext(admin, inventoryItemId);
  if (!context) return;

  // Untracked or "continue selling" never sells out: nothing to calculate
  const variants = context.variants.filter((variant) =>
    canSellOut(context.tracked, variant.inventoryPolicy),
  );
  if (variants.length === 0) {
    console.log("[shipping-engine] Can't sell out:", inventoryItemId);
    return;
  }

  const regionShipping = resolveRegionShipping(await fetchRegionMarkets(admin));
  const lowStockThreshold =
    context.savedThreshold > 0
      ? context.savedThreshold
      : defaultConfig.stockAlert.lowStockThreshold;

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

    // Final payload. Saving it to the DB is the next step.
    console.log(
      "[shipping-engine] Final payload:",
      JSON.stringify(regionalInventory, null, 2),
    );
  }
}
