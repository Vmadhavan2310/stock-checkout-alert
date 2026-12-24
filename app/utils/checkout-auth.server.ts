import { authenticate, unauthenticated } from "../shopify.server";

// Sent by the checkout extension while development runs through ngrok.
const CORS_HEADERS =
  process.env.NODE_ENV === "production" ? [] : ["ngrok-skip-browser-warning"];

// A shop's domain -> GID mapping never changes, so one lookup per process is
// enough. Without this, every stock poll costs an Admin API call.
const shopIds = new Map<string, string>();

/**
 * Authenticates a checkout extension request. Also answers CORS preflights
 * (by throwing the response), so every route using it needs a `loader`.
 */
export async function authenticateCheckout(request: Request) {
  const { cors, sessionToken } = await authenticate.public.checkout(request, {
    corsHeaders: CORS_HEADERS,
  });

  const { dest } = sessionToken;
  const shopName = new URL(dest.includes("://") ? dest : `https://${dest}`)
    .host;

  return { cors, shopName };
}

/** Loader for POST-only checkout routes: handles preflight, rejects the rest. */
export async function preflightOnlyLoader({ request }: { request: Request }) {
  const { cors } = await authenticateCheckout(request);
  return cors(Response.json({ error: "Method not allowed" }, { status: 405 }));
}

export async function getShopId(shopName: string): Promise<string> {
  const cached = shopIds.get(shopName);
  if (cached) return cached;

  const { admin } = await unauthenticated.admin(shopName);
  const response = await admin.graphql(`query ShopId { shop { id } }`);
  const shopId = (await response.json())?.data?.shop?.id;
  if (!shopId) throw new Error(`Unable to resolve shop ID for ${shopName}`);

  shopIds.set(shopName, shopId);
  return shopId;
}

export const isGid = (value: unknown, type: string): value is string =>
  typeof value === "string" &&
  new RegExp(`^gid://shopify/${type}/\\d+$`).test(value);
