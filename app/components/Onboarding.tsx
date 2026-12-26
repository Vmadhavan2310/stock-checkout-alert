import type { ReactNode } from "react";

import illustration from "../assets/tarchon-illustration.svg";
import type { Placement } from "../hooks/useExtensionPlacement";
import { useSidekickSetup } from "../hooks/useSidekickSetup";
import StatusBadge from "./StatusBadge";

type OnboardingProps = {
  isCompatible: boolean;
  placement: Placement | undefined;
  checking: boolean;
  checkFailed: boolean;
  onRecheck: () => void;
  // Saved settings, not unsaved edits in the form
  alertsOn: boolean;
  // True until the shop saves its settings for the first time
  needsSetup: boolean;
  checkoutSettingsUrl: string;
  onReviewSettings: () => void;
};

type StepProps = {
  title: string;
  description: string;
  done: boolean;
  status: string;
  tone?: "critical";
  optional?: boolean;
  children?: ReactNode;
};

function Step({
  title,
  description,
  done,
  status,
  tone,
  optional,
  children,
}: StepProps) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            done
              ? "bg-[#1f7a45] text-white"
              : "border-2 border-dashed border-[#8a8f98]"
          }`}
        >
          {done && "✓"}
        </span>
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#1a1c1f]">
            {title}
            {optional && <s-badge>Optional</s-badge>}
          </h3>
          <p className="mt-0.5 text-sm text-[#5c6066]">{description}</p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3 pl-8 md:justify-end md:pl-0">
        <s-badge tone={done ? "success" : (tone ?? "neutral")}>
          {status}
        </s-badge>
        {!done && children}
      </div>
    </li>
  );
}

export default function Onboarding({
  isCompatible,
  placement,
  checking,
  checkFailed,
  onRecheck,
  alertsOn,
  needsSetup,
  checkoutSettingsUrl,
  onReviewSettings,
}: OnboardingProps) {
  const setUpWithSidekick = useSidekickSetup();

  const stockAlertPlaced = placement?.stockAlert ?? false;
  const upsellPlaced = placement?.upsell ?? false;

  const required = [isCompatible, stockAlertPlaced, alertsOn];
  const doneCount = required.filter(Boolean).length;

  const placementStatus = (placed: boolean) => {
    if (placement) return placed ? "Added" : "Not added";
    return checkFailed && !checking ? "Couldn't check" : "Checking…";
  };

  return (
    <section
      aria-labelledby="onboarding-title"
      className="flex flex-col gap-5 px-3 pt-3 pb-6 sm:px-6 sm:pt-6"
    >
      <div className="flex items-center justify-between gap-6 overflow-hidden rounded-2xl bg-[#12161c] px-5 py-6 text-white sm:px-8">
        <div className="flex min-w-0 flex-col gap-3">
          <StatusBadge
            isPlaced={placement?.stockAlert}
            stockAlertActive={alertsOn}
          />
          <h1
            id="onboarding-title"
            className="font-['Space_Grotesk'] text-3xl font-bold text-white sm:text-4xl"
          >
            Welcome to Tarchon!
          </h1>
          <p className="max-w-md text-base sm:text-lg">
            Finish these steps to show stock alerts and replacement products in
            your checkout.
          </p>
        </div>
        <img
          src={illustration}
          alt=""
          width={400}
          height={325}
          className="hidden h-auto w-56 shrink-0 sm:block lg:w-64"
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1 text-sm text-[#1a1c1f]">
        <span className="font-semibold">Setup</span>
        <div
          role="progressbar"
          aria-label="Required setup steps"
          aria-valuemin={0}
          aria-valuemax={required.length}
          aria-valuenow={doneCount}
          className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-[#dfe2e6]"
        >
          <div
            className="h-full rounded-full bg-[#3fb574] transition-[width] duration-300"
            style={{ width: `${(doneCount / required.length) * 100}%` }}
          />
        </div>
        <span>
          {doneCount} of {required.length} required steps
        </span>
      </div>

      <ul className="divide-y divide-[#e3e5e8] overflow-hidden rounded-2xl border border-[#e3e5e8] bg-white">
        <Step
          title="Store compatibility"
          description={
            isCompatible
              ? "Your store can show app blocks in checkout."
              : "Shopify only allows app blocks in checkout on the Shopify Plus plan."
          }
          done={isCompatible}
          status={isCompatible ? "Compatible" : "Requires Shopify Plus"}
          tone="critical"
        />
        <Step
          title="Add the Stock Alert block"
          description="In Checkout settings, open the editor and add the app block under the cart line items. Then save."
          done={stockAlertPlaced}
          status={placementStatus(stockAlertPlaced)}
        >
          <s-button
            variant={isCompatible ? "primary" : "secondary"}
            href={checkoutSettingsUrl}
            target="_blank"
            disabled={!isCompatible}
          >
            Open checkout settings
          </s-button>
        </Step>
        <Step
          title="Turn on stock alerts"
          description="Choose your low-stock level and message, turn on Stock alerts, then save."
          done={alertsOn}
          status={alertsOn ? "On" : "Off"}
        >
          {needsSetup && (
            <s-button
              variant="tertiary"
              onClick={setUpWithSidekick}
              disabled={!isCompatible}
            >
              Set up with Sidekick
            </s-button>
          )}
          <s-button
            variant={isCompatible && stockAlertPlaced ? "primary" : "secondary"}
            onClick={onReviewSettings}
            disabled={!isCompatible}
          >
            Review settings
          </s-button>
        </Step>
        <Step
          title="Add the Smart Upsell block"
          description="In the same editor, add the app block below the order summary to suggest replacements."
          done={upsellPlaced}
          status={placementStatus(upsellPlaced)}
          optional
        >
          <s-button
            variant="secondary"
            href={checkoutSettingsUrl}
            target="_blank"
            disabled={!isCompatible}
          >
            Open checkout settings
          </s-button>
        </Step>
      </ul>

      <div className="flex justify-center">
        <s-button variant="tertiary" onClick={onRecheck} loading={checking}>
          Recheck
        </s-button>
      </div>
    </section>
  );
}
