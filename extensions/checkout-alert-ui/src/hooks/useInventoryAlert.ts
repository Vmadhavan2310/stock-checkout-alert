import { useEffect, useState } from "preact/hooks";
import { INITIAL_ALERT, POLL_INTERVAL_MS, STOCK_API_URL } from "../constants";
import { InventoryAlert } from "../types";
import { authedFetch, SessionToken } from "../utils/api";

const isSameAlert = (a: InventoryAlert, b: InventoryAlert) =>
  a.variantId === b.variantId &&
  a.isZeroInventory === b.isZeroInventory &&
  a.isLowInventory === b.isLowInventory &&
  a.inventoryQty === b.inventoryQty;

type DeliveryContext = {
  country?: string;
  shippingOption?: string;
  deliveryType?: string;
};

/**
 * Polls the backend for the variant's inventory state, and checks again at
 * once when the buyer changes country or shipping option.
 */
export function useInventoryAlert(
  variantId: string,
  sessionToken: SessionToken,
  { country, shippingOption, deliveryType }: DeliveryContext,
): InventoryAlert {
  const [alert, setAlert] = useState<InventoryAlert>(INITIAL_ALERT);

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;
    const controller = new AbortController();

    const params = [`variantId=${encodeURIComponent(variantId)}`];
    if (country) params.push(`country=${encodeURIComponent(country)}`);
    if (shippingOption) {
      params.push(`shippingOption=${encodeURIComponent(shippingOption)}`);
    }
    if (deliveryType) {
      params.push(`deliveryType=${encodeURIComponent(deliveryType)}`);
    }
    const url = `${STOCK_API_URL}?${params.join("&")}`;

    const checkInventory = async () => {
      try {
        const response = await authedFetch(sessionToken, url, {
          method: "GET",
          signal: controller.signal,
        });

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
  }, [variantId, sessionToken, country, shippingOption, deliveryType]);

  // After a line is swapped, ignore the previous variant's state
  return alert.variantId === variantId ? alert : INITIAL_ALERT;
}