import ToggleRow from "./ToggleRow";
import type { StockAlertType } from "app/routes/app._index";
import type { CallbackEvent } from "@shopify/polaris-types";
import { InventoryLocation } from "./InventoryLocations";

type StockAlertsProps = {
  stockAlert: StockAlertType;
  updateStockAlert: (
    update: (previous: StockAlertType) => StockAlertType,
  ) => void;
};

const locations = [
  {
    id: "gid://shopify/Location/114839552275",
    name: "Otto",
    isActive: true,
    fulfillsOnlineOrders: true,
  },
  {
    id: "gid://shopify/Location/113645879571",
    name: "Shop location",
    isActive: true,
    fulfillsOnlineOrders: true,
  },
];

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
          <h4 className="mb-2">Low stock message</h4>
          <s-text-field
            placeholder="Only {{quantity}} left in stock"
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
      <InventoryLocation locations={locations} />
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
