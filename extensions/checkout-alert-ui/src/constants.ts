import { CheckoutConfig, InventoryAlert } from "./types";

export const API_BASE_URL =
  "https://alive-singing-confined.ngrok-free.dev/api";
export const STOCK_API_URL = `${API_BASE_URL}/checkout-stock`;

export const POLL_INTERVAL_MS = 3000;
// With no checkout activity for this long, stock is checked less often. It
// never stops: a returning buyer can pay without us seeing any activity.
export const IDLE_AFTER_MS = 5 * 60 * 1000;
export const IDLE_POLL_INTERVAL_MS = 30000;
// After repeated failures the wait doubles each time, up to this
export const MAX_RETRY_INTERVAL_MS = 60000;
export const STOCK_TIMEOUT_MS = 10000;
// How often each cart line reads the shared result (local, no network)
export const SNAPSHOT_READ_MS = 500;
// Older results, such as from before a page reload, are ignored
export const SNAPSHOT_MAX_AGE_MS = 15000;
export const STOCK_SNAPSHOT_KEY = "stockSnapshot";
export const soldOutKey = (variantId: string) => `soldOut:${variantId}`;
// The sold-out item whose suggestions stay visible once the buyer adds one
export const UPSELL_ANCHOR_KEY = "upsellAnchor";
export const CONFIG_METAFIELD_KEY = "checkout_config";

export const DEFAULT_CONFIG: CheckoutConfig = {
  stockAlert: {
    enabled: true,
    lowStockThreshold: 9,
    showExactQuantity: true,
    allowRemove: true,
    lowStockMessage: "Only {{ Qty }} left in stock. Hurry!!",
  },
};

export const INITIAL_ALERT: InventoryAlert = {
  variantId: "",
  isZeroInventory: false,
  isLowInventory: false,
  inventoryQty: 0,
};