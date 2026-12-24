import type { ActionFunctionArgs } from "react-router";
import db from "../db.server";
import {
  authenticateCheckout,
  getShopId,
  preflightOnlyLoader,
} from "../utils/checkout-auth.server";
import {
  getProfileStockAlerts,
  getRegionStockAlerts,
  isMarketDrivenCheckout,
  parseStockRequest,
} from "../utils/region-checkout.server";
import { syncVariants } from "../utils/sync-stock.server";

export const loader = preflightOnlyLoader;

/**
 * Stock for the whole cart in one call. Alerts come back in the order of the
 * requested lines. Variants in `syncVariantIds` are also refreshed.
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  const { cors, shopName } = await authenticateCheckout(request);

  if (request.method !== "POST") {
    return cors(
      Response.json({ error: "Method not allowed" }, { status: 405 }),
    );
  }

  const body = parseStockRequest(await request.json().catch(() => null));
  if (!body) {
    return cors(
      Response.json({ error: "Invalid stock request" }, { status: 400 }),
    );
  }

  // Not awaited, so saved stock shows at once; the next poll reads the refresh
  if (body.syncVariantIds.length > 0) {
    void syncVariants(shopName, body.syncVariantIds);
  }

  try {
    const shopId = await getShopId(shopName);
    const alerts = (await isMarketDrivenCheckout(shopName))
      ? await getRegionStockAlerts(db, shopId, body.country, body.lines)
      : await getProfileStockAlerts(db, shopId, body.lines);

    return cors(Response.json({ alerts }));
  } catch (error) {
    console.error("Failed to read checkout stock:", error);
    return cors(
      Response.json({ error: "Failed to read stock" }, { status: 500 }),
    );
  }
};
