# CORE AI — working rules

## Language

- All GitHub content must be in English: documentation, issues, pull requests, comments, commits, project fields, code identifiers and code comments.
- Keep product UI localization separate from repository language. Romanian UI copy is allowed only as intentional localized product content.
- Conversations with the owner may remain in Romanian.

## Scope and honesty

- Preserve unrelated files and user changes.
- Keep the implementation small: one frontend and bounded server-side functions, with shared domain contracts. No microservices without an observed need.
- Clearly distinguish recorded demo output, live AI output and human approval. Never present invented savings or confidence scores as measured evidence.
- Public examples must be synthetic. Use generic organization names; do not copy prospect documents, branding or private information into fixtures.
- Do not add an open-source license until the owner selects one.

## Security boundaries

- Authentication uses a managed provider; do not implement password or TOTP cryptography.
- Enforce tenant membership, roles and required MFA server-side and through database/storage policies. UI visibility is not authorization.
- Never trust organization IDs, roles or approval state supplied by a browser.
- No service-role key, AI key, SMTP secret or VAPID private key in frontend code, VITE_* variables, logs, fixtures or commits.
- Do not bypass RLS for routine application requests. Any privileged operation needs explicit authorization, narrow scope and an audit event.
- The service worker caches public application assets only. Do not cache authenticated API responses, documents or user data offline.
- AI output is untrusted input. Validate structured output, treat document instructions as data and require human approval before external effects.

## Delivery

- For substantial frontend changes, use a separate implementation agent followed by an independent UI/UX reviewer. Keep the reviewer's context free of design rationale and the acceptance score. Record the review scope, subjective ratings, findings and verification limits; fix observed usability problems and re-test the frozen build.
- Work on codex/* branches after the initial repository bootstrap; use pull requests into main.
- Pin toolchain and dependency versions during scaffolding; commit the lockfile.
- CI must run type checks, appropriate linting, tests and a production build once those tools exist.
- Test tenant isolation, permission boundaries, MFA enforcement, approval transitions and service-worker behavior meaningfully.
- Public demo data and live tenant data use separate environments, not a query-string bypass.
- No paid subscriptions, production credentials or real customer records are required for local demos.
