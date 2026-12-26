import type { CheckoutConfigType } from "app/types";
import { hasUnknownPlaceholder } from "./low-stock-message";

/** What the merchant must fix before saving, or null if it can be saved. */
export function getSaveBlocker({
  stockAlert,
  upsell,
}: CheckoutConfigType): string | null {
  const { lowStockThreshold } = stockAlert;
  if (
    !Number.isInteger(lowStockThreshold) ||
    lowStockThreshold < 1 ||
    lowStockThreshold > 100
  ) {
    return "Low stock level must be a whole number from 1 to 100.";
  }
  if (stockAlert.enabled && !stockAlert.lowStockMessage.trim()) {
    return "Please enter a low stock message.";
  }
  if (stockAlert.enabled && hasUnknownPlaceholder(stockAlert.lowStockMessage)) {
    return "Only {{ Qty }} can be used in the low stock message.";
  }
  if (upsell.enabled && !upsell.title.trim()) {
    return "Please enter a smart upsell section title.";
  }
  if (
    upsell.enabled &&
    upsell.source === "manual" &&
    upsell.manualProducts.length === 0
  ) {
    return "Please select at least one manual product.";
  }
  return null;
}
