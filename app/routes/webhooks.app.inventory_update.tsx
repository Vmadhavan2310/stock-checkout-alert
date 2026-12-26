import { authenticate } from "app/shopify.server";
import { ActionFunctionArgs } from "react-router";
import { InventoryLevelPayload } from "app/types";
import {
  getLowStockThreshold,
  processMarketInventory,
} from "app/utils/market-inventory.server";
import {
  isMarketDrivenShop,
  type AdminClient,
} from "app/utils/market-shipping.server";
import db from "../db.server";
import { GETSHOPLOCATIONANDVARIANTDETAILS } from "../graphql/Inventory_queries";
import {
  canSellOut,
  clearStockAlert,
  getProfileLocationIds,
  getTotalAvailableQuantity,
  shouldProcessInventory,
  updateInventoryStockAlert,
} from "app/utils/inventory-helpers.server";

/** Never throws: nothing is waiting for the result. */
async function updateStock(
  admin: AdminClient,
  shop: string,
  { inventory_item_id, location_id, updated_at }: InventoryLevelPayload,
) {
  const startedAt = Date.now();
  const inventoryItemId = `gid://shopify/InventoryItem/${inventory_item_id}`;
  const locationId = `gid://shopify/Location/${location_id}`;

  try {
    if (await isMarketDrivenShop(admin, shop)) {
      // Market-driven shops
      await processMarketInventory({
        admin,
        shopName: shop,
        inventoryItemId,
        updatedAt: updated_at,
      });
      console.log(`[shipping-engine] Finished in ${Date.now() - startedAt}ms`);
    } else {
      // Delivery profile shops
      const resp = await admin.graphql(GETSHOPLOCATIONANDVARIANTDETAILS, {
        variables: {
          inventory_item_id: inventoryItemId,
          location_id: locationId,
        },
      });

      const result = await resp.json();
      const fetchedData = result?.data;

      const variant = fetchedData?.inventoryItem?.variant;
      if (!variant) return;

      if (!canSellOut(variant.inventoryItem?.tracked, variant.inventoryPolicy)) {
        await clearStockAlert(db, fetchedData.shop.id, variant.id);
        return;
      }

      const locationIds = getProfileLocationIds(fetchedData, locationId);

      if (!shouldProcessInventory(locationIds)) {
        console.log("skipped");
        return;
      }
      const totalQuantity = getTotalAvailableQuantity(fetchedData, locationIds);

      const stockAlertData = {
        shopId: fetchedData?.shop?.id,
        shopName: shop,
        variantId: fetchedData?.inventoryItem?.variant?.id,
        productId: fetchedData?.inventoryItem?.variant?.product?.id,
        inventoryItemId,
        inventoryQty: totalQuantity,
        lowStockThreshold: getLowStockThreshold(
          fetchedData?.shop?.metafield?.jsonValue?.stockAlert?.lowStockThreshold,
        ),
        updatedAt: new Date(updated_at),
      };
      await updateInventoryStockAlert(db, stockAlertData);
    }
  } catch (error) {
    // Unknown is not zero: leave the saved stock as it is
    console.error("[inventory-webhook] Calculation failed:", error);
  }
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { payload, admin, shop } = await authenticate.webhook(request);

  // No session: the app was uninstalled
  if (!admin) return new Response();

  // Not awaited: Shopify resends a webhook that isn't answered in 5 seconds
  void updateStock(admin, shop, payload as InventoryLevelPayload);

  return new Response();
};
