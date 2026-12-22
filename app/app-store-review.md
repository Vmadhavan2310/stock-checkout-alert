# Shopify App Store Review

## Summary

- Likely passing: 18
- Likely failing: 3
- Needs review: 7
- Groups skipped: 7

This review checks the local codebase against Shopify's currently published App Store requirements. Shopify's official submission review remains required.

## Likely failing

### Initiate installation from a Shopify-owned surface

The landing page accepts a manually entered shop domain in `app/routes/_index/route.tsx`.

Remove the shop-domain form and rely entirely on Shopify Admin installation and OAuth.

### App listing and landing experience completeness

The landing page contains placeholder text such as `[your app]`, generic feature placeholders, and placeholder product examples.

Replace template copy with the real app name, benefits, onboarding steps, support details, and accurate feature descriptions. Prepare the final app listing before submission.

### Production application URL and TLS configuration

`shopify.app.toml` uses a temporary Cloudflare tunnel for the application and redirect URLs. The checkout extension also points to a temporary ngrok domain in `extensions/checkout-alert-ui/src/constants.ts`.

Deploy to a stable HTTPS host, update the application and redirect URLs, and replace the development API URL with an environment-driven production URL.

## Needs review

### Billing requirements

No billing implementation was found. Confirm that the app is genuinely free and will not charge merchants through another platform or website.

### GraphQL Admin API

The app appears GraphQL-only, but generated checkout API calls and integrations should receive a final Shopify API validation pass.

### IP allowlist

The app makes server-side Admin GraphQL requests. Configure and enforce a static server IP range or hosting-provider CIDR in Shopify Dev Dashboard.

### Access scope minimization

Review whether `write_metaobjects`, `write_metaobject_definitions`, `write_products`, `read_markets_home`, and `read_shipping` are essential. Remove any unused scope.

### Checkout consent

Upsell actions use explicit Add buttons and stock-alert removal uses an explicit button. However, `block_progress = true` in `extensions/checkout-alert-ui/shopify.extension.toml` may affect checkout progression and should be tested against Shopify's consent rules.

### Valid production TLS

The temporary development tunnels provide HTTPS, but their stability and certificate management need to be confirmed for production.

### App listing data

Provide and verify the final app listing: name, description, icon, screenshots, privacy policy, support information, and merchant pricing.

## Skipped groups

- **5.1 Online store**: No theme app extension detected.
- **5.2 Payment**: No payment extension or payment gateway scope detected.
- **5.3 Payment facilitator**: Opt-in only.
- **5.4 Purchase option**: No subscription or payment-mandate scopes detected.
- **5.5 Product sourcing**: Opt-in only.
- **5.7 Sales channel**: No channel configuration extension detected.
- **5.8 Post-purchase**: No post-purchase extension detected.

## Validation

- `npm run build` succeeds.
- `pnpm typecheck` is blocked by a lockfile/`pnpm.overrides` mismatch.

## Resources

- [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- [Best practices for apps](https://shopify.dev/docs/apps/launch/shopify-app-store/best-practices)
- [Billing for apps](https://shopify.dev/docs/apps/launch/billing)
- [Submitting for review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)
