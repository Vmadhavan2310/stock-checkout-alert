// Pure calculation for the shipping inventory engine: no Shopify or DB calls.
// Rules: docs/shipping-engine-steps.md

export type RateGroup = {
  /** null = all products */
  collectionIds: string[] | null;
  /** null = all locations */
  locationIds: string[] | null;
};

export type ShippingOption = {
  id: string;
  name: string;
  isCarrierCalculated: boolean;
  isActive: boolean;
  rateGroups: RateGroup[];
};

export type ShippingConfig = {
  isEnabled: boolean;
  options: ShippingOption[];
};

export type RegionMarket = {
  id: string;
  /** Market applies to every region, so it is a parent of all the others */
  coversAllRegions: boolean;
  countryCodes: string[];
  /** null = not set on this market, inherited from a parent */
  shipping: ShippingConfig | null;
};

export type RegionShipping = {
  region: string;
  marketId: string;
  /** null = no market in the lineage has shipping rules, so stock is unknown */
  shipping: ShippingConfig | null;
};

export type StockStatus = "ZERO_STOCK" | "LOW_STOCK" | "IN_STOCK";

export type OptionStock = {
  /** Checkout only exposes the name, so region + name is the lookup key */
  name: string;
  optionIds: string[];
  isCarrierCalculated: boolean;
  available: number;
  status: StockStatus;
};

export type RegionStockPayload = {
  shopId: string;
  shopName: string;
  variantId: string;
  productId: string;
  inventoryItemId: string;
  region: string;
  marketId: string;
  totalAvailable: number;
  lowStockThreshold: number;
  status: StockStatus;
  options: OptionStock[];
  updatedAt: string;
};

export type RegionalInventoryResult = {
  payloads: RegionStockPayload[];
  /** The product can't ship here: any saved row should be removed */
  notShippableRegions: string[];
  /** Rules are missing: any saved row should be kept as it is */
  unknownRegions: string[];
};

export type InventoryLevel = {
  location: { id: string; isActive: boolean; fulfillsOnlineOrders: boolean };
  quantities: { name: string; quantity: number }[];
};

export const getStockStatus = (
  available: number,
  lowStockThreshold: number,
): StockStatus => {
  if (available <= 0) return "ZERO_STOCK";
  return available <= lowStockThreshold ? "LOW_STOCK" : "IN_STOCK";
};

/** Whether every region of `child` is in `parent`, and `parent` has more. */
const isParentMarket = (parent: RegionMarket, child: RegionMarket) => {
  if (child.coversAllRegions) return false;
  if (parent.coversAllRegions) return true;

  const parentCodes = new Set(parent.countryCodes);
  return (
    parentCodes.size > new Set(child.countryCodes).size &&
    child.countryCodes.every((code) => parentCodes.has(code))
  );
};

const bySpecificity = (a: RegionMarket, b: RegionMarket) =>
  Number(a.coversAllRegions) - Number(b.coversAllRegions) ||
  a.countryCodes.length - b.countryCodes.length;

/** Picks one market per region, then the closest shipping rules above it. */
export function resolveRegionShipping(
  markets: RegionMarket[],
): RegionShipping[] {
  const sorted = [...markets].sort(bySpecificity);
  const regions = new Set(sorted.flatMap((market) => market.countryCodes));

  return [...regions].map((region) => {
    const market = sorted.find((candidate) =>
      candidate.countryCodes.includes(region),
    )!;
    const source = market.shipping
      ? market
      : sorted.find(
          (candidate) =>
            candidate.shipping !== null && isParentMarket(candidate, market),
        );

    return {
      region,
      marketId: source?.id ?? market.id,
      shipping: source?.shipping ?? null,
    };
  });
}

/** Sellable stock per location. Negative stock counts as 0. */
export function getStockByLocation(
  inventoryLevels: InventoryLevel[],
): Map<string, number> {
  return new Map(
    inventoryLevels
      .filter(
        ({ location }) => location.isActive && location.fulfillsOnlineOrders,
      )
      .map(({ location, quantities }) => [
        location.id,
        Math.max(
          0,
          quantities.find(({ name }) => name === "available")?.quantity ?? 0,
        ),
      ]),
  );
}

export function evaluateRegionalInventory({
  shopId,
  shopName,
  variantId,
  productId,
  inventoryItemId,
  collectionIds,
  inventoryLevels,
  regionShipping,
  lowStockThreshold,
  updatedAt,
}: {
  shopId: string;
  shopName: string;
  variantId: string;
  productId: string;
  inventoryItemId: string;
  collectionIds: string[];
  inventoryLevels: InventoryLevel[];
  regionShipping: RegionShipping[];
  lowStockThreshold: number;
  updatedAt: string;
}): RegionalInventoryResult {
  const productCollections = new Set(collectionIds);
  const stockByLocation = getStockByLocation(inventoryLevels);

  const sumStock = (locationIds: Set<string>) =>
    [...locationIds].reduce(
      (total, id) => total + (stockByLocation.get(id) ?? 0),
      0,
    );

  const result: RegionalInventoryResult = {
    payloads: [],
    notShippableRegions: [],
    unknownRegions: [],
  };

  for (const { region, marketId, shipping } of regionShipping) {
    if (!shipping) {
      result.unknownRegions.push(region);
      continue;
    }

    const regionLocations = new Set<string>();
    // Options sharing a name can't be told apart at checkout, so merge them
    const optionsByName = new Map<
      string,
      {
        name: string;
        optionIds: string[];
        isCarrierCalculated: boolean;
        locationIds: Set<string>;
      }
    >();

    for (const option of shipping.isEnabled ? shipping.options : []) {
      if (!option.isActive) continue;

      // Collection and location must match inside the same rate group
      const matchingGroups = option.rateGroups.filter(
        ({ collectionIds: groupCollections, locationIds }) =>
          locationIds?.length !== 0 &&
          (groupCollections === null ||
            groupCollections.some((id) => productCollections.has(id))),
      );
      if (matchingGroups.length === 0) continue;

      const key = `${option.isCarrierCalculated}:${option.name}`;
      const merged = optionsByName.get(key) ?? {
        name: option.name,
        optionIds: [],
        isCarrierCalculated: option.isCarrierCalculated,
        locationIds: new Set<string>(),
      };
      merged.optionIds.push(option.id);

      for (const { locationIds } of matchingGroups) {
        for (const id of locationIds ?? stockByLocation.keys()) {
          merged.locationIds.add(id);
          regionLocations.add(id);
        }
      }
      optionsByName.set(key, merged);
    }

    if (optionsByName.size === 0) {
      result.notShippableRegions.push(region);
      continue;
    }

    // Unique locations, not the sum of the options: options share stock
    const totalAvailable = sumStock(regionLocations);

    result.payloads.push({
      shopId,
      shopName,
      variantId,
      productId,
      inventoryItemId,
      region,
      marketId,
      totalAvailable,
      lowStockThreshold,
      status: getStockStatus(totalAvailable, lowStockThreshold),
      options: [...optionsByName.values()].map(({ locationIds, ...option }) => {
        const available = sumStock(locationIds);
        return {
          ...option,
          available,
          status: getStockStatus(available, lowStockThreshold),
        };
      }),
      updatedAt,
    });
  }

  return result;
}
