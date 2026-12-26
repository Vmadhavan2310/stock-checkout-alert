import { useAppBridge } from "@shopify/app-bridge-react";

/** Opens Sidekick with a prompt to help fill in the settings. */
export function useSidekickSetup() {
  const shopify = useAppBridge();

  return async function setUpWithSidekick() {
    try {
      await shopify.sidekick.launch({
        message:
          "Help me set up stock alerts and smart upsell in this app. Ask me what I'd like, then fill in the settings on this page so I can review and save them.",
      });
    } catch (error) {
      console.error("Unable to start setup:", error);
      shopify.toast.show("Could not open Sidekick. Please try again.", {
        isError: true,
      });
    }
  };
}
