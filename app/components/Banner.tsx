import { useAppBridge } from "@shopify/app-bridge-react";
import { Sparkles, WandSparkles } from "lucide-react";

export default function Banner() {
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
      const enabled = await shopify.sidekick.isEnabled();
      if (!enabled) return;
      await shopify.sidekick.launch({
        message: "Help me configure stock alerts and Smart upsell in this app.",
      });
    } catch (error) {
      console.error("Unable to open Sidekick:", error);
    }
  }
  return (
    <section className="app-banner relative flex flex-col items-start justify-between gap-6 bg-[#12161c] px-4 pt-6 pb-20 text-white sm:px-8 sm:pt-8 sm:pb-24 md:flex-row">
      {/* Banner Content */}
      <div className="app-banner__content flex min-w-0 flex-col gap-4 md:max-w-[65%]">
        <p className="w-max rounded-full bg-[#1f3a2e] p-2 text-xs font-semibold text-[#a3f0c4]">
          <span
            aria-hidden="true"
            className="mr-[5px] inline-block h-[10px] w-[10px] animate-pulse rounded-full bg-[#a3f0c4]"
          />
          Live on your checkout
        </p>

        <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white sm:text-4xl">
          Turn sold-out into <span className="text-[#a3f0c4]">sold</span>
        </h1>

        <p className="max-w-2xl text-base font-normal sm:text-lg">
          Warn buyers about low stock, catch empty items before they pay, and
          recommend a replacement in one tap.
        </p>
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
