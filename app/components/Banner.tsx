import { useAppBridge } from "@shopify/app-bridge-react";
import { CheckoutConfigType } from "app/routes/app._index";

interface BannerPropType {
  checkoutConfig: CheckoutConfigType;
  isSaveEnabled: boolean;
  loading: boolean;
  handleSave: () => void;
}

export default function Banner({
  checkoutConfig,
  isSaveEnabled,
  loading,
  handleSave,
}: BannerPropType) {
  const shoipfy = useAppBridge();
  const handleSetConfig = () => {
    console.log(checkoutConfig);
    shoipfy.saveBar.hide("save-config");
  };
  return (
    <section className="app-banner flex flex-col items-start justify-between gap-6 bg-[#12161c] px-4 pt-6 pb-20 text-white sm:px-8 sm:pt-8 sm:pb-24 md:flex-row md:items-end">
      <div className="app-banner__content flex min-w-0 flex-col gap-4 md:basis-2/3 lg:basis-1/2">
        <h6 className="w-max rounded-full bg-[#1f3a2e] p-2 text-xs font-semibold text-[#a3f0c4]">
          <span className="mr-[5px] inline-block h-[10px] w-[10px] animate-pulse rounded-full bg-[#a3f0c4]" />
          Live on your checkout
        </h6>
        <h1 className="font-['Space_Grotesk'] text-3xl font-bold text-white sm:text-4xl">
          Turn sold-out into <span className="text-[#a3f0c4]">sold</span>
        </h1>
        <p className="text-base font-normal sm:text-lg">
          Warn buyers about low stock, catch empty items before they pay, and
          recommend a replacement in one tap.
        </p>
      </div>
      <div className="app-banner__action flex md:w-auto md:justify-end">
        {loading ? (
          <button
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#a3f0c4] px-4 py-2 font-['Space_Grotesk'] text-lg font-medium text-[#0b2e20] md:w-max"
            disabled
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6 animate-spin"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082Z"
                fill="currentColor"
                opacity="0.25"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124Z"
                fill="currentColor"
              />
            </svg>
            Saving...
          </button>
        ) : (
          // Normal state
          <button
            className={`w-full rounded-md bg-[#a3f0c4] px-4 py-2 font-['Space_Grotesk'] text-lg font-medium text-[#0b2e20] md:w-max ${
              isSaveEnabled
                ? "cursor-pointer opacity-100"
                : "cursor-not-allowed opacity-50"
            }`}
            onClick={handleSave}
            disabled={!isSaveEnabled}
          >
            Save Changes
          </button>
        )}
      </div>
    </section>
  );
}
