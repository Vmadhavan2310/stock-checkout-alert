import { DEFAULT_CONFIG } from "../constants";
import { CheckoutConfig } from "../types";

export function parseConfig(raw: string | undefined): CheckoutConfig {
  // Nothing saved yet: stay off, as the settings page shows
  if (!raw) {
    return {
      ...DEFAULT_CONFIG,
      stockAlert: { ...DEFAULT_CONFIG.stockAlert, enabled: false },
    };
  }

  try {
    const saved = JSON.parse(raw);

    return {
      ...DEFAULT_CONFIG,
      ...saved,
      stockAlert: {
        ...DEFAULT_CONFIG.stockAlert,
        ...saved?.stockAlert,
      },
    };
  } catch (error) {
    console.error("Checkout config parsing failed:", error);
    return DEFAULT_CONFIG;
  }
}