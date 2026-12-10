import { authenticate } from "app/shopify.server";
import { ActionFunctionArgs } from "react-router";
import db from "../db.server";
import { FETCHVARIANT } from "../graphql/Inventory_queries";

type InventoryLevelPayload = {
  inventory_item_id: string;
  location_id: string;
  available: number;
  updated_at: string;
  admin_graphql_api_id: string;
};

export const loader = async ({ request }: any) => {
  console.log("nice");
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { payload, topic, shop, admin } = await authenticate.webhook(request);
  console.log(payload, topic);
  const { inventory_item_id, location_id, updated_at, available } =
    payload as InventoryLevelPayload;
  if (available <= 10) {
    const resp = await admin?.graphql(FETCHVARIANT, {
      variables: {
        inventory_item_id: `gid://shopify/InventoryItem/${inventory_item_id}`,
        location_id: `gid://shopify/Location/${location_id}`,
      },
    });
    const result = await resp?.json();
    const {
      inventoryItem: {
        variant: {
          id: variantId,
          title: variantTitle,
          product: { id: productId, title: productTitle },
        },
      },
      location: { name: locationName },
    } = result?.data;
    if (locationName !== "Shop location") return new Response();
    if (available <= 0) {
      await db.zero_stock.upsert({
        where: {
          variantId,
        },
        update: {
          variantId,
          productId,
          shop,
          created_at: new Date(updated_at),
          updated_at: new Date(updated_at),
          locationId: String(location_id),
          inventoryItemId: String(inventory_item_id),
        },
        create: {
          variantId,
          productId,
          shop,
          created_at: new Date(updated_at),
          updated_at: new Date(updated_at),
          locationId: String(location_id),
          inventoryItemId: String(inventory_item_id),
        },
      });

      await db.low_stock.deleteMany({
        where: {
          inventoryItemId: String(inventory_item_id),
        },
      });
    } else {
      await db.low_stock.upsert({
        where: {
          variantId,
        },
        update: {
          variantId,
          shop,
          inventoryQty: String(available),
          created_at: new Date(updated_at),
          updated_at: new Date(updated_at),
          locationId: String(location_id),
          inventoryItemId: String(inventory_item_id),
        },
        create: {
          variantId,
          shop,
          inventoryQty: String(available),
          created_at: new Date(updated_at),
          updated_at: new Date(updated_at),
          locationId: String(location_id),
          inventoryItemId: String(inventory_item_id),
        },
      });
      await db.zero_stock.deleteMany({
        where: {
          inventoryItemId: String(inventory_item_id),
        },
      });
    }
  } else {
    await db.zero_stock.deleteMany({
      where: {
        inventoryItemId: String(inventory_item_id),
      },
    });
    await db.low_stock.deleteMany({
      where: {
        inventoryItemId: String(inventory_item_id),
      },
    });
  }
  return new Response();
};
