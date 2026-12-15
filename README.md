# CORE AI — public workflow core

Reusable TypeScript contracts and primitives for deterministic validation, sourced findings and human review. Commercial application interfaces and vertical-specific workflows are maintained separately in a private repository. Solar field-survey handoff is the first application focus.

## Boundary

This package has no React dependency, application route, customer fixture, provider key or live AI integration. It exports evidence and finding contracts, a deterministic evaluator, a revision-aware approval guard and a cloned in-memory store. A consumer must evaluate all current rules and supply the matching draft/input/policy revision before using the approval guard.

The local store and guard are demo building blocks, not authentication, tenant authorization, durable audit or engineering certification. Server-side membership, roles, MFA, storage policies and approval enforcement are required before a real-data pilot. Model output must be validated as untrusted input. Never infer technical safety from missing evidence or a completed checklist.

## Development

Use the Node.js version in `.nvmrc`. Run `npm ci`, then `npm run check` for type checks, lint, meaningful domain tests and a declaration/JavaScript build. `npm pack` creates a dependency artifact containing the built core; it does not publish to a registry. Consumers pin an exact artifact or commit.

```ts
import {
  evaluateRules,
  assertApprovable,
  createLocalStore,
} from "@alintentu/core-ai";
```

All repository prose, identifiers, comments, issues and pull requests are in English. Product UI localization belongs to the consuming application.

## Migration

The repository previously contained a synthetic multi-industry frontend. Its source snapshot has been preserved for private application development. Removing UI files from this branch does not erase previously public Git history, pull requests, forks or copies. Merge this separation through a pull request; do not rewrite history as part of routine migration.

There is no open-source license selected. Public visibility is not an open-source licensing decision.
