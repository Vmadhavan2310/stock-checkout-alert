import type { CartLine } from "../product_recommendations";

type ApplyChange = typeof shopify.applyCartLinesChange;
// Line IDs aren't stable, so lines are always looked up right before a change
type GetLines = () => CartLine[];

const findLine = (getLines: GetLines, variantId: string) =>
  getLines().find((line) => line.merchandise.id === variantId);

/** Removes every unit of a variant. Resolves to false if Shopify refused. */
export async function removeVariant(
  apply: ApplyChange,
  getLines: GetLines,
  variantId: string,
): Promise<boolean> {
  const line = findLine(getLines, variantId);
  if (!line) return true;

  const result = await apply({
    type: "removeCartLine",
    id: line.id,
    quantity: line.quantity,
  });
  if (result.type === "error") {
    console.error("Remove line failed:", result.message);
  }
  return result.type === "success";
}

/**
 * Adds one unit of a variant. When it replaces a sold-out item, that line is
 * swapped in a single change: if the sold-out item stayed in the checkout,
 * Shopify would stop the buyer with an "Out of stock" dialog at payment.
 */
export async function addOrReplaceVariant(
  apply: ApplyChange,
  getLines: GetLines,
  variantId: string,
  soldOutVariantId?: string,
): Promise<boolean> {
  const soldOutLine = soldOutVariantId
    ? findLine(getLines, soldOutVariantId)
    : undefined;

  if (soldOutLine) {
    const swapped = await apply({
      type: "updateCartLine",
      id: soldOutLine.id,
      merchandiseId: variantId,
      quantity: 1,
      // These belong to the sold-out item, not to its replacement
      ...(soldOutLine.attributes.length ? { attributes: [] } : {}),
      ...(soldOutLine.merchandise.sellingPlan ? { sellingPlanId: null } : {}),
    });
    if (swapped.type === "success") return true;
    console.error("Replacing the line failed:", swapped.message);
  }

  const added = await apply({
    type: "addCartLine",
    merchandiseId: variantId,
    quantity: 1,
  });
  if (added.type === "error") {
    console.error("Add to cart failed:", added.message);
    return false;
  }

  if (soldOutVariantId) await removeVariant(apply, getLines, soldOutVariantId);
  return true;
}
