const GENERIC_LOW_STOCK = "Low stock";

const fillQuantity = (message: string, qty: number) =>
  message.replace(/\{\{\s*qty\s*\}\}/gi, String(qty));

const hasPlaceholder = (text: string) => /\{\{.*?\}\}/.test(text);

/** Whether the message uses a placeholder other than {{ Qty }}. */
export const hasUnknownPlaceholder = (message: string) =>
  hasPlaceholder(fillQuantity(message, 0));

/**
 * What buyers see in checkout. Pass null to hide the quantity.
 * Keep in step with extensions/checkout-alert-ui/src/utils/text.ts: the
 * extension is bundled separately.
 */
export function formatLowStockMessage(message: string, qty: number | null) {
  const text = qty === null ? message : fillQuantity(message, qty);
  return hasPlaceholder(text) ? GENERIC_LOW_STOCK : text;
}
