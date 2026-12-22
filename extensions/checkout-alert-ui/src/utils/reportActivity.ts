import { API_BASE_URL } from "../constants";
import { RecommendationType } from "../product_recommendations";
import { authedFetch, SessionToken } from "./api";

export type ActivityPayload = {
  type: "LOW_STOCK" | "ZERO_STOCK" | "REPLACED";
  variantId: string; // the product the activity is about (X for REPLACED)
  productTitle: string;
  replacedId?: string; // REPLACED only: the sold-out variant (Y)
  replacedTitle?: string;
  upsell_type?: RecommendationType;
  productId?: string;
};

/** Fire-and-forget: never blocks or breaks the checkout UI. */
export function reportActivity(
  sessionToken: SessionToken,
  payload: ActivityPayload,
) {
  authedFetch(sessionToken, `${API_BASE_URL}/record-activity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch((error) => console.error("Report activity failed:", error));
}