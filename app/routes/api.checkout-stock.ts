
import { authenticate, unauthenticated } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import db from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { cors, sessionToken } =
    await authenticate.public.checkout(request);

  const url = new URL(request.url);
  const variantId = url.searchParams.get("variantId");

  if (!variantId) {
    return cors(
      Response.json(
        { error: "Variant ID is required" },
        { status: 400 },
      ),
    );
  }

  const dest = sessionToken.dest;

  const shopName = new URL(
    dest.includes("://") ? dest : `https://${dest}`,
  ).host;

  const { admin } = await unauthenticated.admin(shopName);

  const resp = await admin.graphql(`
    query {
      shop {
        id
      }
    }
  `);

  const result = await resp.json();
  const shopId = result?.data?.shop?.id;

  if (!shopId) {
    return cors(
      Response.json(
        { error: "Shop ID failed to fetch" },
        { status: 400 },
      ),
    );
  }

  const stockAlert = await db.inventory_stock_alert.findUnique({
    where: {
      shopId_variantId: {
        shopId,
        variantId,
      },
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
