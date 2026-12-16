import ToggleRow from "./ToggleRow";
import type { StockAlertType } from "app/routes/app._index";
import type { CallbackEvent } from "@shopify/polaris-types";

type StockAlertsProps = {
  stockAlert: StockAlertType;
  updateStockAlert: (
    update: (previous: StockAlertType) => StockAlertType,
  ) => void;
};

export default function StockAlerts({
  stockAlert,
  updateStockAlert,
}: StockAlertsProps) {
  const handleToggle = (key: keyof StockAlertType, value: boolean) => {
    updateStockAlert((previous) => ({ ...previous, [key]: value }));
  };

  return (
    <s-section>
      <ToggleRow
        heading
        title="Stock alerts"
        description="Warn buyers when items run low or out"
        icon="https://ik.imagekit.io/hs4gfzmpd/icons/stock-alert-bell.png"
        enabled={stockAlert.enabled}
        toggleKey="enabled"
        handleToggle={handleToggle}
      />
      <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <h4 className="mb-2">Low stock at or below</h4>
          <s-number-field
            label="Low stock at or below"
            labelAccessibilityVisibility="exclusive"
            value={String(stockAlert.lowStockThreshold)}
            onInput={(e: CallbackEvent<"s-number-field">) => {
              const currentVal =
                e.currentTarget.value ?? stockAlert.lowStockThreshold;
              updateStockAlert((prev) => ({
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
            value={String(stockAlert.checkIntervalSeconds)}
            onChange={(e: CallbackEvent<"s-select">) => {
              const currentVal =
                e.currentTarget.value ?? stockAlert.checkIntervalSeconds;
              updateStockAlert((prev) => ({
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
        enabled={stockAlert.showExactQuantity}
        handleToggle={handleToggle}
        toggleKey="showExactQuantity"
      />
      {stockAlert.showExactQuantity && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0 sm:basis-[40%]">
            <h4 className="text-[13px]">Low stock message</h4>
            <p className="mt-1 text-xs text-[#616161]">
              Use {"{{ Qty }}"} to dynamically display the remaining stock.
            </p>
          </div>

          <div className="w-full sm:basis-[50%]">
            <s-text-field
              placeholder="Only {{quantity}} left in stock"
              minLength={5}
              maxLength={50}
              value={stockAlert.lowStockMessage}
              onInput={(e) => {
                const currentVal =
                  e?.currentTarget?.value ?? stockAlert.lowStockMessage;
                updateStockAlert((prev) => ({
                  ...prev,
                  lowStockMessage: currentVal,
                }));
              }}
            />
          </div>
        </div>
      )}
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <ToggleRow
        title={"Let buyers remove sold-out items"}
        description={"Adds a one-tap Remove button"}
        enabled={stockAlert.allowRemove}
        handleToggle={handleToggle}
        toggleKey="allowRemove"
      />
    </s-section>
  );
}
