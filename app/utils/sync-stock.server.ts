// Refreshes saved stock when a checkout loads, for both kinds of shops.
import { defaultConfig } from "app/constants";
import { VARIANTPROFILESTOCK } from "app/graphql/Inventory_queries";
import { unauthenticated } from "app/shopify.server";
import type { StockProfileData } from "extensions/checkout-alert-ui/src/types";
import db from "../db.server";
import {
  canSellOut,
  clearStockAlert,
  updateInventoryStockAlert,
} from "./inventory-helpers.server";
import { isMarketDrivenCheckout, syncRegionStock } from "./region-checkout.server";
import {
  getActiveProfileLocationIds,
  getTotalProfileAvailableQuantity,
} from "./stock-alert.utils";

// Keeps a large cart from hitting Shopify's Admin API rate limit
const SYNC_BATCH_SIZE = 5;

async function syncProfileStock(shopName: string, variantId: string) {
  const { admin } = await unauthenticated.admin(shopName);
  const resp = await admin.graphql(VARIANTPROFILESTOCK, {
    variables: { variantId },
  });
  const data = (await resp.json()).data as StockProfileData | undefined;
  if (!data?.productVariant) return;

  const { inventoryItem, inventoryPolicy, product } = data.productVariant;
  const locationIds = getActiveProfileLocationIds(data);

  // Without a location to count, 0 would mean "unknown", not "sold out"
  if (
    !canSellOut(inventoryItem.tracked, inventoryPolicy) ||
    locationIds.length === 0
  ) {
    await clearStockAlert(db, data.shop.id, variantId);
    return;
  }

  // The threshold comes from the merchant's saved settings, never the buyer.
  const savedThreshold = Number(
    data.shop.metafield?.jsonValue?.stockAlert?.lowStockThreshold,
  );

  await updateInventoryStockAlert(db, {
    shopId: data.shop.id,
    shopName,
    variantId,
    productId: product.id,
    inventoryItemId: inventoryItem.id,
    inventoryQty: getTotalProfileAvailableQuantity(data, locationIds),
    lowStockThreshold:
      savedThreshold > 0
        ? savedThreshold
        : defaultConfig.stockAlert.lowStockThreshold,
    updatedAt: new Date(),
  });
}

/** Never throws: one variant failing must not stop the others. */
export async function syncVariants(
  shopName: string,
  variantIds: string[],
): Promise<void> {
  try {
    const marketDriven = await isMarketDrivenCheckout(shopName);

    for (let i = 0; i < variantIds.length; i += SYNC_BATCH_SIZE) {
      await Promise.all(
        variantIds.slice(i, i + SYNC_BATCH_SIZE).map(async (variantId) => {
          try {
            if (marketDriven) await syncRegionStock(db, shopName, variantId);
            else await syncProfileStock(shopName, variantId);
          } catch (error) {
            console.error(`Failed to sync stock for ${variantId}:`, error);
          }
        }),
      );
    }
  } catch (error) {
    console.error("Failed to sync stock:", error);
  }
}
