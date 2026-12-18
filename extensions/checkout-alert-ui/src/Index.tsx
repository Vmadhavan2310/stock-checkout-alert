import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";

const STOCK_API_URL =
  "https://credible-comfort-dwindling.ngrok-free.dev/api/checkout-stock";

const POLL_INTERVAL_MS = 5000;
const ZERO_PRODUCTS_KEY = "zeroProducts";

type InventoryAlert = {
  variantId: string;
  isZeroInventory: boolean;
  isLowInventory: boolean;
  inventoryQty: number;
};

type CheckoutConfig = {
  stockAlert: {
    enabled: boolean;
    lowStockThreshold: number;
    showExactQuantity: boolean;
    allowRemove: boolean;
    lowStockMessage: string;
  };
  upsell: {
    enabled: boolean;
    title: string;
    maxProducts: number;
    source: "related" | "complementary" | "manual";
    fallbackToRelated: boolean;
    manualProducts: unknown[];
    hideUnavailable: boolean;
    removeAfterAdd: boolean;
  };
};

const initialState: CheckoutConfig = {
  stockAlert: {
    enabled: true,
    lowStockThreshold: 9,
    showExactQuantity: true,
    allowRemove: true,
    lowStockMessage: "Only {{ Qty }} left in stock. Hurry!!",
  },
  upsell: {
    enabled: true,
    title: "You might also like",
    maxProducts: 6,
    source: "complementary",
    fallbackToRelated: true,
    manualProducts: [],
    hideUnavailable: true,
    removeAfterAdd: true,
  },
};

const INITIAL_ALERT: InventoryAlert = {
  variantId: "",
  isZeroInventory: false,
  isLowInventory: false,
  inventoryQty: 0,
};

const isSameAlert = (a: InventoryAlert, b: InventoryAlert) =>
  a.variantId === b.variantId &&
  a.isZeroInventory === b.isZeroInventory &&
  a.isLowInventory === b.isLowInventory &&
  a.inventoryQty === b.inventoryQty;

export default () => {
  render(<Index />, document.body);
};

function Index() {
  const checkoutConfigRef = useRef<CheckoutConfig>(initialState);

  const { target, applyCartLinesChange, storage, appMetafields } = shopify;

  const variantId = target.value.merchandise.id;
  const productId = target.value.merchandise.product.id;

  const [inventoryAlert, setInventoryAlert] =
    useState<InventoryAlert>(INITIAL_ALERT);

  // Subscribe to Shopify app metafields
  useEffect(() => {
    const updateConfig = () => {
      const entry = appMetafields.value.find(
        ({ target, metafield }) =>
          target.type === "shop" && metafield.key === "checkout_config",
      );

      try {
        const savedConfig = entry
          ? JSON.parse(String(entry.metafield.value))
          : {};

        checkoutConfigRef.current = {
          ...initialState,
          ...savedConfig,
          stockAlert: {
            ...initialState.stockAlert,
            ...savedConfig.stockAlert,
          },
          upsell: {
            ...initialState.upsell,
            ...savedConfig.upsell,
          },
        };
      } catch (error) {
        console.error("Checkout config parsing failed:", error);
        checkoutConfigRef.current = initialState;
      }
    };

    const unsubscribe = appMetafields.subscribe(updateConfig);
    updateConfig();

    return unsubscribe;
  }, [appMetafields]);

  // Poll inventory
  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;
    const controller = new AbortController();

    const checkInventory = async () => {
      try {
        const token = await shopify.sessionToken.get();

        const response = await fetch(
          `${STOCK_API_URL}?variantId=${encodeURIComponent(variantId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "ngrok-skip-browser-warning": "true",
            },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Stock request failed: ${response.status}`);
        }

        const data: InventoryAlert = await response.json();

        if (active) {
          setInventoryAlert((prev) => (isSameAlert(prev, data) ? prev : data));
        }
      } catch (error) {
        if (active) {
          console.error("Inventory polling error:", error);
        }
      } finally {
        if (active) {
          timeoutId = setTimeout(checkInventory, POLL_INTERVAL_MS);
        }
      }
    };

    checkInventory();

    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [variantId]);

  // Sync zero inventory products with storage
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const current = (await storage.read<string[]>(ZERO_PRODUCTS_KEY)) ?? [];

        if (cancelled) return;

        const exists = current.includes(productId);

        if (inventoryAlert.isZeroInventory && !exists) {
          await storage.write(ZERO_PRODUCTS_KEY, [...current, productId]);
        } else if (!inventoryAlert.isZeroInventory && exists) {
          await storage.write(
            ZERO_PRODUCTS_KEY,
            current.filter((id) => id !== productId),
          );
        }
      } catch (error) {
        console.error("Storage sync failed:", error);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [inventoryAlert.isZeroInventory, productId]);

  const stockConfig = checkoutConfigRef.current.stockAlert;

  const handleRemove = async () => {
    if (!stockConfig.allowRemove) return;

    try {
      await applyCartLinesChange({
        id: target.value.id,
        type: "removeCartLine",
        quantity: target.value.quantity,
      });
    } catch (error) {
      console.error("Remove line failed:", error);
    }
  };

  const lowStockMessage = stockConfig.lowStockMessage.replace(
    /\{\{\s*qty\s*\}\}/gi,
    stockConfig.showExactQuantity ? String(inventoryAlert.inventoryQty) : "",
  );

  const showStockAlert = stockConfig.enabled;
  console.log(stockConfig)

  return (
    <>
      {showStockAlert && inventoryAlert.isZeroInventory && (
        <s-stack
          direction="inline"
          gap="large"
          justifyContent="start"
          alignItems="center"
          paddingBlock="small"
        >
          <s-stack alignItems="center">
            <s-text tone="critical">Item Out of Stock</s-text>
          </s-stack>

          {stockConfig.allowRemove && (
            <s-press-button pressed onClick={handleRemove}>
              Remove
            </s-press-button>
          )}
        </s-stack>
      )}

      {showStockAlert &&
        !inventoryAlert.isZeroInventory &&
        inventoryAlert.inventoryQty <= stockConfig.lowStockThreshold &&
        inventoryAlert.isLowInventory && (
          <s-stack>
            <s-text tone="warning" type="small">
              {lowStockMessage}
            </s-text>
          </s-stack>
        )}
    </>
  );
}
