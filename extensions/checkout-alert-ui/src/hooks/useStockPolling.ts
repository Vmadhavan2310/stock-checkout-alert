import { useEffect, useRef } from "preact/hooks";
import {
  IDLE_AFTER_MS,
  IDLE_POLL_INTERVAL_MS,
  POLL_INTERVAL_MS,
  STOCK_API_URL,
  STOCK_SNAPSHOT_KEY,
} from "../constants";
import type { InventoryAlert } from "../types";
import { onCheckoutActivity } from "../utils/activity";
import { authedFetch, SessionToken } from "../utils/api";
import {
  stockKey,
  type StockLine,
  type StockSnapshot,
  type Storage,
} from "../utils/stockSnapshot";

type Options = {
  enabled: boolean;
  country?: string;
  stockLines: StockLine[];
  threshold: number;
  sessionToken: SessionToken;
  storage: Storage;
};

/**
 * Polls stock for the whole cart in one request and shares the result through
 * storage. Checks again at once when the cart, country or delivery changes, and
 * slows down while the buyer is idle.
 */
export function useStockPolling({
  enabled,
  country,
  stockLines,
  threshold,
  sessionToken,
  storage,
}: Options) {
  // Variants the backend was already asked to refresh, per threshold
  const syncedRef = useRef(new Set<string>());

  // One entry per distinct line. As a string, so that unrelated cart updates
  // (such as a quantity change) don't restart polling.
  const linesJson = JSON.stringify([
    ...new Map(stockLines.map((l) => [stockKey(country, l), l])).values(),
  ]);

  useEffect(() => {
    const requested: StockLine[] = JSON.parse(linesJson);
    if (!enabled || !requested.length) return;

    let active = true;
    // Only set while waiting for the next check
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let lastActivity = Date.now();
    const controller = new AbortController();
    const syncKey = (variantId: string) => `${threshold}:${variantId}`;

    const isIdle = () => Date.now() - lastActivity >= IDLE_AFTER_MS;

    const checkStock = async () => {
      timeoutId = undefined;
      try {
        const syncVariantIds = [
          ...new Set(requested.map((l) => l.variantId)),
        ].filter((id) => !syncedRef.current.has(syncKey(id)));

        const response = await authedFetch(sessionToken, STOCK_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country, lines: requested, syncVariantIds }),
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Stock request failed: ${response.status}`);
        }
        syncVariantIds.forEach((id) => syncedRef.current.add(syncKey(id)));

        const { alerts }: { alerts: InventoryAlert[] } = await response.json();
        if (!active) return;

        const snapshot: StockSnapshot = {
          savedAt: Date.now(),
          alerts: Object.fromEntries(
            requested.map((l, i) => [stockKey(country, l), alerts[i]]),
          ),
        };
        await storage.write(STOCK_SNAPSHOT_KEY, snapshot);
      } catch (error) {
        if (active) console.error("Stock polling error:", error);
      } finally {
        if (active) {
          timeoutId = setTimeout(
            checkStock,
            isIdle() ? IDLE_POLL_INTERVAL_MS : POLL_INTERVAL_MS,
          );
        }
      }
    };

    void checkStock();

    const stopListening = onCheckoutActivity(() => {
      const wasIdle = isIdle();
      lastActivity = Date.now();

      // Back from idle: don't wait for the slow timer
      if (wasIdle && timeoutId !== undefined) {
        clearTimeout(timeoutId);
        void checkStock();
      }
    });

    return () => {
      active = false;
      stopListening();
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [enabled, country, linesJson, threshold, sessionToken, storage]);
}
