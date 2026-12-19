import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { cors, sessionToken } = await authenticate.public.checkout(request);
  const url = new URL(request.url);
  const variantId: string | undefined =
    url.searchParams.get("variantId") ?? undefined;
  const dest = sessionToken.dest;
  const shopName = new URL(dest.includes("://") ? dest : `https://${dest}`)
    .host;

  const stockAlert = await db.inventory_stock_alert.findFirst({
    where: {
      shopName,
      variantId,
    },
  });
  return cors(
    Response.json({
      variantId,
      isZeroInventory: stockAlert?.status === "ZERO_STOCK",
      isLowInventory: stockAlert?.status === "LOW_STOCK",
      inventoryQty: stockAlert?.inventoryQty ?? null,
    }),
  );
};
