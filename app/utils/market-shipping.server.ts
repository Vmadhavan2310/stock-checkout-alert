import {
  FETCHMARKETSHIPPING,
  INVENTOYCONTEXT,
  MARKETCONTEXT,
  MARKETSHIPPINGOPTIONS,
} from "../graphql/Inventory_queries";
import type {
  InventoryLevel,
  RateGroup,
  RegionMarket,
  ShippingConfig,
  ShippingOption,
} from "./market-shipping";

export type AdminClient = {
  graphql: (
    query: string,
    options?: { variables?: Record<string, unknown> },
  ) => Promise<Response>;
};

type PageInfo = { hasNextPage: boolean; endCursor?: string | null };
type Connection<T> = { nodes: T[]; pageInfo: PageInfo };

type RateGroupNode = {
  carrierService?: { name: string | null } | null;
  conditions: {
    collections: Connection<{ id: string }> | null;
    originLocations: Connection<{ id: string }>;
  } | null;
};

type OptionNode = {
  __typename: string;
  id: string;
  isActive: boolean;
  name?: string;
  rateGroups?: Connection<RateGroupNode> | null;
};

type MarketNode = {
  id: string;
  status: string;
  type: string;
  conditions: {
    regionsCondition: {
      applicationLevel: string | null;
      regions: Connection<{ id: string; code?: string }>;
    } | null;
  } | null;
};

type ShippingNode = {
  isEnabled: boolean;
  optionDefinitions: Connection<OptionNode>;
};

type InventoryContextData = {
  shop: {
    id: string;
    metafield: {
      jsonValue?: { stockAlert?: { lowStockThreshold?: number | string } };
    } | null;
  };
  inventoryItem: {
    id: string;
    tracked: boolean;
    variants: Connection<{
      id: string;
      inventoryPolicy: string;
      product: { id: string; collections: Connection<{ id: string }> };
    }>;
    inventoryLevels: Connection<InventoryLevel>;
  } | null;
};

const query = async <T>(
  admin: AdminClient,
  document: string,
  variables: Record<string, unknown> = {},
): Promise<T> => {
  const response = await admin.graphql(document, { variables });
  const { data } = (await response.json()) as { data?: T };
  if (!data) throw new Error("Shopify returned no data");
  return data;
};

/** A cut-off list would give a wrong total, so fail instead of guessing. */
const allNodes = <T>(connection: Connection<T>, label: string): T[] => {
  if (connection.pageInfo.hasNextPage) {
    throw new Error(`Too many ${label} to read in one page`);
  }
  return connection.nodes;
};

export async function isMarketDrivenShop(
  admin: AdminClient,
): Promise<boolean> {
  const { shop } = await query<{
    shop: { features: { marketDrivenShipping: boolean } };
  }>(admin, FETCHMARKETSHIPPING);
  return shop.features.marketDrivenShipping;
}

export async function fetchInventoryContext(
  admin: AdminClient,
  inventoryItemId: string,
) {
  const inventoryLevels: InventoryLevel[] = [];
  let after: string | null = null;

  for (;;) {
    const data: InventoryContextData = await query<InventoryContextData>(
      admin,
      INVENTOYCONTEXT,
      { id: inventoryItemId, after },
    );
    const item = data.inventoryItem;
    if (!item) return null;

    inventoryLevels.push(...item.inventoryLevels.nodes);

    const { hasNextPage, endCursor } = item.inventoryLevels.pageInfo;
    if (hasNextPage && endCursor) {
      after = endCursor;
      continue;
    }

    return {
      shopId: data.shop.id,
      savedThreshold: Number(
        data.shop.metafield?.jsonValue?.stockAlert?.lowStockThreshold,
      ),
      tracked: item.tracked,
      inventoryLevels,
      variants: allNodes(item.variants, "variants").map((variant) => ({
        id: variant.id,
        inventoryPolicy: variant.inventoryPolicy,
        productId: variant.product.id,
        collectionIds: allNodes(
          variant.product.collections,
          "product collections",
        ).map(({ id }) => id),
      })),
    };
  }
}

const toRateGroup = ({ conditions }: RateGroupNode): RateGroup => {
  if (!conditions) return { collectionIds: null, locationIds: null };

  const locationIds = allNodes(
    conditions.originLocations,
    "rate group locations",
  ).map(({ id }) => id);

  // Shopify doesn't document what an empty location list means. Treated as
  // "all locations" until it is confirmed on the dev store (Phase 0).
  if (locationIds.length === 0) {
    console.warn("[shipping-engine] Rate group has an empty location list");
  }

  return {
    // Documented: null means the rate group applies to all products
    collectionIds: conditions.collections
      ? allNodes(conditions.collections, "rate group collections").map(
          ({ id }) => id,
        )
      : null,
    locationIds: locationIds.length > 0 ? locationIds : null,
  };
};

const toShippingOption = (option: OptionNode): ShippingOption => {
  if (!option.rateGroups) {
    throw new Error(`Can't read rate groups of ${option.__typename}`);
  }
  const rateGroups = allNodes(option.rateGroups, "rate groups");
  const isCarrierCalculated =
    option.__typename === "DeliveryCarrierCalculatedOptionDefinition";

  return {
    id: option.id,
    // Carrier options have no name. Checkout shows the carrier's own service
    // names, so these won't match there and need the region total instead.
    name:
      option.name ?? rateGroups[0]?.carrierService?.name ?? "Carrier calculated",
    isCarrierCalculated,
    isActive: option.isActive,
    rateGroups: rateGroups.map(toRateGroup),
  };
};

async function fetchMarketShipping(
  admin: AdminClient,
  marketId: string,
): Promise<ShippingConfig | null> {
  const options: ShippingOption[] = [];
  let after: string | null = null;

  for (;;) {
    const data: {
      market: { delivery: { shipping: ShippingNode | null } } | null;
    } = await query(admin, MARKETSHIPPINGOPTIONS, { id: marketId, after });

    if (!data.market) throw new Error(`Market not found: ${marketId}`);
    const shipping = data.market.delivery.shipping;
    if (!shipping) return null;

    options.push(...shipping.optionDefinitions.nodes.map(toShippingOption));

    const { hasNextPage, endCursor } = shipping.optionDefinitions.pageInfo;
    if (!hasNextPage || !endCursor) {
      return { isEnabled: shipping.isEnabled, options };
    }
    after = endCursor;
  }
}

/** Active region markets with their own shipping rules (null if inherited). */
export async function fetchRegionMarkets(
  admin: AdminClient,
): Promise<RegionMarket[]> {
  const nodes: MarketNode[] = [];
  let after: string | null = null;

  for (;;) {
    const data: { markets: Connection<MarketNode> } = await query(
      admin,
      MARKETCONTEXT,
      { after },
    );
    nodes.push(...data.markets.nodes);

    const { hasNextPage, endCursor } = data.markets.pageInfo;
    if (!hasNextPage || !endCursor) break;
    after = endCursor;
  }

  const markets: RegionMarket[] = [];
  for (const { id, status, type, conditions } of nodes) {
    const condition = conditions?.regionsCondition;
    if (status !== "ACTIVE" || type !== "REGION" || !condition) continue;

    const coversAllRegions = condition.applicationLevel === "ALL";
    const countryCodes = allNodes(condition.regions, "market regions").flatMap(
      ({ code }) => (code ? [code] : []),
    );
    // State-only markets are not in version 1
    if (!coversAllRegions && countryCodes.length === 0) continue;

    markets.push({
      id,
      coversAllRegions,
      countryCodes,
      shipping: await fetchMarketShipping(admin, id),
    });
  }
  return markets;
}
