import type { ActionFunctionArgs } from "react-router";
import {
  deleteShopData,
  deleteShopDataBefore,
  isInstalled,
} from "app/utils/shop-data.server";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, admin, triggeredAt } = await authenticate.webhook(request);

  try {
    if (!(await isInstalled(admin))) {
      await deleteShopData(shop);
      return new Response();
    }

    // Arrived late: the shop has already reinstalled, so keep its new data
    const uninstalledAt = new Date(triggeredAt ?? NaN);
    if (Number.isNaN(uninstalledAt.getTime())) {
      throw new Error("Missing uninstall time");
    }
    await deleteShopDataBefore(shop, uninstalledAt);

    return new Response();
  } catch (error) {
    // Not a 200, so Shopify sends the webhook again
    console.error("[uninstall-webhook] Deleting shop data failed:", error);
    return new Response("Processing failed", { status: 503 });
  }
};
