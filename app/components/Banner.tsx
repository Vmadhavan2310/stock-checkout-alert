import { useAppBridge } from "@shopify/app-bridge-react";
import { Sparkles, WandSparkles } from "lucide-react";
import { useEffect, useState } from "react";

const EXTENSION_HANDLE = "checkout-alert-ui";
const EXTENSION_TARGET = "purchase.checkout.cart-line-item.render-after";

const BADGES = {
  notTracking: {
    label: "Not tracking yet",
    box: "bg-[#3a2e12] text-[#ffd27a]",
    dot: "bg-[#ffb020]",
  },
  paused: {
    label: "Paused",
    box: "bg-[#2a2d34] text-[#c9cdd4]",
    dot: "bg-[#9aa0aa]",
  },
  live: {
    label: "Live on your checkout",
    box: "bg-[#1f3a2e] text-[#a3f0c4]",
    dot: "bg-[#a3f0c4] motion-safe:animate-pulse",
  },
};

type BannerProps = {
  stockAlertActive: boolean;
};

export default function Banner({ stockAlertActive }: BannerProps) {
  // undefined = still checking (or the check failed), so no badge is shown
  const [isPlaced, setIsPlaced] = useState<boolean | undefined>(undefined);

  const shopify = useAppBridge();

  async function launchSidekick() {
    try {
      await shopify.sidekick.open();
    } catch (err) {
      console.error("Unable to launch Sidekick:", err);
    }
  }

  async function setUpHelp() {
    try {
      await shopify.sidekick.launch({
        message: "Help me configure stock alerts and Smart upsell in this app.",
      });
    } catch (error) {
      console.error("Unable to start setup:", error);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function checkPlacement() {
      try {
        const extensions = await shopify.app.extensions();
        const placed = extensions.some(
          (extension) =>
            extension.handle === EXTENSION_HANDLE &&
            extension.activations.some(
              (activation) =>
                "target" in activation &&
                activation.target === EXTENSION_TARGET,
            ),
        );
        if (!cancelled) setIsPlaced(placed);
      } catch (error) {
        console.error("Unable to check extension status:", error);
      }
    }

    // Check again when the merchant comes back from the checkout editor
    function handleVisibility() {
      if (document.visibilityState === "visible") checkPlacement();
    }

    checkPlacement();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [shopify]);

  const badge =
    isPlaced === undefined
      ? null
      : !isPlaced
        ? BADGES.notTracking
        : !stockAlertActive
          ? BADGES.paused
          : BADGES.live;

  return (
    <section className="app-banner relative flex flex-col items-start justify-between gap-6 bg-[#12161c] px-4 pt-6 pb-20 text-white sm:px-8 sm:pt-8 sm:pb-24 md:flex-row">
      {/* Banner Content */}
      <div className="app-banner__content flex min-w-0 flex-col gap-4 md:max-w-[65%]">
        {badge && (
          <p
            className={`w-max rounded-full p-2 text-xs font-semibold ${badge.box}`}
          >
            <span
              aria-hidden="true"
              className={`mr-[5px] inline-block h-[10px] w-[10px] rounded-full ${badge.dot}`}
            />
            {badge.label}
          </p>
        )}

        <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white sm:text-4xl">
          Turn sold-out into <span className="text-[#a3f0c4]">sold</span>
        </h1>

        <p className="max-w-2xl text-base font-normal sm:text-lg">
          Warn buyers about low stock, catch empty items before they pay, and
          recommend a replacement in one tap.
        </p>
        {badge && badge?.label === "Not tracking yet" && (
          <s-banner heading="Checkout extension not added" tone="warning">
            <s-stack paddingBlockStart="small-500">
              <s-text>
                Place it below cart line items to show low-stock and sold-out
                alerts. To show upsell products, also add it anywhere else in
                checkout.
              </s-text>
            </s-stack>
          </s-banner>
        )}
      </div>

      {/* Ask Sidekick Button */}
      <div className="flex gap-2">
        <button
          onClick={launchSidekick}
          type="button"
          aria-label="Open Sidekick"
          className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-gray-200 transition-all duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Sparkles aria-hidden="true" className="h-6 w-6" />
        </button>

        <button
          onClick={setUpHelp}
          type="button"
          className="cursor-pointer inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-100 px-4 text-sm font-semibold text-emerald-950 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-200 hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          <WandSparkles aria-hidden="true" className="h-4 w-4" />

          <span>Set up my app</span>
        </button>
      </div>
    </section>
  );
}
