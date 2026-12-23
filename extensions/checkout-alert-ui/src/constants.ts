import { CheckoutConfig, InventoryAlert } from "./types";

export const API_BASE_URL =
  "https://alive-singing-confined.ngrok-free.dev/api";
export const STOCK_API_URL = `${API_BASE_URL}/checkout-stock`;
export const STOCK_SYNC_URL = `${API_BASE_URL}/sync-stock-alert`;

export const POLL_INTERVAL_MS = 5000;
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