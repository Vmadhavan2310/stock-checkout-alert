import { useEffect, useState } from "preact/hooks";
import { INITIAL_ALERT, POLL_INTERVAL_MS, STOCK_API_URL } from "../constants";
import { InventoryAlert } from "../types";
import { authedFetch, SessionToken } from "../utils/api";

const isSameAlert = (a: InventoryAlert, b: InventoryAlert) =>
  a.variantId === b.variantId &&
  a.isZeroInventory === b.isZeroInventory &&
  a.isLowInventory === b.isLowInventory &&
  a.inventoryQty === b.inventoryQty;

/** Polls the backend for the variant's inventory state. */
export function useInventoryAlert(
  variantId: string,
  sessionToken: SessionToken,
): InventoryAlert {
  const [alert, setAlert] = useState<InventoryAlert>(INITIAL_ALERT);

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;
    const controller = new AbortController();

    const checkInventory = async () => {
      try {
        const response = await authedFetch(
          sessionToken,
          `${STOCK_API_URL}?variantId=${encodeURIComponent(variantId)}`,
          { method: "GET", signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`Stock request failed: ${response.status}`);
        }

        const data: InventoryAlert = await response.json();

        if (active) {
          setAlert((prev) => (isSameAlert(prev, data) ? prev : data));
        }
      } catch (error) {
        if (active) console.error("Inventory polling error:", error);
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
  }, [variantId, sessionToken]);

  // After a line is swapped, ignore the previous variant's state
  return alert.variantId === variantId ? alert : INITIAL_ALERT;
}