# Nuobo Holiday Inflatables

[Nuobo](https://nuobo.store/) is an English-language holiday inflatables storefront with a Chinese operations dashboard. The Spring Boot application uses Thymeleaf, Spring Security and JPA. This repository publishes the storefront assets, templates and selected Java sources. The full backend build, production configuration, customer uploads and database stay private.

## December 2026 storefront update

- Browse Christmas and Halloween collections with a scroll-driven product showcase, an interactive globe, display concepts and the original Nuobo logo.
- Search by name, model, theme or height. Suggestions and search results share the same server matcher. Whole-foot queries use rounded heights. The catalog size filter uses the longest dimension.
- Open a quick view, switch metres and feet, and compare up to three designs across pages. Unit and comparison preferences are local to the browser.
- Request wholesale quantities independently of available retail stock. The mobile product page includes a fixed quote bar. Quote drafts are local to the browser. Signed-in buyers can save buying lists to their account.
- Manage favorites, address books, order tracking, notifications, inquiry follow-ups and after-sales cases. Staff use the Chinese dashboard to manage the catalog, orders, inquiries and buyer conversations.
- Online payment remains disabled. A quote or support request does not initiate a payment or refund.

## Source layout

| Repository path | Spring Boot destination |
| --- | --- |
| Root Java files | `src/main/java/` by package declaration |
| Root HTML files, `admin/`, `account/`, `error/`, `fragments/` | `src/main/resources/templates/` |
| `messages/` | `src/main/resources/messages/` |
| Root CSS and JS, `vendor/` | `src/main/resources/static/css/` and `static/js/` |
| `images/`, `fonts/`, runtime video and site assets | `src/main/resources/static/` |

## Validate and export

With Python 3.9+ installed, run these commands from the repository root. The first checks template references. The second writes an overlay to a new directory and refuses to overwrite an existing one.

```sh
python scripts/export-snapshot.py
python scripts/export-snapshot.py output/nuobo-release
```

Merge the exported `src/main/` tree into the matching private Java 17 project. Preserve local environment bindings, account provisioning, runtime uploads and database records. A clean checkout alone cannot build the production JAR. See [deployment and smoke tests](docs/DEPLOYMENT.md).

The active buyer scripts and styles are linked in `index.html` and `layout.html`. The admin shell uses `admin/fragments.html`. Keep the versioned directories together. Some earlier templates and artwork remain for reference.

## Earlier frontend runtime build

Node.js 18+ is recommended. Build the local Vue/Element Plus runtime from the `build` directory:

```powershell
cd build
npm ci
npm run build
```

The generated runtime is copied into the storefront static asset location by the build script. `build/node_modules` and generated output are ignored.

## Historical browser checks

These scripts target earlier storefront versions. Review their selectors against the current templates before use. The browser checks use the Playwright CLI and a real desktop browser. Install Node.js/npm and run from the repository root:

```powershell
npx --yes @playwright/cli -s=nuobo open --browser msedge --config scripts/browser-live.json
npx --yes @playwright/cli -s=nuobo run-code --filename scripts/verify-compact.cjs
npx --yes @playwright/cli -s=nuobo run-code --filename scripts/final-live-smoke.cjs
npx --yes @playwright/cli -s=nuobo close
```

The checks cover desktop layout, product tabs, catalog pagination, cart totals, inquiry quantities, globe/wave animation, reduced motion, search suggestions, invalid routes, and payment-entry behavior. They do not submit real inquiries, create real users, place orders, send emails, or perform payment/refund transactions.

## Production configuration

Keep production settings outside Git. At minimum configure:

- Database connection and JPA settings.
- SMTP credentials and administrator email.
- Application base URL and upload directory.
- Alipay credentials only when online payment is intentionally enabled.
- A settlement currency and USD conversion policy before enabling checkout payment.

Do not put passwords, private keys, SMTP credentials, payment keys, database dumps, uploaded customer data, or server deployment archives in this repository.

The admin bootstrap reads `NUOBO_ADMIN_EMAIL` and `NUOBO_ADMIN_PASSWORD` from the runtime environment. The placeholder values in this source snapshot are intentionally unusable.

## Payment status

The checkout page currently keeps the payment entry visible as a disabled “coming soon” placeholder. The backend `/checkout/pay` endpoint returns before creating an order or calling Alipay. This is intentional until the settlement currency, payment channel, sandbox order flow, idempotent callback handling, and refund verification are completed.

## Asset attribution

See [`ASSET-SOURCES.md`](ASSET-SOURCES.md) for editorial image sources, licenses, Natural Earth data, Three.js, D3, Element Plus, Vue, fonts, and the distinction between original product photographs and editorial imagery.

## License

No public software license has been selected for the Nuobo application source. All rights to Nuobo business content, product photography, trademarks, and company materials remain with their respective owners. Third-party assets retain the licenses listed in `ASSET-SOURCES.md`.
