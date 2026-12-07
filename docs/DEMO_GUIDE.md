# Local demo guide

## Walkthrough

1. Start the app using the README instructions. Open the medical workspace.
2. Select the first case, prepare the recorded response and review its source/checklist.
3. Use Edit draft, save the revision, approve it and download the synthetic text file. In the medical workspace, close the reception request after approval; the response and history remain available for the session.
4. Select the Saturday-hours conflict. Prepare the example: approval remains blocked.
5. Draft a clarification request. Review its recipient role and editable question; copy it if needed. No message is sent. Load the explicitly simulated confirmation. A new source and revision appear; review and approve.
6. Open History to inspect the sequence. Edit approved output to require fresh approval.
7. Switch fictional organizations: cases and pending edits are isolated in memory. Switch the simulated role to Viewer to explore read-only behavior.
8. Explore distribution and transport, each with a clear, incomplete and conflicting case.

## Astra candidate for owner discussion

The current candidate prioritizes the reception's next action and actual waiting-for-reply state. Request/Evidence/Output navigation helps move through a case; mobile queue controls are compact. Source selection exposes the full document title. Rejected cases can be reopened individually. Medical closure is an audited action available only after approval; closed output is read-only and remains downloadable.

This is one local candidate for an owner walkthrough. The owner paused further score-driven redesign until that discussion. Its practical fit still needs validation with an actual reception team.

## Implemented boundaries

- All organizations, procedures, prices and documents are fictional.
- Outputs are recorded examples, not live inference or arbitrary question answering.
- Confirmation actions load synthetic source records; no real person was contacted.
- Nothing is emailed, invoiced or written to an external business system.
- Role simulation and organization-scoped local state are domain demonstrations, not security controls for real users.
- Unsaved edits stay with their organization/case until the page reloads. Saved changes and history also reset on reload. Reset requires confirmation.

## PWA

Production builds generate a versioned service worker that caches an explicit allowlist of public assets and a generic offline screen. Navigation goes to the network. Authenticated API responses, documents and user data are not stored in the offline cache.

The manifest includes standalone display, app icons and a maskable icon. An installation action uses the browser prompt when available and otherwise shows instructions. Push, account access and physical phone installation tests remain later-phase work. A phone cannot reach a computer's loopback URL; a suitable secure device preview is required for installation testing.

## Review process

Independent agents reviewed domain correctness, UI/UX and the medical industry plan. Findings led to routing, draft preservation, filtered-case continuity, keyboard navigation, feedback placement and readability changes. Browser checks by the implementing agent supplement source review; no subjective UI rating is asserted as an objective result.
