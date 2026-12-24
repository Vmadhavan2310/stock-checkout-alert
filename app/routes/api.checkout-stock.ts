import type { LoaderFunctionArgs } from "react-router";
import db from "../db.server";
import {
  authenticateCheckout,
  getShopId,
  isGid,
} from "../utils/checkout-auth.server";
import {
  getRegionStockAlert,
  isMarketDrivenCheckout,
  parseCheckoutDelivery,
} from "../utils/region-checkout.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { cors, shopName } = await authenticateCheckout(request);
  const { searchParams } = new URL(request.url);
  const variantId = searchParams.get("variantId");

  if (!isGid(variantId, "ProductVariant")) {
    return cors(
      Response.json({ error: "A valid variant ID is required" }, { status: 400 }),
    );
  }

  try {
    const shopId = await getShopId(shopName);

    if (await isMarketDrivenCheckout(shopName)) {
      const delivery = parseCheckoutDelivery(searchParams);
      return cors(
        Response.json(
          await getRegionStockAlert(db, shopId, variantId, delivery),
        ),
      );
    }

    const stockAlert = await db.inventory_stock_alert.findUnique({
      where: { shopId_variantId: { shopId, variantId } },
    });

    return cors(
      Response.json({
        variantId,
        isZeroInventory: stockAlert?.status === "ZERO_STOCK",
        isLowInventory: stockAlert?.status === "LOW_STOCK",
        inventoryQty: stockAlert?.inventoryQty ?? null,
      }),
    );
  } catch (error) {
    console.error("Failed to read checkout stock:", error);
    return cors(
      Response.json({ error: "Failed to read stock" }, { status: 500 }),
    );
  }
};
