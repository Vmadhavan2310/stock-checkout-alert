import { DEFAULT_CONFIG } from "../constants";
import { CheckoutConfig } from "../types";

export function parseConfig(raw: string | undefined): CheckoutConfig {
  if (!raw) return DEFAULT_CONFIG;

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