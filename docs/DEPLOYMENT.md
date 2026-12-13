# Deployment Notes

This document describes the release expectations for the Nuobo storefront. It intentionally omits server addresses, credentials, and private deployment commands.

## Release checklist

1. Run `python scripts/export-snapshot.py output/nuobo-release` with a fresh output directory. Copy the exported sources and assets into the corresponding private build project. Keep the private account bootstrap and environment bindings configured for that environment.
2. Back up the current program, database and uploads. Build with Java 17 and Java parameter names enabled. Test against a separate database with mail delivery disabled or captured locally.
3. Check the customer and admin flows below before deployment. Keep all templates, browser assets and Java classes on the same release.
4. Confirm the original logo, favicon, 3D hero, static fallback, reduced motion, and responsive product view. Verify dynamic pages are not cached across sessions.
5. After deployment, validate the public catalog, site assets and sign-in redirects. Roll back the application if checks fail. Preserve newly created buyer data.

## Buyer data and smoke tests

The buyer services create the following tables if absent. Arrange schema permissions or provision them from the definitions in `BuyerLibrary.java` and `BuyerHubController.java` first.

- `nuobo_buyer_items` links favorites and signed-in inquiries to account IDs.
- `nb_addresses` and `nb_purchase_lists` store addresses and versioned buying lists.
- `nb_service_cases`, `nb_buyer_comments` and `nb_buyer_reads` track support conversations and read status.

Use only test customers for write tests. Existing guest messages do not establish account ownership.

- Search for `Santa Claus`, `Christmas arch`, `6 ft` and a complete model number. Check suggestions and pagination.
- Select three products from different pages. Set a wholesale quantity above available stock. Verify the quote keeps the requested amount while the retail cart enforces stock.
- Use two test accounts to verify isolation of saved lists, addresses and messages. Try a stale list revision, submit a support follow-up and verify the staff response appears without internal notes.
- Test the POST logout button. Confirm anonymous visitors are directed to sign in and that customer accounts cannot open admin buyer conversations.

## Runtime requirements

- Java 17.
- Spring Boot 3.x with the project’s private dependency configuration.
- MySQL compatible with the deployed Hibernate dialect.
- SMTP service for inquiry, account, and order notifications.
- A reverse proxy/CDN configured for HTTPS, compression, and long-lived caching of versioned static assets.

## Caching

Versioned CSS, JavaScript, image, font, and video assets may be cached for 30 days. HTML remains dynamic because it contains CSRF tokens, account state, cart state, and inquiry state. Do not apply a blanket CDN cache rule to authenticated or form pages.

## Payment and refunds

Payment is intentionally disabled in the current release. Before enabling it:

- Define whether product prices are USD and how they convert to the provider settlement currency.
- Verify sandbox page payment and signed server notifications.
- Verify duplicate notifications do not double-decrement stock or coupons.
- Verify stock contention and expired pending orders.
- Verify a sandbox refund, duplicate refund attempt, refund failure, and refund status query.
- Enable the payment entry only after these checks pass.
