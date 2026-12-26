import ToggleRow from "./ToggleRow";
import type {
  StockAlertsProps,
  StockAlertType,
} from "app/types";
import type { CallbackEvent } from "@shopify/polaris-types";
import { InventoryLocation } from "./InventoryLocations";
import stockAlertIcon from "../assets/stock-alert-bell.png";

export default function StockAlerts({
  stockAlert,
  updateStockAlert,
  locations,
  locationTotal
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
        icon={stockAlertIcon}
        enabled={stockAlert.enabled}
        toggleKey="enabled"
        handleToggle={handleToggle}
      />
      <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p aria-hidden="true" className="mb-2">Low stock at or below</p>
          <s-number-field
            label="Low stock at or below"
            labelAccessibilityVisibility="exclusive"
            value={String(stockAlert.lowStockThreshold)}
            min={1}
            max={100}
            step={1}
            onInput={(e: CallbackEvent<"s-number-field">) => {
              const currentVal =
                e.currentTarget.value ?? stockAlert.lowStockThreshold;
              updateStockAlert((prev) => ({
                ...prev,
                lowStockThreshold: Number(currentVal),
              }));
            }}
            onChange={(e) => {
              const rawValue = e.currentTarget.value;
              if (rawValue === "") return;
              const parsedValue = Number(rawValue);
              if (!Number.isFinite(parsedValue)) return;
              updateStockAlert((prev) => ({
                ...prev,
                lowStockThreshold: Math.min(100, Math.max(1, parsedValue)),
              }));
            }}
          />
        </div>
        <div>
          <p aria-hidden="true" className="mb-2">Low stock message</p>
          <s-text-field
            label="Low stock message"
            labelAccessibilityVisibility="exclusive"
            placeholder="Only {{ Qty }} left in stock"
            minLength={5}
            maxLength={50}
            value={stockAlert.lowStockMessage}
            details="Use {{ Qty }} to show remaining stock"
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
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <InventoryLocation locations={locations} locationTotal={locationTotal}/>
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <ToggleRow<StockAlertType>
        title={"Show exact quantity"}
        description={'Display "Only 3 left" instead of a generic warning'}
        enabled={stockAlert.showExactQuantity}
        handleToggle={handleToggle}
        toggleKey="showExactQuantity"
      />
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <ToggleRow<StockAlertType>
        title={"Let buyers remove sold-out items"}
        description={"Adds a one-tap Remove button"}
        enabled={stockAlert.allowRemove}
        handleToggle={handleToggle}
        toggleKey="allowRemove"
      />
    </s-section>
  );
}
