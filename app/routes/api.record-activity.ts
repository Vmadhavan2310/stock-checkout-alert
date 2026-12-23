import type { ActionFunctionArgs } from "react-router";
import { ActivityPayload, recordActivity } from "app/utils/record-activity";
import {
  authenticateCheckout,
  getShopId,
  isGid,
  preflightOnlyLoader,
} from "../utils/checkout-auth.server";

const ACTIVITY_TYPES = ["LOW_STOCK", "ZERO_STOCK", "REPLACED"];
const UPSELL_TYPES = ["manual", "complementary", "related"];

const clip = (value: unknown, maxLength = 255) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

export const loader = preflightOnlyLoader;

export const action = async ({ request }: ActionFunctionArgs) => {
  const { cors, shopName } = await authenticateCheckout(request);

  if (request.method !== "POST") {
    return cors(
      Response.json({ error: "Method not allowed" }, { status: 405 }),
    );
  }

  const body = (await request
    .json()
    .catch(() => null)) as Partial<ActivityPayload> | null;
  const productTitle = clip(body?.productTitle);

  // This comes from the buyer's browser, so check every field before storing.
  if (
    !body?.type ||
    !ACTIVITY_TYPES.includes(body.type) ||
    !isGid(body.variantId, "ProductVariant") ||
    !isGid(body.productId, "Product") ||
    !productTitle ||
    (body.replacedId && !isGid(body.replacedId, "Product")) ||
    (body.upsell_type && !UPSELL_TYPES.includes(body.upsell_type))
  ) {
    return cors(
      Response.json({ error: "Invalid activity payload" }, { status: 400 }),
    );
  }

  try {
    const shopId = await getShopId(shopName);
    await recordActivity(shopId, shopName, {
      type: body.type,
      variantId: body.variantId,
      productTitle,
      replacedId: body.replacedId,
      replacedTitle: clip(body.replacedTitle),
      upsell_type: body.upsell_type,
      productId: body.productId,
    });

    return cors(Response.json({ ok: true }));
  } catch (error) {
    console.error("Failed to record activity:", error);
    return cors(
      Response.json({ error: "Failed to record activity" }, { status: 500 }),
    );
  }
};
