# Shipping Inventory Engine: Build Steps

Priority: **HIGH**. Finish and check each step before starting the next.

Goal: for each variant and region, know how much stock can ship there, and through which shipping options.

Background: [Shipping-engine-setup.md](../Shipping-engine-setup.md). Where the two files differ, follow this one.

## Rules that must never break

1. **The webhook location only tells us which options to recalculate.** The total must include every eligible location, not just the webhook location.
2. **Collection and location must match inside the same rate group.** Never mix a collection from one group with a location from another.
3. **The region total counts each location once.** Never add shipping option totals together, because options share the same stock.
4. **Negative stock counts as 0** for that location.
5. **Unknown is not zero.** If shipping rules can't be read, keep the previous result and log the error.
6. **One market's shipping per region.** Use the most specific matching market that has its own shipping setup.

### Example

The product is in Collection A. Stock: Warehouse 1 = 4, Warehouse 2 = 6, Warehouse 3 = 10.

| US shipping option | Rule | Total |
|---|---|---|
| Standard | Collection A from Warehouses 1 and 2 | 10 |
| Express | Collection A from Warehouse 2 | 6 |

- US region total = Warehouse 1 + Warehouse 2 = **10**, not 16.
- A webhook from Warehouse 1 affects only Standard, but Standard is still 4 + 6 = 10.
- A webhook from Warehouse 3 affects nothing in the US.

---

## Phase 0: Setup and tests

- [ ] Create a **new** dev store with the Market-driven shipping preview selected. It can't be added to an existing store.
- [ ] Add 3 locations, 2 collections, a few products, a parent market and a child market.
- [ ] Move the Admin API from 2026-07 to **2026-10** (needed for `parentMarkets`).
- [x] `read_markets` isn't needed: `read_markets_home` can read markets and their shipping (checked on a dev store, 2026-12-26).
- [ ] Run the queries on the dev store and write down the answers:
  - [x] What does an empty `originLocations` list mean? The admin requires at least one location, so empty means not offered.
  - [ ] What does `conditions: null` on a rate group mean?
  - [ ] What does `shipping: null` mean when a market has no parent?
  - [ ] Does `markets/update` fire when only shipping settings change?
  - [ ] Can the app read the unpublished `[SHIPPING]` collections created by Shopify's migration?
  - [ ] Do the queries stay within Shopify's query cost limit?

**Done when:** every question above has an answer.

---

## First half: calculate the stock

### Step 1: Receive the webhook and load the product

Input: `inventory_item_id` and `location_id` from `inventory_levels/update`.

- [ ] Fetch the variants, their product and its collection IDs.
- [ ] Fetch **all** locations stocking the item, with available quantity, `isActive` and `fulfillsOnlineOrders`.
- [ ] Load every page of results.
- [ ] If the item isn't tracked, or continues selling at 0, clear its alerts and stop (same as today).
- [ ] Ignore locations that are inactive or don't fulfill online orders.

**Done when:** we have the variants, collection IDs and a list of location → available quantity.

### Step 2: Find the eligible shipping options

First check `shop.features.marketDrivenShipping`:

- **false:** use the current delivery profile logic.
- **true:** continue below.

Load the shipping rules:

- [ ] Load active markets with their regions, shipping options and rate groups.
- [ ] If a market's shipping is `null`, use its parent's shipping.
- [ ] If `isEnabled` is false, that market has no shipping.
- [x] Save the rules in a cache (in memory, 1 minute). Don't reload every market on every webhook.

Match each active shipping option:

- [ ] A rate group matches when the product matches (`collections` is `null`, meaning all products, or the product is in one of them) **and** the webhook location is in that same group.
- [ ] Keep options with at least one matching group, along with their market regions.
- [ ] For each kept option, collect the locations from **all** its groups that match the product.

App-owned delivery profiles also add rates at checkout. Decide how to include them before release.

**Done when:** we have region → affected options → eligible locations.

### Step 3: Calculate the totals

- [ ] Option total = sum of its eligible locations, each counted once.
- [ ] Region total = sum of the unique locations across **all** active options in the region, including options the webhook didn't affect.
- [ ] Write tests for the example above, negative stock, inherited shipping, disabled shipping, and a product that matches no group.

Output:

```json
{
  "variantId": "gid://shopify/ProductVariant/123",
  "region": "US",
  "marketId": "gid://shopify/Market/456",
  "totalAvailable": 10,
  "options": [
    { "id": "standard-option-id", "name": "Standard", "available": 10 },
    { "id": "express-option-id", "name": "Express", "available": 6 }
  ]
}
```

Carrier-calculated options have no `name`. Use the carrier service name instead.

**Done when:** all tests pass and the dev store numbers match a manual count.

---

## Middle phase: database

### Step 4: Save the results

| Table | One row per | Main fields |
|---|---|---|
| Region stock | shop + variant + region | market, total available, status (low / zero / in stock), updated time |
| Option stock | shop + variant + region + option | option name, available, updated time |
| Shipping rules cache | shop | resolved rules, version, updated time |

- [x] Add the tables and the migration.
- [x] Update existing rows instead of creating duplicates.
- [x] Don't let an older webhook overwrite a newer result.
- [x] Remove rows when an option, market or region no longer exists.
- [x] Reply to the webhook quickly and do the heavy work in the background.

### Step 5: Keep the rules fresh

Stock can change region without an inventory webhook, so these also need a recalculation:

- [x] Checkout load: recalculate the cart's variants if saved more than 1 minute ago, and again every 5 minutes while checkout stays open.
- [ ] Markets created, updated or deleted: reload the rules and recalculate all options.
- [ ] Locations updated, activated, deactivated or deleted: same.
- [ ] Product added to or removed from a collection: recalculate that product.
- [ ] Inventory connected to or disconnected from a location: recalculate that item.
- [ ] "Continue selling" or tracking switched on or off: clear or recalculate that variant.
- [ ] Scheduled refresh as a safety net for missed webhooks.

**Done when:** changing a shipping rule on the dev store updates the saved numbers.

---

## Second half: checkout

### Step 6: Poll by region

- [x] The extension sends the variant ID and the buyer's country (`localization.country`).
- [x] `api.checkout-stock` returns the same payload as before, using the selected option's stock or the region total. Store pickup and local delivery show no alert.
- [x] Handle an unknown country. It is empty until the buyer enters a shipping address.
- [x] Update the checkout stock sync to use the new engine (now part of `api.checkout-stock`).
- [x] Sold-out storage key: no country needed, it is rewritten when the country changes.

### Step 7: Poll by shipping option (after Step 6 works)

We found no documented ID linking the option selected at checkout to the Admin shipping option. Matching by name can fail when names are translated, duplicated or come from a carrier.

- [ ] Test on the dev store what checkout returns for the selected option.
- [x] If it matches exactly one saved option, show that option's stock.
- [x] Otherwise, show the region total.

**Done when:** changing the country at checkout changes the stock message correctly.

---

## Release

- [ ] Run the old and new engines side by side on a test store and compare the numbers.
- [ ] Test a shop that has moved to market-driven shipping and one that hasn't.
- [ ] Release, then submit Shopify's compatibility form.
- [ ] Remove the delivery profile logic after July 1, 2027, when all shops have moved.

## Not in version 1

- B2B markets
- State or province stock at checkout (needs protected customer data access)

## Shopify docs

- [Upgrade your app for market-driven shipping](https://shopify.dev/docs/apps/build/orders-fulfillment/market-driven-shipping/upgrade-your-app)
- [Market inheritance](https://shopify.dev/docs/apps/build/markets/market-inheritance)
- [Rate group conditions](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/DeliveryRateGroupConditions)
