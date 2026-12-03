# CORE AI launch roadmap

## GitHub organization

Public repository: alintentu/core-ai. The seven initial issues are tracked in https://github.com/users/alintentu/projects/3.

All repository and project content must be in English. The current board has Todo, In Progress and Done columns. Proposed future columns: Backlog, Ready, In Progress, Review, Done. Each issue includes an outcome and acceptance criteria. Proposed milestones: Foundation, Medical Demo, Pilot Readiness. Useful fields: priority, module and milestone. Do not publish prospect documents or private commercial information on the board.

Protect main with required checks and pull requests where the account/plan allows. For a solo developer, do not require an impossible self-approval. CI must pass before its checks become mandatory. The repository has no open-source license for now.

## Delivery order

Build the application locally first: issue #1 -> #3 -> #4 -> #5. Then connect services and implement authenticated pilot access (#2), live notifications (#6) and deployment/pilot readiness (#7). Issue numbers are identifiers, not execution order. Local demos use synthetic data only.

## Local implementation progress

The first local release implements the shared workflow core, nine recorded scenarios across medical administration/distribution/transport, organization-scoped in-memory state, editable drafts, approvals, history and text export. It also includes responsive navigation, installation metadata/icons and a production asset-only service worker. Medical research is recorded in MEDICAL_DISCOVERY.md.

Real authentication, database/cloud connections and push remain deferred. Physical-device installation checks and online deployment are not complete; issue #3 remains open for its device acceptance criteria.

## Issue 1 - Scaffold and CI

React/TypeScript/Vite, router, modular structure, pinned dependencies and Node version, lockfile, secret-free configuration example and documented commands. CI: typecheck, lint, meaningful tests and build, with minimal permissions. Include PR and bug-report templates. Acceptance: installation from a clean checkout and all checks pass. No cloud accounts are required for local development.

## Issue 2 - Organizations and authentication (deferred)

Supabase migrations; invitations and owner/admin/operator/viewer roles. TOTP enrollment/challenge and documented recovery. Acceptance: accounts without MFA cannot access protected data; two organizations cannot read/write each other's data or files, including through direct API calls. Public registration must not grant access. Implement after local workflows, before a real-data pilot.

## Issue 3 - Desktop/mobile PWA

Responsive layout, manifest, icons, asset-only service worker and offline screen. Acceptance: usable on desktop and phone, installable on target devices; authenticated responses must not be cached offline. Cloud hosting is not required for local implementation; device installation checks need an appropriate secure preview.

## Issue 4 - Case and approval core

Inputs, sources, validated results, rules, exceptions, history and approvals. Start with local adapters and synthetic users/organizations. Acceptance: allowed state transitions and domain permissions are tested, editing approved output creates a revision, and unresolved blocking checks prevent approval. Presentation/live modes are visibly distinct. Production authorization is a separate acceptance gate in issue #2.

## Issue 5 - Medical administration demo

Fictional procedures and three cases: sourced answer, missing information and conflicting information. No patient data or clinical recommendations. Acceptance: reproducible flows; unknown information requests confirmation; drafts are not sent automatically. The first contact is exploratory and the real workflow has not yet been observed. The demo works locally without Supabase or Cloudflare.

## Issue 6 - Inbox and push notifications

Persisted inbox events, opt-in subscriptions per device, authorized delivery, generic payloads and expired-subscription cleanup. Acceptance: notification delivery tested on Android and a compatible installed iPhone PWA; refusing permission does not block the app; switching users or organizations does not expose another user's notifications. Local inbox simulation can precede integration; live push follows authenticated access.

## Issue 7 - Deployment and pilot readiness

Separate demo/pilot environments, validated SMTP, server-side secrets, quotas and budgets, redacted logs, verified export/restore and rollback. Acceptance: verified online demo; authentication, isolation and recovery tested. Do not enable paid services or introduce real data without an explicit pilot decision.

## After the first demo

Add distribution to test reuse of the core, then transport if a prospect warrants it. Implement integrations after observing actual workflows. Measure time to correct output, corrections and exceptions; financial savings require pilot evidence.
