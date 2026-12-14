import { useState } from "react";
import ToggleRow from "./ToggleRow";
import { SmartUpsellType, StockAlertType } from "app/routes/app._index";
import { CallbackEvent } from "@shopify/polaris-types";

export default function StockAlerts() {
  const [stockAlertConfig, setStockAlertConfig] = useState<StockAlertType>({
    enabled: true,
    lowStockThreshold: 5,
    checkIntervalSeconds: 3,
    showExactQuantity: true,
    allowRemove: true,
  });

  const handleToggle = (key: keyof StockAlertType | keyof SmartUpsellType, value: boolean) => {
    console.log(key, value)
    setStockAlertConfig(prev => ({...prev, [key]: value}));
  }
  console.log(stockAlertConfig);
  return (
    <s-section>
      <ToggleRow
        heading
        title="Stock alerts"
        description="Warn buyers when items run low or out"
        icon="https://ik.imagekit.io/hs4gfzmpd/icons/stock-alert-bell.png"
        enabled={stockAlertConfig.enabled ?? false}
        toggleKey="enabled"
        handleToggle={handleToggle}
      />
      <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <h4 className="mb-2">Low stock at or below</h4>
          <s-number-field
            label="Low stock at or below"
            labelAccessibilityVisibility="exclusive"
            value={String(stockAlertConfig.lowStockThreshold)}
            onInput={(e: CallbackEvent<"s-number-field">) => {
              const currentVal =
                e.currentTarget.value ?? stockAlertConfig.lowStockThreshold;
              setStockAlertConfig((prev) => ({
                ...prev,
                lowStockThreshold: Number(currentVal),
              }));
            }}
          />
        </div>
        <div>
          <h4 className="mb-2">Check stock every</h4>
          <s-select
            label="Check stock every"
            labelAccessibilityVisibility="exclusive"
            value={String(stockAlertConfig.checkIntervalSeconds)}
            onChange={(e: CallbackEvent<"s-select">) => {
              const currentVal =
                e.currentTarget.value ?? stockAlertConfig.checkIntervalSeconds;
              setStockAlertConfig((prev) => ({
                ...prev,
                checkIntervalSeconds: Number(currentVal),
              }));
            }}
          >
            <s-option value="3">3 Seconds</s-option>
            <s-option value="5">5 Seconds</s-option>
            <s-option value="10">10 Seconds</s-option>
          </s-select>
        </div>
      </div>
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <ToggleRow
        title={"Show exact quantity"}
        description={'Display "Only 3 left" instead of a generic warning'}
        enabled={stockAlertConfig.showExactQuantity}
        handleToggle={handleToggle}
        toggleKey="showExactQuantity"
      />
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <ToggleRow
        title={"Let buyers remove sold-out items"}
        description={"Adds a one-tap Remove button"}
        enabled={stockAlertConfig.allowRemove}
        handleToggle={handleToggle}
        toggleKey="allowRemove"
      />
    </s-section>
  );
}
