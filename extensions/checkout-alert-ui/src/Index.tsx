import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useState } from "preact/hooks";
import { useCheckoutConfig } from "./hooks/useCheckoutConfig";
import { useInventoryAlert } from "./hooks/useInventoryAlert";
import { useReportAlertActivity } from "./hooks/useReportAlertActivity";
import { useStockPolling } from "./hooks/useStockPolling";
import { useZeroProductsSync } from "./hooks/useZeroProductsSync";
import { removeVariant } from "./utils/cartLines";
import { getStockLine } from "./utils/stockSnapshot";
import { formatLowStockMessage } from "./utils/text";

export default () => {
  render(<Index />, document.body);
};

function Index() {
  const {
    target,
    lines,
    applyCartLinesChange,
    appMetafields,
    storage,
    sessionToken,
    localization,
    deliveryGroups,
  } = shopify;
  const [removal, setRemoval] = useState<"idle" | "pending" | "failed">("idle");
  const line = target.value;

  const variantId = line.merchandise.id;
  const productId = line.merchandise.product.id;
  const productTitle = line.merchandise.title;

  const { stockAlert: stockConfig } = useCheckoutConfig(appMetafields);
  const country = localization.country.value?.isoCode;
  const cartLines = lines.value ?? [];

  // Every line runs its own copy of this extension, so only the first one
  // calls the API, for the whole cart. The rest read its result from storage.
  useStockPolling({
    enabled: cartLines[0]?.id === line.id,
    country,
    stockLines: cartLines.map((l) => getStockLine(l, deliveryGroups.value)),
    threshold: stockConfig.lowStockThreshold,
    sessionToken,
    storage,
  });
  const inventoryAlert = useInventoryAlert(
    storage,
    country,
    getStockLine(line, deliveryGroups.value),
  );

  useZeroProductsSync(storage, variantId, inventoryAlert.isZeroInventory);

  const handleRemove = async () => {
    if (!stockConfig.allowRemove) return;

    setRemoval("pending");
    try {
      const removed = await removeVariant(
        applyCartLinesChange,
        () => lines.value ?? [],
        variantId,
      );
      setRemoval(removed ? "idle" : "failed");
    } catch (error) {
      console.error("Remove line failed:", error);
      setRemoval("failed");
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
        <s-badge tone="critical">{shopify.i18n.translate("outOfStock")}</s-badge>
        {stockConfig.allowRemove && (
          <s-button
            variant="secondary"
            loading={removal === "pending"}
            accessibilityLabel={shopify.i18n.translate("removeProduct", {
              product: productTitle,
            })}
            onClick={handleRemove}
          >
            {shopify.i18n.translate("remove")}
          </s-button>
        )}
        {removal === "failed" && (
          <s-text tone="critical">
            {shopify.i18n.translate("removeFailed")}
          </s-text>
        )}
      </s-stack>
    );
  }

  if (!isLowAlert) return null;
  
  const lowStockMessage = formatLowStockMessage(
    stockConfig.lowStockMessage,
    stockConfig.showExactQuantity ? inventoryAlert.inventoryQty : null,
    shopify.i18n.translate("lowStock"),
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
