import { useEffect } from "preact/hooks";
import { STOCK_SYNC_URL } from "../constants";
import { authedFetch, isAbortError, SessionToken } from "../utils/api";

/** Tells the backend which threshold applies to this variant. */
export function useStockThresholdSync(
  variantId: string,
  threshold: number,
  sessionToken: SessionToken,
) {
  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const resp = await authedFetch(sessionToken, STOCK_SYNC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId, threshold }),
          signal: controller.signal,
        });

        if (!resp.ok) {
          throw new Error(`Stock sync failed: ${resp.status}`);
        }

        console.log("Stock sync result:", await resp.json());
      } catch (error) {
        if (!isAbortError(error)) console.error("Stock sync error:", error);
      }
    })();

    return () => controller.abort();
  }, [variantId, threshold, sessionToken]);
}