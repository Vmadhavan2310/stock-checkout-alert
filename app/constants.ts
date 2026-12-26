import { CheckoutConfigType } from "./types";

export const fallbackImage =
  "https://cdn.shopify.com/shopifycloud/shopify/assets/no-image-2048-5e88c1b20e087fb7bbe9a3771824e743c244f437e4f8ba93bbf7b11b53f7824c_280x.gif";

export const defaultConfig: CheckoutConfigType = {
  stockAlert: {
    enabled: true,
    lowStockThreshold: 5,
    showExactQuantity: true,
    allowRemove: true,
    lowStockMessage: "Only {{ Qty }} left in stock",
  },
  upsell: {
    enabled: true,
    title: "You might also like",
    maxProducts: 4,
    source: "related",
    fallbackToRelated: true,
    manualProducts: [],
    manualDisplay: "soldOut",
    hideUnavailable: false,
    removeAfterAdd: true,
    layout: "row",
    arrowPosition: "top"
  },
};

// What the settings page shows until the shop saves for the first time:
// everything off and no text. The checkout extension is also off until then.
export const initialConfig: CheckoutConfigType = {
  stockAlert: {
    ...defaultConfig.stockAlert,
    enabled: false,
    showExactQuantity: false,
    allowRemove: false,
    lowStockMessage: "",
  },
  upsell: {
    ...defaultConfig.upsell,
    enabled: false,
    title: "",
    hideUnavailable: false,
    removeAfterAdd: false,
  },
};

// Sample products for the previews. Prices are shown in the shop's currency.
export const fallbackProductsCheckout = [
  {
    id: "1",
    title: "Canvas tote bag",
    image: "https://cdn.shopify.com/static/sample-images/garnished.jpeg",
    price: "32.00",
    status: "low-stock",
  },
  {
    id: "2",
    title: "Teapots",
    image: "https://cdn.shopify.com/static/sample-images/teapot.jpg",
    price: "35.00",
    status: "out-of-stock",
  },
] as const;


export const fallbackProductsUpsell = [
  {
    productTitle: "Canvas tote bag",
    image: "https://cdn.shopify.com/static/sample-images/garnished.jpeg",
    variantTitle: "Default Title",
    price: "29.99",
  },
  {
    productTitle: "Sleeveless",
    image: "https://cdn.shopify.com/static/sample-images/bath.jpeg",
    variantTitle: "Default Title",
    price: "19.99",
  },
] as const;