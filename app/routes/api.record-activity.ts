import type { ActionFunctionArgs } from "react-router"; // or "@remix-run/node" on Remix
import { authenticate, unauthenticated } from "../shopify.server";
import { ActivityPayload, recordActivity } from "app/utils/record-activity";

const clip = (value?: string, maxLength = 255) =>
  value ? value.trim().slice(0, maxLength) : "";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { sessionToken, cors } = await authenticate.public.checkout(request);

  if (request.method !== "POST") {
    return cors(
      Response.json({ error: "Method not allowed" }, { status: 405 }),
    );
  }

  try {
    const dest = sessionToken.dest;
    const shopName = new URL(dest.includes("://") ? dest : `https://${dest}`)
      .host;

    const body = (await request.json()) as Partial<ActivityPayload>;

    if (!body?.type || !body?.variantId || !body?.productTitle || !body?.productId) {
      return cors(
        Response.json(
          {
            error: "Missing required fields: type, variantId, or productTitle",
          },
          { status: 400 },
        ),
      );
    }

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
        Response.json({ error: "Unable to resolve shopId" }, { status: 500 }),
      );
    }

    const activity = await recordActivity(shopId, shopName, {
      type: body.type,
      variantId: body.variantId,
      productTitle: clip(body.productTitle),
      replacedId: body.replacedId,
      replacedTitle: clip(body.replacedTitle),
      upsell_type: body.upsell_type,
      productId: body.productId
    });

    return cors(Response.json({ ok: true, activity }, { status: 200 }));
  } catch (error) {
    console.error("Failed to record activity:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";

    return cors(Response.json({ ok: false, error: message }, { status: 400 }));
  }
};
