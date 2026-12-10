import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { cors } = await authenticate.public.checkout(request);
  const url = new URL(request.url);
  const variantId: string | undefined =
    url.searchParams.get("variantId") ?? undefined;

  const zeroInventoryResp = await db.zero_stock.findUnique({
    where: {
      variantId,
    },
  });

    const lowInventoryResp = await db.low_stock.findUnique({
      where: {
        variantId,
      },
    });
  

  return cors(
    Response.json({
      variantId,
      isZeroInventory: zeroInventoryResp?.variantId ? true : false,
      isLowInventory: lowInventoryResp?.variantId ? true : false,
      inventoryQty: lowInventoryResp?.inventoryQty ?? null
    }),
  );
};
