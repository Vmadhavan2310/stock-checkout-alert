### Shopify Shipping Inventory Engine

- Yes. Implement it as inventory data + normalized shipping rules + aggregation.

- Important correction: option-level includedCollections and includedLocations alone are insufficient if an option has multiple rate variations. Preserve the collection/location pairing for each rate group.

## 1. Fetch inventory and product collections

- Pass the inventory item ID from your webhook. This query is validated against 2026-07.

```
query InventoryContext($id: ID!, $after: String) {
  inventoryItem(id: $id) {
    id
    variants(first: 100) {
      nodes {
        id
        product {
          id
          collections(first: 250) {
            nodes {
              id
            }
            pageInfo {
              hasNextPage
              endCursor
            }
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
    inventoryLevels(first: 250, after: $after) {
      nodes {
        location {
          id
          isActive
          fulfillsOnlineOrders
        }
        quantities(names: ["available"]) {
          name
          quantity
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
}
```

```
{
  "id": "gid://shopify/InventoryItem/123456789",
  "after": null
}
```
- Fetch all pages before calculating. Nested connections require separate pagination when necessary.


## 2. Normalize your market shipping configuration

- Shopify documents market shipping under Market.delivery.shipping for 2026-07+. However, the available validator rejects that field, so I cannot honestly provide a validated shipping-configuration query here.

- Your existing shipping reader needs to produce this application-defined structure, retaining individual rate groups:

```
type RateGroup = {
  // Explicit flags set by your configuration normalizer.
  // Don't assume an empty connection means "all".
  allProducts: boolean;
  collectionIds: string[];

  allLocations: boolean;
  locationIds: string[];
};

type RegionShipping = {
  marketId: string;
  regionKey: string; // e.g. "US", "IN", or "US-CA"
  shippingEnabled: boolean;
  options: {
    id: string;
    name: string | null;
    isActive: boolean;
    rateGroups: RateGroup[];
  }[];
};

```

- Resolve inherited shipping settings before building this structure. An unresolved configuration must not be treated as zero stock.

## 3. Calculate region → shipping option → quantity

- This function runs once per variant, using its product collections.

```
type InventoryLevel = {
  location: {
    id: string;
    isActive: boolean;
    fulfillsOnlineOrders: boolean;
  };
  quantities: {
    name: string;
    quantity: number;
  }[];
};

function evaluateRegionalInventory({
  variantId,
  productCollectionIds,
  inventoryLevels,
  regionShipping,
}: {
  variantId: string;
  productCollectionIds: string[];
  inventoryLevels: InventoryLevel[];
  regionShipping: RegionShipping[];
}) {
  const collections = new Set(productCollectionIds);

  const stockByLocation = new Map(
    inventoryLevels
      .filter(
        ({location}) =>
          location.isActive && location.fulfillsOnlineOrders,
      )
      .map((level) => [
        level.location.id,
        level.quantities.find(
          (quantity) => quantity.name === "available",
        )?.quantity ?? 0,
      ]),
  );

  return regionShipping.flatMap((region) => {
    if (!region.shippingEnabled) return [];

    return region.options
      .filter((option) => option.isActive)
      .map((option) => {
        const eligibleLocations = new Set<string>();

        for (const group of option.rateGroups) {
          const productMatches =
            group.allProducts ||
            group.collectionIds.some((id) => collections.has(id));

          if (!productMatches) continue;

          const candidateLocations = group.allLocations
            ? [...stockByLocation.keys()]
            : group.locationIds;

          for (const locationId of candidateLocations) {
            if (stockByLocation.has(locationId)) {
              eligibleLocations.add(locationId);
            }
          }
        }

        const locations = [...eligibleLocations].map((locationId) => ({
          locationId,
          available: stockByLocation.get(locationId)!,
        }));

        // Positive stock at one warehouse should not be cancelled
        // by negative stock at another warehouse.
        const availableQuantity = locations.reduce(
          (total, location) =>
            total + Math.max(0, location.available),
          0,
        );

        return {
          variantId,
          marketId: region.marketId,
          region: region.regionKey,
          optionId: option.id,
          optionName: option.name,
          availableQuantity,
          inStock: availableQuantity > 0,
          locations,
        };
      });
  });
}

```

- Example use with the query response:

```
const item = data.inventoryItem;

if (!item) {
  throw new Error("Inventory item not found");
}

const results = item.variants.nodes.flatMap((variant) =>
  evaluateRegionalInventory({
    variantId: variant.id,
    productCollectionIds:
      variant.product.collections.nodes.map(({id}) => id),
    inventoryLevels: item.inventoryLevels.nodes,
    regionShipping: normalizedRegionShipping,
  }),
);

console.log(results);

```

- Example result:

```
[
  {
    "variantId": "gid://shopify/ProductVariant/123",
    "marketId": "gid://shopify/Market/456",
    "region": "US",
    "optionId": "standard-option-id",
    "optionName": "Standard",
    "availableQuantity": 10,
    "inStock": true,
    "locations": [
      {"locationId": "location-1", "available": 4},
      {"locationId": "location-2", "available": 6}
    ]
  }
]
```

## 4. Webhook processing

- For your first implementation:

1. Receive the inventory webhook.
2. Fetch the inventory context above.
3. Load cached, resolved shipping rules.
4. Recalculate results for the associated variants.
5. Upsert using variant ID + market ID + region + option ID.

- This recalculates all relevant options, which is simpler and safer initially. Later, use the webhook location to narrow which options need recalculation—but sum all eligible locations for each affected option.

- These are stock-based estimates, not checkout promises. Cart weight/value, carrier availability, other shipping restrictions, and inventory policy can affect actual purchasability. Don’t sum Standard and Express totals together; they may share stock.



