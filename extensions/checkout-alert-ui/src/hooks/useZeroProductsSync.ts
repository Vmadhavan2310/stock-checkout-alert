import { useEffect } from "preact/hooks";
import { ZERO_PRODUCTS_KEY } from "../constants";

type Storage = typeof shopify.storage;

/**
 * Serialises read-modify-write on storage so that several cart lines
 * updating "zeroProducts" at the same time don't overwrite each other.
 * Must stay module-level so every hook instance shares the same queue.
 */
let storageQueue: Promise<void> = Promise.resolve();

/** Keeps the "zeroProducts" storage list in sync with this product's state. */
export function useZeroProductsSync(
  storage: Storage,
  productId: string,
  isZeroInventory: boolean,
) {
  useEffect(() => {
    let cancelled = false;

    storageQueue = storageQueue
      .then(async () => {
        const current = (await storage.read<string[]>(ZERO_PRODUCTS_KEY)) ?? [];

        if (cancelled) return;

        const exists = current.includes(productId);

        if (isZeroInventory && !exists) {
          await storage.write(ZERO_PRODUCTS_KEY, [...current, productId]);
        } else if (!isZeroInventory && exists) {
          await storage.write(
            ZERO_PRODUCTS_KEY,
            current.filter((id) => id !== productId),
          );
        }
      })
      .catch((error) => console.error("Storage sync failed:", error));

    return () => {
      cancelled = true;
    };
  }, [storage, isZeroInventory, productId]);
}