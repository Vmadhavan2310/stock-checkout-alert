import { useEffect, useRef } from "preact/hooks";
import {
  IDLE_AFTER_MS,
  IDLE_POLL_INTERVAL_MS,
  MAX_RETRY_INTERVAL_MS,
  POLL_INTERVAL_MS,
  RESYNC_INTERVAL_MS,
  STOCK_API_URL,
  STOCK_SNAPSHOT_KEY,
  STOCK_TIMEOUT_MS,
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

/** One failure is retried at the normal pace, then the wait keeps doubling. */
function getRetryDelay(failures: number) {
  if (failures < 2) return POLL_INTERVAL_MS;
  const delay = Math.min(
    POLL_INTERVAL_MS * 2 ** (failures - 2),
    MAX_RETRY_INTERVAL_MS,
  );
  // Up to 20% extra, so open checkouts don't all retry at the same moment
  return delay * (1 + Math.random() * 0.2);
}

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
 * slows down while the buyer is idle or the backend is failing.
 */
export function useStockPolling({
  enabled,
  country,
  stockLines,
  threshold,
  sessionToken,
  storage,
}: Options) {
  // When the backend was last asked to refresh each variant, per threshold
  const syncedRef = useRef(new Map<string, number>());
  // Failures in a row. Kept when polling restarts, so that cart changes during
  // an outage don't bring back the fast pace.
  const failuresRef = useRef(0);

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
    let controller: AbortController | undefined;
    const syncKey = (variantId: string) => `${threshold}:${variantId}`;

    const isIdle = () => Date.now() - lastActivity >= IDLE_AFTER_MS;

    const checkStock = async () => {
      timeoutId = undefined;
      let rejected = false;
      const request = new AbortController();
      controller = request;
      const requestTimeout = setTimeout(
        () => request.abort(),
        STOCK_TIMEOUT_MS,
      );

      try {
        const syncVariantIds = [
          ...new Set(requested.map((l) => l.variantId)),
        ].filter((id) => {
          const syncedAt = syncedRef.current.get(syncKey(id));
          return (
            syncedAt === undefined ||
            Date.now() - syncedAt >= RESYNC_INTERVAL_MS
          );
        });

        const response = await authedFetch(sessionToken, STOCK_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country, lines: requested, syncVariantIds }),
          signal: request.signal,
        });
        // The same request would only be refused again
        rejected = response.status === 400;
        if (!response.ok) {
          throw new Error(`Stock request failed: ${response.status}`);
        }
        syncVariantIds.forEach((id) =>
          syncedRef.current.set(syncKey(id), Date.now()),
        );

        const { alerts }: { alerts: InventoryAlert[] } = await response.json();
        if (!active) return;
        failuresRef.current = 0;

        const snapshot: StockSnapshot = {
          savedAt: Date.now(),
          alerts: Object.fromEntries(
            requested.map((l, i) => [stockKey(country, l), alerts[i]]),
          ),
        };
        await storage.write(STOCK_SNAPSHOT_KEY, snapshot);
      } catch (error) {
        if (active) {
          failuresRef.current += 1;
          console.error("Stock polling error:", error);
        }
      } finally {
        clearTimeout(requestTimeout);
        // After a rejection, wait for the cart, country or delivery to change
        if (active && !rejected) {
          timeoutId = setTimeout(
            checkStock,
            Math.max(
              isIdle() ? IDLE_POLL_INTERVAL_MS : POLL_INTERVAL_MS,
              getRetryDelay(failuresRef.current),
            ),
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
      controller?.abort();
      clearTimeout(timeoutId);
    };
  }, [enabled, country, linesJson, threshold, sessionToken, storage]);
}
