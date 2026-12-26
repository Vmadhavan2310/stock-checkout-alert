# Manage stock alerts

This extension opens the Tarchon Checkout Stock Alerts settings page, where merchants view and edit low-stock alerts, sold-out alerts and smart upsell.

## When to open the settings page

Open it when the merchant asks to set up the app, or to view, check or change their stock alert or smart upsell settings. Both tools below only work while this page is open.

## Reading settings

`get_stock_alert_settings` returns the settings shown on the page. It takes no input and changes nothing.

- Use it to answer questions about the shop's current settings. Only report values it returns.
- If `has_unsaved_changes` is true, some of these values aren't live in checkout yet.
- "Section title" means `smart_upsell.section_title`, the heading above the recommended products in checkout. It is not the name of this extension or page.

## Changing settings

`update_stock_alert_settings` fills in the form on the page. It can change any single setting or several at once.

- Send only the fields the merchant wants to change.
- It doesn't save. Tell the merchant to review the form and click Save. Never say a change is saved or live based on this tool's response.
- If it returns `ok: false`, nothing changed. Use `errors` to correct the values.
- In `lowStockMessage`, write `{{ Qty }}` where the remaining stock should appear.
- It can't choose manual products. If the source is `manual`, ask the merchant to pick them with Select Products on the page.

## First-time setup

When the merchant asks for help setting up the app:

1. Read the current settings. In a new shop everything is off, and the low-stock message and section title are empty.
2. Ask what they'd like for the main choices: the low-stock level and message, and whether to recommend products and from which source. You can suggest "Only {{ Qty }} left in stock" as the message and "You might also like" as the section title.
3. Send their choices with `update_stock_alert_settings`. Set `enabled` to true for each feature they want. Stock alerts need a message and smart upsell needs a section title before the page can be saved.
4. Ask them to review and click Save.

For general help and troubleshooting, use `searchFaqs` instead.
