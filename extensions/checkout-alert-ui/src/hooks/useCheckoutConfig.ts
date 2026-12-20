import { useEffect, useMemo, useState } from "preact/hooks";
import { CONFIG_METAFIELD_KEY } from "../constants";
import { CheckoutConfig } from "../types";
import { parseConfig } from "../utils/config";

type AppMetafields = typeof shopify.appMetafields;

function readRawConfig(appMetafields: AppMetafields): string | undefined {
  const entry = appMetafields.value.find(
    ({ target, metafield }) =>
      target.type === "shop" && metafield.key === CONFIG_METAFIELD_KEY,
  );

  return entry ? String(entry.metafield.value) : undefined;
}

/** Shop-level config from app metafields, merged over defaults. */
export function useCheckoutConfig(appMetafields: AppMetafields): CheckoutConfig {
  const [raw, setRaw] = useState<string | undefined>(() =>
    readRawConfig(appMetafields),
  );

  useEffect(() => {
    const update = () => setRaw(readRawConfig(appMetafields));

    const unsubscribe = appMetafields.subscribe(update);
    update();

    return unsubscribe;
  }, [appMetafields]);

  // Only re-parse when the raw metafield string actually changes
  return useMemo(() => parseConfig(raw), [raw]);
}