import { useAppBridge } from "@shopify/app-bridge-react";
import { useCallback, useEffect, useState } from "react";

const EXTENSION_HANDLE = "checkout-alert-ui";
const STOCK_ALERT_TARGET = "purchase.checkout.cart-line-item.render-after";
const UPSELL_TARGET = "purchase.checkout.block.render";

export type Placement = {
  stockAlert: boolean;
  upsell: boolean;
};

/** Which of the app's blocks are in the shop's published checkout. */
export function useExtensionPlacement() {
  // undefined = still checking, or the check has never succeeded
  const [placement, setPlacement] = useState<Placement | undefined>(undefined);
  const [checking, setChecking] = useState(true);
  const [failed, setFailed] = useState(false);

  const shopify = useAppBridge();

  const recheck = useCallback(async () => {
    setChecking(true);
    try {
      const extensions = await shopify.app.extensions();
      const isPlaced = (target: string) =>
        extensions.some(
          (extension) =>
            extension.handle === EXTENSION_HANDLE &&
            extension.activations.some(
              (activation) =>
                "target" in activation && activation.target === target,
            ),
        );

      setPlacement({
        stockAlert: isPlaced(STOCK_ALERT_TARGET),
        upsell: isPlaced(UPSELL_TARGET),
      });
      setFailed(false);
    } catch (error) {
      console.error("Unable to check extension status:", error);
      setFailed(true);
    } finally {
      setChecking(false);
    }
  }, [shopify]);

  useEffect(() => {
    // Check again when the merchant comes back from the checkout editor
    function handleVisibility() {
      if (document.visibilityState === "visible") recheck();
    }

    recheck();
    document.addEventListener("visibilitychange", handleVisibility);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [recheck]);

  return { placement, checking, failed, recheck };
}
