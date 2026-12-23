# Manual testing: Stock checkout alert

Covers stock alerts, upsells, the admin page and activity tracking.

- Start a **new checkout** for each test, unless it says "Continue from". The app remembers suggestions within a checkout.
- After changing stock, wait about 10 seconds. Don't refresh, unless the test says to.
- Mark each result ✅ or ❌, and add a note for failures.

| Tester | Date | Store | Browser / device |
| --- | --- | --- | --- |
| | | | |


### Test Data 

- A - The Ultra Lightweight - 50 stock 
- B - Selling Plans Ski Wax - Stock 3 | 2 variants | Selling when out of stock - disabled
- C - The 3p Fulfilled Snowboard - Tracking off 
- D - The Inventory Not Tracked Snowboard - 0 Stock | Selling when out of stock - enabled

## Setup

The store must be able to run checkout extensions (Shopify Plus or a suitable dev store). Add both extension blocks in the checkout editor: one under the cart line items, one elsewhere in checkout.

| Product | How to set it up |
| --- | --- |
| A | Inventory tracked, stock 50 |
| B | Inventory tracked, stock 3, two variants |
| C | Inventory tracking off |
| D | Inventory tracked, stock 0, "Continue selling when out of stock" on |

- **App settings:** threshold 10, Stock alerts on, Smart upsell on, source Related.
- **Recommendations:** A and B need related products. Give one of them a very long title.
- Put stock and settings back to these values after each section.

## Quick check

If time is short, run **6, 7, 13, 19, 20, 22, 25, 36 and 43**. Tests 20 and 25 matter most, because they use Shopify's real payment step.

## 1. Stock alerts

Files: `app/routes/api.sync-stock-alert.ts`, `app/routes/api.checkout-stock.ts`, `app/routes/webhooks.app.inventory_update.tsx`, `app/utils/inventory-helpers.server.ts`, `app/graphql/Inventory_queries.js`, `useInventoryAlert.ts`, `useStockThresholdSync.ts`

| # | Do this | Expected result | Result | Notes |
| --- | --- | --- | --- | --- |
| 1 | Checkout with A | No alert | | |  ✅ **PASS**
| 2 | Checkout with B | Low stock message with "3" | | | ✅ **PASS**
| 3 | With A in checkout, set its stock to 5 | Low stock message appears | | | ✅ **PASS**
| 4 | Continue from 3: set the stock to 0 | Changes to "Out of stock" | | | ✅ **PASS**
| 5 | Continue from 4: set the stock to 50 | Alert disappears | | | ✅ **PASS**
| 6 | Checkout with C | No alert | | | ✅ **PASS**
| 7 | Checkout with D | No alert | | | ✅ **PASS**
| 8 | Sell out one variant of B, with the other variant in the cart | No "Out of stock" on the variant in the cart | | | ✅ **PASS**
| 9 | Checkout with A, B and C together | Each line shows only its own status | | | ✅ **PASS**
| 10 | Change the threshold to 2, save, then checkout with B | No alert | | | ✅ **PASS**
| 11 | Turn Stock alerts off, save, then open a new checkout | No alerts | | | ✅ **PASS**

## 2. When the upsell shows

Files: `UpsellSlider.tsx`, `product_recommendations.ts`, `useZeroProductsSync.ts`, `constants.ts`

| # | Do this | Expected result | Result | Notes |
| --- | --- | --- | --- | --- |
| 12 | Source Related, in-stock cart | Upsell hidden | | | ✅ **PASS**
| 13 | Source Related, cart item sells out | Upsell shows | | | ✅ **PASS**
| 14 | Repeat 12 and 13 with Complementary | Same result; related products are used if no complementary ones are set up | | | ✅ **PASS**
| 15 | Cart item sells out, then restock it without adding anything | Upsell hides | | | ❌**FAIL**
| 16 | Manual, "Only when a cart item is sold out" | Hidden until a cart item sells out | | | ❌**FAIL**
| 17 | Manual, "Always" | Shows with an in-stock cart | | | ❌**FAIL**
| 18 | Smart upsell off, cart item sells out | Upsell hidden | | | ✅ **PASS**

## 3. Add and Remove

Files: `cartLines.ts`, `UpsellSlider.tsx`, `Index.tsx`

| # | Do this | Expected result | Result | Notes |
| --- | --- | --- | --- | --- |
| 19 | Cart item sells out, click **Add** on a suggestion | Sold-out item is replaced | | | ✅ **PASS**
| 20 | Continue from 19: complete payment | No sold-out popup, and the order is correct | | | ✅ **PASS**
| 21 | Repeat 19 with 3 units of the sold-out item | Replacement quantity is 1 | | | ✅ **PASS**
| 22 | Continue from 19: add a second suggestion | Both added products stay in the cart | | | ✅ **PASS**
| 23 | Continue from 19: reload the page | Suggestions still show | | | ✅ **PASS**
| 24 | Two cart items sell out, click **Add** once | Only one is replaced; suggestions continue for the other | | | ⚠️ **Need Confirm**
| 25 | Click **Remove** on a sold-out item, then pay | Item is gone, no popup, upsell hides | | |  ✅ **PASS**
| 26 | Turn off "Let buyers remove sold-out items", then sell out an item | No Remove button; **Add** still replaces the item | | | ❌**FAIL** {no remove button visible}
| 27 | Turn off "Remove a product once it's added", then add the same suggestion twice | Sold-out item is gone and the total is right | | | ❌**FAIL** {no remove button visible} 
| 28 | Sell out a subscription item, then replace it | Replacement is a one-time purchase | | | ⚠️ **Need Confirm**
| 29 | Check the replacement line right after **Add** | No leftover "Out of stock" label | | | ✅ **PASS**

## 4. Layout and prices

Files: `RowProductUpsell.tsx`, `GridProductUpsell.tsx`, `SingleProductUpsell.tsx`, `text.ts`

| # | Do this | Expected result | Result | Notes |
| --- | --- | --- | --- | --- |
| 30 | Long title in Row, Column and Grid | Shortened with "…", card intact | | |  ✅ **PASS**
| 31 | Only one suggestion available | Single card looks right | | | ✅ **PASS**
| 32 | Arrows at top, then at bottom | Paging works, with no overlap on the page count | | | ✅ **PASS**
| 33 | Product with a compare-at price | Both prices are formatted, old one struck through | | |  ✅ **PASS**
| 34 | Product without a compare-at price | One price only | | |  ✅ **PASS**
| 35 | Repeat 30 to 32 on a phone | Nothing cut off or overlapping | | |  ✅ **PASS**

## 5. Admin page

Files: `app/routes/app._index.tsx`, `SmartUpsell.tsx`, `RecentActivity.tsx`, `app/types.ts`

| # | Do this | Expected result | Result | Notes |
| --- | --- | --- | --- | --- |
| 36 | Change a setting, save, reload | "Changes saved" appears, and the value stays | | | ✅ **PASS**
| 37 | Change a setting, then **Discard** | Old value returns | | | ✅ **PASS**
| 38 | Manual with no products selected, then save | Asks you to select a product | | | ✅ **PASS**
| 39 | Switch between the three sources | "When to show" appears only for Manual | | | ✅ **PASS**
| 40 | Long product title in Recent activity | Short on the home page, full in **View All** | | | ✅ **PASS**
| 41 | Click a product name on the home page and in **View All** | Product opens | | | ✅ **PASS**
| 42 | Page through **View All** (needs more than 8 entries) | Next and Previous work | | | ✅ **PASS**

## 6. Activity and security

Files: `app/routes/api.record-activity.ts`, `app/utils/checkout-auth.server.ts`

| # | Do this | Expected result | Result | Notes |
| --- | --- | --- | --- | --- |
| 43 | Trigger a low stock alert, a sold-out alert and an add, then reload the app | One entry for each | | |
| 44 | Trigger the same alert for the same product again | Existing entry moves to the top, with no duplicate | | |
| 45 | Install on a second store | Each store sees only its own activity | | |
| 46 | Watch the browser console during any checkout | No CORS errors | | |

## Known limitations

Don't report these as new bugs:

- No alert when stock is **exactly** the threshold.
- No warning when the cart holds more than what's left, such as 5 in the cart with 3 in stock.
- Manual products show the price and availability saved when they were picked.
- Shopify's sold-out popup still appears if the buyer ignores the alert and pays with the sold-out item in the cart.

## Reporting a failure

Include the test number, what you saw, a screenshot, and any red errors from the browser console.


### Reported bug

- Hurry!!. Only few left {{aty}} - shows exactly, when dynamic variable is wrong, need to remove it. 

- Even disabled Let buyers remove sold-out items options still the remove button visible in checkout page. 

- The Ultra Lightweight All-Mountain Performance Snowboard Limited Winter Edition - product tracks only shop location, other locations like bangalore ignored.
    - also this product tracks zero so upsell is visible.

- i see upsell is contantly visible 
    test products - The Inventory Not Tracked Snowboard, The 3p Fulfilled Snowboard

![alt text](image.png)

    



