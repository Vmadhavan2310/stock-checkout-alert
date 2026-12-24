import { authenticate } from "app/shopify.server";
import { ActionFunctionArgs } from "react-router";
import { InventoryLevelPayload } from "app/types";
import { processMarketInventory } from "app/utils/market-inventory.server";
import {
  isMarketDrivenShop,
  type AdminClient,
} from "app/utils/market-shipping.server";

/** Market-driven shops. Never throws: nothing is waiting for the result. */
async function updateMarketStock(
  admin: AdminClient,
  shopName: string,
  inventoryItemId: string,
  updatedAt: string,
) {
  const startedAt = Date.now();
  try {
    if (!(await isMarketDrivenShop(admin, shopName))) return;

    await processMarketInventory({ admin, shopName, inventoryItemId, updatedAt });
    console.log(`[shipping-engine] Finished in ${Date.now() - startedAt}ms`);
  } catch (error) {
    // Unknown is not zero: leave the saved stock as it is
    console.error("[shipping-engine] Calculation failed:", error);
  }
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { payload, admin, shop } = await authenticate.webhook(request);
  const { inventory_item_id, updated_at } = payload as InventoryLevelPayload;

  // No session: the app was uninstalled
  if (!admin) return new Response();

  const inventoryItemId = `gid://shopify/InventoryItem/${inventory_item_id}`;

  // Not awaited: Shopify resends a webhook that isn't answered in 5 seconds
  void updateMarketStock(admin, shop, inventoryItemId, updated_at);

  // Delivery profile shops
  // const resp = await admin?.graphql(GETSHOPLOCATIONANDVARIANTDETAILS, {
  //   variables: {
  //     inventory_item_id: inventoryItemId,
  //     location_id: locationId,
  //   },
  // });

  // const result = await resp?.json();
  // const fetchedData = result?.data;

  // const variant = fetchedData?.inventoryItem?.variant;
  // if (!variant) return new Response();

  // if (!canSellOut(variant.inventoryItem?.tracked, variant.inventoryPolicy)) {
  //   await clearStockAlert(db, fetchedData.shop.id, variant.id);
  //   return new Response();
  // }

  // const locationIds = getProfileLocationIds(fetchedData, locationId);

  // if (!shouldProcessInventory(locationIds)) {
  //   console.log("skipped");
  //   return new Response("Inventory processing skipped", {
  //     status: 200,
  //   });
  // }
  // const totalQuantity = getTotalAvailableQuantity(fetchedData, locationIds);

  // const stockAlertData = {
  //   shopId: fetchedData?.shop?.id,
  //   shopName: shop,
  //   variantId: fetchedData?.inventoryItem?.variant?.id,
  //   productId: fetchedData?.inventoryItem?.variant?.product?.id,
  //   inventoryItemId,
  //   inventoryQty: totalQuantity,
  //   lowStockThreshold:
  //     fetchedData?.shop?.metafield?.jsonValue?.stockAlert?.lowStockThreshold ??
  //     10,
  //   updatedAt: new Date(updated_at),
  // };
  // await updateInventoryStockAlert(db, stockAlertData);

  return new Response();
};
