import { VARIANTPROFILESTOCK } from "app/graphql/Inventory_queries";
import { authenticate, unauthenticated } from "app/shopify.server";
import { updateInventoryStockAlert } from "app/utils/inventory-helpers.server";
import db from "../db.server";
import {
  getActiveProfileLocationIds,
  getTotalProfileAvailableQuantity,
} from "app/utils/stock-alert.utils";
import { StockProfileData } from "extensions/checkout-alert-ui/src/types";
import { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  if (request.method !== "OPTIONS") {
    return new Response(null, { status: 405 });
  }

  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "7200",
    },
  });
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { cors, sessionToken } = await authenticate.public.checkout(request);
  const { variantId, threshold } = await request.json();

  if (!variantId || !threshold) {
    return cors(
      Response.json(
        { error: "Variant ID or Threshold is missed" },
        { status: 400 },
      ),
    );
  }

  const dest = sessionToken.dest;

  const shopName = new URL(dest.includes("://") ? dest : `https://${dest}`)
    .host;

  const { admin } = await unauthenticated.admin(shopName);

  const resp = await admin.graphql(VARIANTPROFILESTOCK, {
    variables: {
      variantId,
    },
  });

  const result = await resp.json();
  const fetchedData: StockProfileData = result.data ?? null;
  const locationIds = getActiveProfileLocationIds(fetchedData);
  const inventoryQty = getTotalProfileAvailableQuantity(
    fetchedData,
    locationIds,
  );

  const stockAlertData = {
    shopId: fetchedData?.shop?.id ?? null,
    shopName,
    variantId,
    productId: fetchedData?.productVariant?.id ?? null,
    inventoryItemId: fetchedData?.productVariant?.inventoryItem?.id ?? null,
    inventoryQty,
    lowStockThreshold: threshold,
    updatedAt: new Date(),
  };

  try {
    const dbResult = await updateInventoryStockAlert(db, stockAlertData);

    return cors(
      Response.json({
        success: true,
        message: "Stock alert updated successfully",
        data: dbResult,
      }),
    );
  } catch (error) {
    console.error("Failed to update stock alert:", error);

    return cors(
      Response.json(
        {
          success: false,
          message: "Failed to update stock alert",
        },
        { status: 500 },
      ),
    );
  }
};
