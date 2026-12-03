# CORE AI

A modular platform for business workflow demos and pilots: documents, rules, AI and human validation.

## Status

Repository initialization and architecture planning. The application, authentication, notifications and infrastructure are not implemented or deployed yet.

Build the local application and synthetic demos first. Authentication and connections to Supabase and Cloudflare are deferred until the local workflows are ready. Prepare organization and identity contracts without claiming production security for the demo.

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
- [Security](SECURITY.md)
- [Contributor and agent instructions](AGENTS.md)

## Getting started

There is no run command yet. Application scaffolding is the next delivery. These documents describe planned capabilities, not shipped features.
