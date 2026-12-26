import type { ActionFunctionArgs } from "react-router";
import { deleteShopData, isInstalled } from "app/utils/shop-data.server";
import { authenticate } from "../shopify.server";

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

      // Sent 48 hours after uninstall, as a backup to the uninstall webhook.
      // If the shop has reinstalled, that webhook already deleted the old data
      // and what is stored now belongs to the new installation.
      case "SHOP_REDACT":
        if (!(await isInstalled(admin))) await deleteShopData(shop);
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
