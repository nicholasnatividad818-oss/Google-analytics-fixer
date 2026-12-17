# Google Analytics Fixer — local diagnostic foundation

This is a **local, read-only** diagnostic tool for reviewing expected analytics identifiers for Instinct Ink Identity. It intentionally does not authenticate to Google or Shopify, edit the storefront, send analytics events, generate executable production tracking snippets, or send mail.

## Local setup

Use Node.js 24+ and the pinned Bun version:

```sh
npx --yes bun@1.4.5 install --frozen-lockfile --ignore-scripts
npm run lint
npm test
npm run build
npm start
```

Open http://127.0.0.1:4173. To work on the UI, use `npm run dev` (port 3000). To preview the build, use `npm run preview` (port 4173). Both expose the same diagnostic API. Run only one server on a given port. For the standalone server set `PORT` if needed. Do not expose these development services across a network, a tunnel or a public reverse proxy: the local access controls are not a production authentication system.

## Diagnostic contracts

- `GET /healthz`: reports local/read-only mode and disabled dispatches.
- `GET /api/scan`: explicit same-origin request with `X-Diagnostics-Request: 1`. Only fixed HEAD requests to the Google tag CDN are used; redirects are not followed, requests time out, and parallel/repeated scans are limited. No arbitrary URL or event payload is accepted. Responses include source, time, HTTP status or unknown; an HTTP response does **not** prove account ownership, installation or event delivery.
- Event validator: local JSON checks only. The allowed events use a deliberately restricted schema with synthetic sample data, not Google's authoritative validation API. Ecommerce values must match net unit price × quantity; shipping and tax are separate. A passing result does not indicate delivery or deduplication.
- Fix review: manual consent and tracking ownership review against official documentation. No automatic code installation or default-granted consent.
- Reports: local JSON download, rendered as text. No Gmail or OAuth access.
- No overall health score: Shopify tag installation, consent, duplicate events, GA4 ingestion, Ads and Merchant Center mappings remain unknown.

The expected identifiers are historical configuration hints, not detected or verified account data. Do not enter personal information, credentials or real customer records into the event editor.

## Verification

```sh
npm run lint
npm test
npm run build
npx --yes bun@1.4.5 audit
```

The tests use injected fake CDN responses and localhost HTTP only; no production analytics data is dispatched. Actual browser interaction and authenticated storefront, GA4, Ads and Merchant Center verification require a separate test environment and explicit authorization. The standalone built server adds restrictive CSP, local Host/peer checks and other defensive response headers.

## Future work

After the foundation is reviewed, add a dedicated test property and authorized read-only connectors, actual storefront evidence and consent instrumentation, duplicate-event analysis, and explicit approval gates before considering any production changes.
