import { useEffect } from "preact/hooks";
import { reportActivity } from "../utils/reportActivity";
import { SessionToken } from "../utils/api";

/**
 * Reports once each time an alert becomes visible (or switches type,
 * e.g. LOW_STOCK -> ZERO_STOCK). Quantity changes within the same alert
 * type don't re-fire. The server also dedupes, so a flip-flop is harmless.
 */
export function useReportAlertActivity(
  alertType: "LOW_STOCK" | "ZERO_STOCK" | null,
  variantId: string,
  productTitle: string,
  sessionToken: SessionToken,
  productId: string
) {
  useEffect(() => {
    if (!alertType) return;

    reportActivity(sessionToken, { type: alertType, variantId, productTitle, productId });
    // productTitle intentionally omitted: a title change shouldn't re-report
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alertType, variantId, sessionToken]);
}