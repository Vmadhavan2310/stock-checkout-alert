import type { InventoryAlert } from "../types";
import { getSelectedDelivery } from "./delivery";

export type Storage = typeof shopify.storage;
type CartLine = typeof shopify.target.value;
type DeliveryGroups = typeof shopify.deliveryGroups.value;

/** What the backend needs to know about one cart line. */
export type StockLine = {
  variantId: string;
  shippingOption?: string;
  deliveryType?: string;
};

/** The stock result for the whole cart, shared through extension storage. */
export type StockSnapshot = {
  savedAt: number;
  alerts: Record<string, InventoryAlert>;
};

export function getStockLine(
  line: CartLine,
  groups: DeliveryGroups | undefined,
): StockLine {
  const { optionName, type } = getSelectedDelivery(groups, line.id);
  return {
    variantId: line.merchandise.id,
    shippingOption: optionName,
    deliveryType: type,
  };
}

/** Line IDs aren't stable, so results are keyed by what stock depends on. */
export const stockKey = (country: string | undefined, line: StockLine) =>
  JSON.stringify([
    country ?? "",
    line.variantId,
    line.shippingOption ?? "",
    line.deliveryType ?? "",
  ]);
