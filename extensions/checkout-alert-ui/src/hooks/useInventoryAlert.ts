import { useEffect, useState } from "preact/hooks";
import {
  INITIAL_ALERT,
  SNAPSHOT_MAX_AGE_MS,
  SNAPSHOT_READ_MS,
  STOCK_SNAPSHOT_KEY,
} from "../constants";
import { InventoryAlert } from "../types";
import {
  stockKey,
  type StockLine,
  type StockSnapshot,
  type Storage,
} from "../utils/stockSnapshot";

const isSameAlert = (a: InventoryAlert, b: InventoryAlert) =>
  a.variantId === b.variantId &&
  a.isZeroInventory === b.isZeroInventory &&
  a.isLowInventory === b.isLowInventory &&
  a.inventoryQty === b.inventoryQty;

/**
 * This line's stock, from the shared result written by useStockPolling.
 * Storage has no change event, so it is read on a short timer.
 */
export function useInventoryAlert(
  enabled: boolean,
  storage: Storage,
  country: string | undefined,
  line: StockLine,
): InventoryAlert {
  const [alert, setAlert] = useState<InventoryAlert>(INITIAL_ALERT);
  const key = stockKey(country, line);

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const readSnapshot = async () => {
      try {
        const snapshot = await storage.read<StockSnapshot>(STOCK_SNAPSHOT_KEY);
        if (!active || !snapshot) return;
        if (Date.now() - snapshot.savedAt > SNAPSHOT_MAX_AGE_MS) return;

        // Missing right after a change: keep the last alert until it arrives
        const next = snapshot.alerts[key];
        if (next) setAlert((prev) => (isSameAlert(prev, next) ? prev : next));
      } catch (error) {
        if (active) console.error("Reading shared stock failed:", error);
      } finally {
        if (active) timeoutId = setTimeout(readSnapshot, SNAPSHOT_READ_MS);
      }
    };

    void readSnapshot();

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [enabled, storage, key]);

  // After a line is swapped, ignore the previous variant's state
  return enabled && alert.variantId === line.variantId ? alert : INITIAL_ALERT;
}
