import type { CheckoutConfigType } from "app/types";

/** What the merchant must fix before saving, or null if it can be saved. */
export function getSaveBlocker({
  stockAlert,
  upsell,
}: CheckoutConfigType): string | null {
  if (stockAlert.enabled && !stockAlert.lowStockMessage.trim()) {
    return "Please enter a low stock message.";
  }
  if (upsell.enabled && !upsell.title.trim()) {
    return "Please enter a smart upsell section title.";
  }
  if (upsell.source === "manual" && upsell.manualProducts.length === 0) {
    return "Please select at least one manual product.";
  }
  return null;
}
