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

const MAX_TRIES = 5;
const MAX_THROTTLE_WAIT_MS = 10_000;
const MARKETS_AT_ONCE = 5;

/** How long until a throttled query can run, or null for any other error. */
function getThrottleWait(error: unknown): number | null {
  const body = (
    error as {
      body?: {
        errors?: { graphQLErrors?: { extensions?: { code?: string } }[] };
        extensions?: {
          cost?: {
            requestedQueryCost?: number;
            throttleStatus?: { currentlyAvailable: number; restoreRate: number };
          };
        };
      };
    } | null
  )?.body;

  const isThrottled = body?.errors?.graphQLErrors?.some?.(
    ({ extensions }) => extensions?.code === "THROTTLED",
  );
  if (!isThrottled) return null;

  const cost = body?.extensions?.cost;
  const status = cost?.throttleStatus;
  if (!cost?.requestedQueryCost || !status?.restoreRate) return 1000;

  const missing = cost.requestedQueryCost - status.currentlyAvailable;
  const wait = (missing / status.restoreRate) * 1000;
  return Math.min(Math.max(wait, 500), MAX_THROTTLE_WAIT_MS);
}

/** Waits and retries when Shopify's rate limit is hit: the client doesn't. */
const query = async <T>(
  admin: AdminClient,
  document: string,
  variables: Record<string, unknown> = {},
): Promise<T> => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await admin.graphql(document, { variables });
      const { data } = (await response.json()) as { data?: T };
      if (!data) throw new Error("Shopify returned no data");
      return data;
    } catch (error) {
      const wait = getThrottleWait(error);
      if (wait === null || attempt >= MAX_TRIES) throw error;

      // The random part keeps parallel queries from retrying together
      const delay = wait + Math.random() * 500;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

/** Runs `task` for every item, a few at a time. Results keep their order. */
async function mapInParallel<T, R>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;

  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

/** A cut-off list would give a wrong total, so fail instead of guessing. */
const allNodes = <T>(connection: Connection<T>, label: string): T[] => {
  if (connection.pageInfo.hasNextPage) {
    throw new Error(`Too many ${label} to read in one page`);
  }
  return connection.nodes;
};

// Shops only ever move to market-driven shipping, so a yes can be remembered
const marketDrivenShops = new Set<string>();

export async function isMarketDrivenShop(
  admin: AdminClient,
  shopName: string,
): Promise<boolean> {
  if (marketDrivenShops.has(shopName)) return true;

  const { shop } = await query<{
    shop: { features: { marketDrivenShipping: boolean } };
  }>(admin, FETCHMARKETSHIPPING);
  const isMarketDriven = shop.features.marketDrivenShipping;
  if (isMarketDriven) marketDrivenShops.add(shopName);
  return isMarketDriven;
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

  return {
    // Documented: null means the rate group applies to all products
    collectionIds: conditions.collections
      ? allNodes(conditions.collections, "rate group collections").map(
          ({ id }) => id,
        )
      : null,
    // The admin requires at least one location, so empty never means "all"
    locationIds: allNodes(
      conditions.originLocations,
      "rate group locations",
    ).map(({ id }) => id),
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

// How long a change to markets or shipping options can go unnoticed here
const MARKETS_TTL_MS = 60 * 1000;

const marketRequests = new Map<string, Promise<RegionMarket[]>>();

/**
 * Active region markets with their own shipping rules (null if inherited).
 * Shared by every call for the shop, while loading and for a minute after, so
 * busy checkouts and bulk stock edits don't reload the same rules each time.
 * A failed load isn't kept.
 */
export function fetchRegionMarkets(
  admin: AdminClient,
  shopName: string,
): Promise<RegionMarket[]> {
  const saved = marketRequests.get(shopName);
  if (saved) return saved;

  const forget = () => marketRequests.delete(shopName);
  const request = loadRegionMarkets(admin);
  marketRequests.set(shopName, request);
  request.then(() => setTimeout(forget, MARKETS_TTL_MS).unref(), forget);
  return request;
}

async function loadRegionMarkets(admin: AdminClient): Promise<RegionMarket[]> {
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

  const markets: Omit<RegionMarket, "shipping">[] = [];
  for (const { id, status, type, conditions } of nodes) {
    const condition = conditions?.regionsCondition;
    if (status !== "ACTIVE" || type !== "REGION" || !condition) continue;

    const coversAllRegions = condition.applicationLevel === "ALL";
    const countryCodes = allNodes(condition.regions, "market regions").flatMap(
      ({ code }) => (code ? [code] : []),
    );
    // State-only markets are not in version 1
    if (!coversAllRegions && countryCodes.length === 0) continue;

    markets.push({ id, coversAllRegions, countryCodes });
  }

  return mapInParallel(markets, MARKETS_AT_ONCE, async (market) => ({
    ...market,
    shipping: await fetchMarketShipping(admin, market.id),
  }));
}
