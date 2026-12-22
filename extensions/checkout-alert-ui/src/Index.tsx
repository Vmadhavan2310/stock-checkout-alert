import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useCheckoutConfig } from "./hooks/useCheckoutConfig";
import { useInventoryAlert } from "./hooks/useInventoryAlert";
import { useReportAlertActivity } from "./hooks/useReportAlertActivity";
import { useStockThresholdSync } from "./hooks/useStockThresholdSync";
import { useZeroProductsSync } from "./hooks/useZeroProductsSync";

export default () => {
  render(<Index />, document.body);
};

function Index() {
  const { target, applyCartLinesChange, appMetafields, storage, sessionToken } =
    shopify;
  const line = target.value;

  const variantId = line.merchandise.id;
  const productId = line.merchandise.product.id;
  const productTitle = line.merchandise.title;

  const { stockAlert: stockConfig } = useCheckoutConfig(appMetafields);
  const inventoryAlert = useInventoryAlert(variantId, sessionToken);

  useZeroProductsSync(storage, productId, inventoryAlert.isZeroInventory);
  useStockThresholdSync(variantId, stockConfig.lowStockThreshold, sessionToken);

  const handleRemove = async () => {
    if (!stockConfig.allowRemove) return;

    try {
      await applyCartLinesChange({
        id: line.id,
        type: "removeCartLine",
        quantity: line.quantity,
      });
    } catch (error) {
      console.error("Remove line failed:", error);
    }
  };

  // Exactly what the UI below shows - activity is reported only for these
  const isZeroAlert = stockConfig.enabled && inventoryAlert.isZeroInventory;

  const isLowAlert =
    stockConfig.enabled &&
    !inventoryAlert.isZeroInventory &&
    inventoryAlert.isLowInventory &&
    inventoryAlert.inventoryQty <= stockConfig.lowStockThreshold;

  useReportAlertActivity(
    isZeroAlert ? "ZERO_STOCK" : isLowAlert ? "LOW_STOCK" : null,
    variantId,
    productTitle,
    sessionToken,
    productId
  );

  if (isZeroAlert) {
    return (
      <s-stack
        direction="inline"
        gap="small-300"
        alignItems="center"
        paddingBlockStart="small-500"
      >
        <s-badge tone="critical">Out of stock</s-badge>
        {stockConfig.allowRemove && (
          <s-button
            variant="secondary"
            accessibilityLabel={`Remove ${productTitle} from cart`}
            onClick={handleRemove}
          >
            Remove
          </s-button>
        )}
      </s-stack>
    );
  }

  if (!isLowAlert) return null;
  
  const lowStockMessage = stockConfig.lowStockMessage.replace(
    /\{\{\s*qty\s*\}\}/gi,
    stockConfig.showExactQuantity ? String(inventoryAlert.inventoryQty) : "",
  );

  return (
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
  );
}
