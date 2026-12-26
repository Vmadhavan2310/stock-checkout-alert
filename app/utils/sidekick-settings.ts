import type {
  CheckoutConfigType,
  SmartUpsellType,
  StockAlertType,
} from "app/types";

type Rule = {
  // The setting this field changes, when Sidekick knows it by another name
  key?: string;
  expected: string;
  isValid: (value: unknown) => boolean;
};

const toggle: Rule = {
  expected: "true or false",
  isValid: (value) => typeof value === "boolean",
};

const oneOf = (...allowed: (string | number)[]): Rule => ({
  expected: `one of: ${allowed.join(", ")}`,
  isValid: (value) => allowed.includes(value as string | number),
});

const text = (min: number, max?: number): Rule => ({
  expected: max ? `text of ${min} to ${max} characters` : "non-empty text",
  isValid: (value) =>
    typeof value === "string" &&
    value.trim().length >= min &&
    (max === undefined || value.length <= max),
});

// Keep these in step with extensions/manage-stock-alerts/tools.json and with
// the limits on the settings form
const STOCK_ALERT_RULES: Record<string, Rule> = {
  enabled: toggle,
  lowStockThreshold: {
    expected: "a whole number from 1 to 100",
    isValid: (value) =>
      Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 100,
  },
  showExactQuantity: toggle,
  allowRemove: toggle,
  lowStockMessage: text(5, 50),
};

const SMART_UPSELL_RULES: Record<string, Rule> = {
  enabled: toggle,
  section_title: { ...text(1), key: "title" },
  maxProducts: oneOf(2, 4, 6, 8),
  source: oneOf("related", "complementary", "manual"),
  manualDisplay: oneOf("soldOut", "always"),
  hideUnavailable: toggle,
  removeAfterAdd: toggle,
  layout: oneOf("grid", "column", "row"),
  arrowPosition: oneOf("top", "bottom"),
};

function readSection(
  section: string,
  input: unknown,
  rules: Record<string, Rule>,
  errors: string[],
) {
  const changes: Record<string, unknown> = {};
  if (input === undefined || input === null) return changes;

  if (typeof input !== "object" || Array.isArray(input)) {
    errors.push(`${section} must be an object`);
    return changes;
  }

  for (const [field, value] of Object.entries(input)) {
    const rule = Object.hasOwn(rules, field) ? rules[field] : undefined;
    if (!rule) {
      errors.push(`${section}.${field} can't be changed with this tool`);
    } else if (!rule.isValid(value)) {
      errors.push(`${section}.${field} must be ${rule.expected}`);
    } else {
      changes[rule.key ?? field] = value;
    }
  }
  return changes;
}

/**
 * Applies the fields Sidekick sent and keeps every other setting as it is.
 * Returns errors, and no config, if any field is invalid.
 */
export function applySidekickSettings(
  config: CheckoutConfigType,
  input: Record<string, unknown>,
): { config: CheckoutConfigType } | { errors: string[] } {
  const errors = Object.keys(input)
    .filter((key) => key !== "stock_alert" && key !== "smart_upsell")
    .map((key) => `${key} is not a known settings section`);

  const stockAlert = readSection(
    "stock_alert",
    input.stock_alert,
    STOCK_ALERT_RULES,
    errors,
  ) as Partial<StockAlertType>;
  const upsell = readSection(
    "smart_upsell",
    input.smart_upsell,
    SMART_UPSELL_RULES,
    errors,
  ) as Partial<SmartUpsellType>;

  if (errors.length > 0) return { errors };
  if (!Object.keys(stockAlert).length && !Object.keys(upsell).length) {
    return { errors: ["Send at least one setting to change"] };
  }

  return {
    config: {
      ...config,
      stockAlert: { ...config.stockAlert, ...stockAlert },
      upsell: { ...config.upsell, ...upsell },
    },
  };
}

/** The settings in the shape that tools.json describes to Sidekick. */
export function toSidekickSettings({ stockAlert, upsell }: CheckoutConfigType) {
  return {
    stock_alert: stockAlert,
    smart_upsell: {
      enabled: upsell.enabled,
      section_title: upsell.title,
      maxProducts: upsell.maxProducts,
      source: upsell.source,
      manualDisplay: upsell.manualDisplay ?? "soldOut",
      hideUnavailable: upsell.hideUnavailable,
      removeAfterAdd: upsell.removeAfterAdd,
      layout: upsell.layout,
      arrowPosition: upsell.arrowPosition ?? "top",
      manual_products: (upsell.manualProducts ?? []).map(
        (product) => product.productTitle,
      ),
    },
  };
}
