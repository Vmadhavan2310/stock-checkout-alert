import type { ActionFunctionArgs } from "react-router";
import { defaultConfig } from "app/constants";
import { VARIANTPROFILESTOCK } from "app/graphql/Inventory_queries";
import { unauthenticated } from "app/shopify.server";
import {
  canSellOut,
  clearStockAlert,
  updateInventoryStockAlert,
} from "app/utils/inventory-helpers.server";
import {
  getActiveProfileLocationIds,
  getTotalProfileAvailableQuantity,
} from "app/utils/stock-alert.utils";
import type { StockProfileData } from "extensions/checkout-alert-ui/src/types";
import db from "../db.server";
import {
  authenticateCheckout,
  isGid,
  preflightOnlyLoader,
} from "../utils/checkout-auth.server";
import {
  isMarketDrivenCheckout,
  syncRegionStock,
} from "../utils/region-checkout.server";

export const loader = preflightOnlyLoader;

export const action = async ({ request }: ActionFunctionArgs) => {
  const { cors, shopName } = await authenticateCheckout(request);

  if (request.method !== "POST") {
    return cors(
      Response.json({ error: "Method not allowed" }, { status: 405 }),
    );
  }

  const body = await request.json().catch(() => null);
  const variantId = body?.variantId;

  if (!isGid(variantId, "ProductVariant")) {
    return cors(
      Response.json({ error: "A valid variant ID is required" }, { status: 400 }),
    );
  }

  try {
    if (await isMarketDrivenCheckout(shopName)) {
      const found = await syncRegionStock(db, shopName, variantId);
      return cors(
        found
          ? Response.json({ success: true })
          : Response.json({ error: "Variant not found" }, { status: 404 }),
      );
    }

    const { admin } = await unauthenticated.admin(shopName);
    const resp = await admin.graphql(VARIANTPROFILESTOCK, {
      variables: { variantId },
    });
    const data = (await resp.json()).data as StockProfileData | undefined;

    if (!data?.productVariant) {
      return cors(
        Response.json({ error: "Variant not found" }, { status: 404 }),
      );
    }

    const { inventoryItem, inventoryPolicy, product } = data.productVariant;
    const locationIds = getActiveProfileLocationIds(data);

    // Without a location to count, 0 would mean "unknown", not "sold out"
    if (
      !canSellOut(inventoryItem.tracked, inventoryPolicy) ||
      locationIds.length === 0
    ) {
      await clearStockAlert(db, data.shop.id, variantId);
      return cors(Response.json({ success: true }));
    }

    // The threshold comes from the merchant's saved settings, never the buyer.
    const savedThreshold = Number(
      data.shop.metafield?.jsonValue?.stockAlert?.lowStockThreshold,
    );
    const lowStockThreshold =
      savedThreshold > 0
        ? savedThreshold
        : defaultConfig.stockAlert.lowStockThreshold;

    await updateInventoryStockAlert(db, {
      shopId: data.shop.id,
      shopName,
      variantId,
      productId: product.id,
      inventoryItemId: inventoryItem.id,
      inventoryQty: getTotalProfileAvailableQuantity(data, locationIds),
      lowStockThreshold,
      updatedAt: new Date(),
    });

    return cors(Response.json({ success: true }));
  } catch (error) {
    console.error("Failed to update stock alert:", error);
    return cors(
      Response.json({ error: "Failed to update stock alert" }, { status: 500 }),
    );
  }
};
