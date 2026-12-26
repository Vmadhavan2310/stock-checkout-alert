import type { ActionFunctionArgs } from "react-router";
import type { AdminClient } from "app/utils/market-shipping.server";
import { authenticate } from "../shopify.server";
import db from "../db.server";

/** Mandatory privacy webhooks. */
export const action = async ({ request }: ActionFunctionArgs) => {
  // Outside the try, so an invalid signature is answered with a 401
  const { shop, topic, admin } = await authenticate.webhook(request);

  try {
    switch (topic) {
      // No customer data is stored, so there is nothing to export or delete
      case "CUSTOMERS_DATA_REQUEST":
      case "CUSTOMERS_REDACT":
        break;

      // Sent 48 hours after uninstall
      case "SHOP_REDACT":
        // A working token means the shop has reinstalled: its data is in use
        if (admin && (await isTokenAccepted(admin))) break;
        await deleteShopData(shop);
        break;

      default:
        return new Response("Unsupported topic", { status: 404 });
    }

    return new Response();
  } catch (error) {
    // Not a 200, so Shopify sends the webhook again
    console.error(`[compliance-webhook] ${topic} failed:`, error);
    return new Response("Processing failed", { status: 503 });
  }
};

/** False only if Shopify rejects the token. Any other failure throws. */
async function isTokenAccepted(admin: AdminClient) {
  try {
    await admin.graphql(`query InstallCheck { shop { id } }`);
    return true;
  } catch (error) {
    if (error instanceof Response && error.status === 401) return false;
    throw error;
  }
}

async function deleteShopData(shop: string) {
  // Deleting region_stock also deletes its region_option_stock rows
  await db.$transaction([
    db.inventory_stock_alert.deleteMany({ where: { shopName: shop } }),
    db.recentActivity.deleteMany({ where: { shopName: shop } }),
    db.region_stock.deleteMany({ where: { shopName: shop } }),
    db.onboardingStatus.deleteMany({ where: { shop } }),
    db.session.deleteMany({ where: { shop } }),
  ]);
}
