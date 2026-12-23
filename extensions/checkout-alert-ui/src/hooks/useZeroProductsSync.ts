import { useEffect } from "preact/hooks";
import { soldOutKey } from "../constants";

type Storage = typeof shopify.storage;

/**
 * Shares this variant's sold-out state with the upsell extension. Each variant
 * has its own key, so cart lines never overwrite each other's state.
 */
export function useZeroProductsSync(
  storage: Storage,
  variantId: string,
  isZeroInventory: boolean,
) {
  useEffect(() => {
    storage
      .write(soldOutKey(variantId), isZeroInventory)
      .catch((error) => console.error("Storage sync failed:", error));
  }, [storage, isZeroInventory, variantId]);
}
