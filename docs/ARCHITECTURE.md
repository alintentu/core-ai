# Initial architecture

Official sources checked on 2026-12-03. The stack is proposed; invitation-only pilot access and the initial zero-cost budget are confirmed.

## Proposed decision

Responsive React + TypeScript + Vite dashboard with PWA support. Later, Supabase provides PostgreSQL, authentication, private files and server-side functions; Cloudflare Workers Static Assets hosts the frontend. For approximately 30 users, data isolation and operational simplicity take priority over distributed scaling.

Build local workflows first. Authentication and Supabase/Cloudflare integration are deferred. Use replaceable data adapters, synthetic identities and organization-aware domain contracts so external services can be connected without rebuilding the UI. Local demo identities are not an authentication mechanism. Until access controls are implemented and tested, the application must not accept real customer data.

There is no demonstrated SSR/SEO requirement for the dashboard. Next.js remains an alternative if an integrated Node.js backend becomes a priority. React is the UI library; Node.js is a runtime. In this proposal, Node runs build tooling and Supabase functions use Deno/TypeScript.

## Modules

```text
src/
  app/                 # router, layout, navigation
  core/                # organizations, cases, sources, rules, approvals, history
  modules/
    medical-admin/
    distribution/
    transport/
  scenarios/           # synthetic data and recorded presentation results
supabase/
  migrations/          # versioned schema, RLS and storage policies; later phase
  functions/           # privileged operations, AI and push; later phase
tests/                 # domain rules and access boundaries
```

The frontend directories are implemented. The Supabase directories remain planned for the later integration phase. The local adapter stores synthetic cases in memory and is recreated on page reload; pending draft edits are scoped by organization and scenario for the current session.

## Case contract

Organization, scenario type, inputs, versioned sources, extracted results, checks, exceptions, proposed output and approval. Initial states: draft -> processing -> needs_review -> approved/rejected. Editing approved output creates a revision requiring fresh approval. External actions require authorization and idempotency; AI cannot execute them freely.

## Identity: Supabase versus WorkOS

For the later authenticated pilot, prefer Supabase as a single identity system integrated with the database and RLS. Its TOTP MFA API is free. WorkOS AuthKit is an alternative with free user management up to 1 million monthly active users, but identity integration and authorization with Supabase require additional configuration and testing. Enterprise SSO and other WorkOS products have separate pricing.

The authenticated pilot requires mandatory TOTP. Passkeys can be evaluated later, including whether their authentication satisfies the assurance level required by our policies; do not assume they are automatically equivalent to AAL2.

## Free-tier assumptions and limits

- Supabase Free: 50,000 MAU, 500 MB database, 1 GB file storage, up to two active projects, and pausing after one week of inactivity. Managed daily backups are a Pro feature. User count is not the only cost driver.
- Develop locally; keep synthetic demos separate from the live pilot environment. Two free projects would consume the active-project allowance.
- Custom SMTP is needed for invitations and emails to external users; the default Supabase service is restricted. Verify a free provider and its limits during setup without automatically enabling a paid subscription.
- Validate static Cloudflare hosting through a build/deploy check and quota review. Do not assume guaranteed availability on a free plan.
- Recorded demo output works without an AI key. Live AI requires an explicitly selected provider, budget and limits; free inference is not promised.
- A custom domain is optional. The provider URL is sufficient for the first demonstration. Domain configuration is deferred with hosting.
- Vercel Hobby is not selected for this commercial application because its terms limit it to personal/noncommercial use.

## PWA

Manifest with name/icons, standalone display, service worker, offline screen and in-app inbox. Cache shell/assets only. On iPhone/iPad, Web Push requires a compatible iOS/iPadOS version, installation on the Home Screen and user permission. Validate installation and push on real phones; do not promise native-app equivalence or guaranteed notification delivery. Live push integration is part of the later service-integration phase.

## Official sources

- https://supabase.com/pricing
- https://supabase.com/docs/guides/auth/auth-mfa/totp
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/functions
- https://workos.com/pricing
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/pages/framework-guides/
- https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- https://vercel.com/docs/plans/hobby
