# Local demo guide

## Walkthrough

1. Start the app using the README instructions. Open `/#/medical`; its product interface is intentionally localized in Romanian.
2. Select REC-021. Expand the administrative sources, verify the fictional tariff and required document, then propose a time. This creates a draft, not a confirmed real appointment.
3. Edit the answer if needed, approve the answer and interval locally, then copy the approved answer or close the request. Revision requires fresh approval. Closed answers remain read-only.
4. Select REC-022. Conflicting paperwork instructions block verification. Review the administrator question and register the clarification locally; no message is sent.
5. Before resolving it, open shift handover, select another team and enter a continuation note. Confirm the handover: the owner changes and the previous waiting state remains explicit. Resume the request, load the simulated administrator reply, then verify the updated information.
6. Select a cardiology time, review the answer and approve it. Inspect the history for clarification, ownership and approval events.
7. Use REC-023 to test later dermatology availability. Times already approved for another request in the same clinic are unavailable; switching fictional clinics gives a separate local calendar and request state.
8. Switch the simulated role to Observer to explore read-only controls. Filter waiting, handed-over or closed requests, or search by service/request identifier.
9. Explore distribution and transport using the module selector. Each retains clear, incomplete and conflicting document-review examples, source comparison, clarification, approval and text download.

## Astra candidate for owner discussion

The current Romanian candidate provides a reception request register, progressive source/slot/answer review, explicit next-action guidance and shift continuity. The calendar validates service, requested time and competing local allocations at approval. Unresolved requests can be handed over without being marked resolved or closed. The separate distribution/transport workbenches retain their section navigation, per-case reopening and downloads.

This is one local candidate for an owner walkthrough. The owner paused further score-driven redesign until that discussion. Its practical fit still needs validation with an actual reception team.

## Implemented boundaries

- All organizations, procedures, prices and documents are fictional.
- Medical answers are deterministic proposals assembled from fictional sources and the selected local slot. Other modules use recorded examples. Neither is live AI or arbitrary question answering.
- Confirmation actions load synthetic source records; no real person was contacted.
- Nothing is emailed, invoiced or written to an external business system.
- Role simulation and organization-scoped local state are domain demonstrations, not security controls for real users.
- Unsaved edits stay with their organization/case until the page reloads. Saved changes and history also reset on reload. Reset requires confirmation.

## PWA

Production builds generate a versioned service worker that caches an explicit allowlist of public assets and a generic offline screen. Navigation goes to the network. Authenticated API responses, documents and user data are not stored in the offline cache.

The manifest includes standalone display, app icons and a maskable icon. An installation action uses the browser prompt when available and otherwise shows instructions. Push, account access and physical phone installation tests remain later-phase work. A phone cannot reach a computer's loopback URL; a suitable secure device preview is required for installation testing.

## Review process

Independent agents reviewed domain correctness, UI/UX and the medical industry plan. Findings led to routing, draft preservation, filtered-case continuity, keyboard navigation, feedback placement and readability changes. Browser checks by the implementing agent supplement source review; no subjective UI rating is asserted as an objective result.
