import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { CheckoutConfig, InventoryAlert } from "./types";

const STOCK_API_URL =
  "https://credible-comfort-dwindling.ngrok-free.dev/api/checkout-stock";

const STOCK_SYNC_URL =
  "https://credible-comfort-dwindling.ngrok-free.dev/api/sync-stock-alert";

const POLL_INTERVAL_MS = 5000;
const ZERO_PRODUCTS_KEY = "zeroProducts";

const initialState: CheckoutConfig = {
  stockAlert: {
    enabled: true,
    lowStockThreshold: 9,
    showExactQuantity: true,
    allowRemove: true,
    lowStockMessage: "Only {{ Qty }} left in stock. Hurry!!",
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
  const productTitle = target.value.merchandise.title;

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
  const showStockAlert = stockConfig.enabled;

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
console.log('hkjljl')
  //Initial Test

useEffect(() => {
  const controller = new AbortController();

  const syncStockAlert = async () => {
    try {
      const token = await shopify.sessionToken.get();

      const resp = await fetch(STOCK_SYNC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          variantId,
          threshold: stockConfig.lowStockThreshold,
        }),
        signal: controller.signal,
      });

      if (!resp.ok) {
        throw new Error(`Stock sync failed: ${resp.status}`);
      }

      const result = await resp.json();
      console.log("Stock sync result:", result);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      console.error("Stock sync error:", error);
    }
  };

  syncStockAlert();

  return () => controller.abort();
}, [variantId, stockConfig.lowStockThreshold]);

  return (
    <>
      {showStockAlert && inventoryAlert.isZeroInventory && (
        <s-stack
          direction="inline"
          gap="large"
          justifyContent="start"
          alignItems="center"
        >
          {stockConfig.allowRemove && (
            <s-stack
              direction="inline"
              gap="small-300"
              alignItems="center"
              paddingBlockStart="small-500"
            >
              <s-badge tone="critical">Out of stock</s-badge>
              <s-button
                variant="secondary"
                accessibilityLabel={`Remove ${productTitle} from cart`}
                onClick={handleRemove}
              >
                Remove
              </s-button>
            </s-stack>
          )}
        </s-stack>
      )}

      {showStockAlert &&
        !inventoryAlert.isZeroInventory &&
        inventoryAlert.inventoryQty <= stockConfig.lowStockThreshold &&
        inventoryAlert.isLowInventory && (
          <s-box
            background="transparent"
            borderRadius="base"
            paddingBlockStart="small-500"
          >
            <s-stack direction="inline" gap="small-300" alignItems="center">
              <s-icon type="alert-triangle" tone="warning" />
              <s-text type="small" tone="warning">
                {lowStockMessage}
              </s-text>
            </s-stack>
          </s-box>
        )}
    </>
  );
}
