# CORE AI

A modular platform for business workflow demos and pilots: documents, rules, AI and human validation.

## Status

A working local application with three industry modules and six fictional organizations. The Romanian medical reception workspace includes three synthetic enquiries, tariff/document review, simulated appointment availability, editable answers, human approval, closure and assigned shift handover. Distribution and transport retain their recorded document-review scenarios and approved-draft downloads.

Authentication, live AI, database/cloud integrations and live push notifications are deferred. The application uses an in-memory adapter; edits and history reset when the page reloads. This is a synthetic presentation environment, not production authorization or customer-data storage.

## Confirmed decisions

- Public repository: `alintentu/core-ai`; product name: CORE AI.
- Future pilot access is invitation-only, with data isolated by organization.
- Desktop and mobile support, PWA installation and optional notifications.
- Start without paid subscriptions or automatically enabled paid AI usage.
- Public source without an open-source license for now. Publication does not grant a general commercial reuse license.
- Use synthetic data exclusively in demos and public examples.
- All GitHub content is in English. Product localization is a separate concern.

## Proposed stack

React + TypeScript + Vite; subsequently Supabase PostgreSQL/Auth/Storage and Edge Functions; a PWA with a manifest, service worker and Web Push. Static hosting on Cloudflare Workers within free-tier limits. Validate external integrations before release.

Node.js runs development/build tooling; Supabase Edge Functions use Deno/TypeScript. Introduce a separate Node.js service when jobs or incompatible libraries justify it.

## Documentation

- [Architecture and decisions](docs/ARCHITECTURE.md)
- [Delivery stages and acceptance criteria](docs/ROADMAP.md)
- [Medical industry research and discovery plan](docs/MEDICAL_DISCOVERY.md)
- [Demo walkthrough and verification limits](docs/DEMO_GUIDE.md)
- [Security](SECURITY.md)
- [Contributor and agent instructions](AGENTS.md)

## Getting started

Use Node.js 22.23.5 (see `.nvmrc`) and npm 10 or later:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. No accounts, environment variables or API keys are required.

```sh
npm run check      # typecheck, lint, domain/UI tests, build and service worker tests
npm run preview   # serve the production build at http://127.0.0.1:4173
```

The asset-only service worker is registered only in production builds. Real-device installation and live push delivery are not yet validated. Start the server on loopback; do not expose the unauthenticated demo to real customer documents.
