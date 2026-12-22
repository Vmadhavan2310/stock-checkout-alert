import db from "../db.server";

export type RecommendationType = "manual" | "complementary" | "related";

export type ActivityPayload = {
  type: "LOW_STOCK" | "ZERO_STOCK" | "REPLACED";
  variantId: string; // the product the activity is about (X for REPLACED)
  productTitle: string;
  replacedId?: string; // optional: the sold-out variant (Y)
  replacedTitle?: string; // optional
  upsell_type?: RecommendationType; // optional
  productId?: string;
};

export async function recordActivity(
  shopId: string,
  shopName: string,
  payload: ActivityPayload,
) {
  const isReplaced = payload.type === "REPLACED";

  const replacedId = isReplaced ? (payload.replacedId ?? "") : "";
  const replacedTitle = isReplaced ? (payload.replacedTitle ?? "") : "";
  const upsell_type = isReplaced ? (payload.upsell_type ?? "none") : "none";
  const productId = payload?.productId ?? ''

  return await db.recentActivity.upsert({
    where: {
      shopId_type_variantId_replacedId: {
        shopId,
        type: payload.type,
        variantId: payload.variantId,
        replacedId,
      },
    },

    create: {
      shopId,
      shopName,
      type: payload.type,
      variantId: payload.variantId,
      productTitle: payload.productTitle,
      replacedId,
      replacedTitle,
      upsell_type,
      productId
    },

    update: {
      productTitle: payload.productTitle,
      replacedTitle,
      upsell_type,
      updatedAt: new Date(),
      productId
    },
  });
}
