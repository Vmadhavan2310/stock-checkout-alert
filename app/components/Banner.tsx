import { Sparkles } from "lucide-react";

import { useSidekickSetup } from "../hooks/useSidekickSetup";
import StatusBadge from "./StatusBadge";

type BannerProps = {
  stockAlertActive: boolean;
  isPlaced: boolean | undefined;
  // True until the shop saves its settings for the first time
  needsSetup: boolean;
};

export default function Banner({
  stockAlertActive,
  isPlaced,
  needsSetup,
}: BannerProps) {
  const setUpWithSidekick = useSidekickSetup();

  return (
    <section className="app-banner relative flex flex-col items-start justify-between gap-6 bg-[#12161c] px-4 pt-6 pb-20 text-white sm:px-8 sm:pt-8 sm:pb-24 md:flex-row">
      <div className="app-banner__content flex min-w-0 flex-col gap-4 md:max-w-[65%]">
        <StatusBadge isPlaced={isPlaced} stockAlertActive={stockAlertActive} />

        <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white sm:text-4xl">
          Turn sold-out into <span className="text-[#a3f0c4]">sold</span>
        </h1>

        <p className="max-w-2xl text-base font-normal sm:text-lg">
          Warn buyers about low stock, catch empty items before they pay, and
          recommend a replacement in one tap.
        </p>
        {isPlaced === false && (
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
        {needsSetup && (
          <button
            onClick={setUpWithSidekick}
            type="button"
            className="cursor-pointer inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-100 px-4 text-sm font-semibold text-emerald-950 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-200 hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            <Sparkles aria-hidden="true" className="h-4 w-4" />

            <span>Set up my app</span>
          </button>
        )}
      </div>
    </section>
  );
}
