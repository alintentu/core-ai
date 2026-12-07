# Frontend refinement and independent usability review

## Method

An implementation agent adapted useful operational patterns from the owner's independent Invoice Review and Invoice Reporting demos. A separate reviewer started without conversation history, source files, design rationale, prior review notes or the requested acceptance score. The reviewer used the rendered application independently and selected interactions to test.

Scores are subjective usability assessments, not certifications, benchmark results or evidence of production readiness. Browser viewport testing is not physical-device installation testing.

## Reference patterns

- Application navigation and a compact operational queue.
- Search, current-state filters and recoverable empty results.
- A focused source-document viewer with version information.
- Clear separation between source evidence, checks, proposed output and human decisions.

The reference applications' clinical/accounting content, personal portfolio material and overly small typography are not requirements for CORE AI. The demo remains entirely synthetic and local.

## Round 1

The independent reviewer tested the medical workspace at 1280×720, 390×844 and 320×740. Interactions included preparation, approval, clarification, confirmation, rejection, history, no-result search/recovery, viewer mode, blank editing and mobile navigation.

| Dimension | Weight | Score |
| --- | --- | --- |
| First-use clarity | 20% | 8.0 |
| Task efficiency | 25% | 6.5 |
| Visual hierarchy and consistency | 15% | 8.0 |
| Readability and accessibility | 15% | 7.5 |
| Error, blocked, and empty states | 10% | 7.5 |
| Mobile responsiveness | 15% | 6.5 |
| Weighted result | 100% | 7.3/10 |

### Observed findings

1. Mobile visually placed approval before supporting sources and checks, unlike the semantic reading order.
2. The clarification action changed status without displaying the promised request message.
3. The first preparation action was below the initial viewport at an ordinary desktop height.
4. Narrow, internally scrolling textareas made short drafts and their citations harder to review.
5. Rejection left no case-level recovery path; the only option reset every demo case.
6. Scenario labels such as “Missing information” could appear stale next to updated workflow states.

The reviewer observed coherent styling, explicit simulated behavior, understandable source/version details, blocked approval explanations, visible state changes, read-only viewer behavior and working search recovery. No horizontal-layout failure was observed at the tested mobile widths.

### Scope limits

Round 1 did not validate download contents, installation, organization switching, other industry workspaces, complete keyboard traversal, screen-reader behavior, measured contrast, backend authorization, live AI or durable persistence. No WCAG compliance claim is made.

## Variant 2: independent review on 2026-12-07

After the first review, the implementation added evidence-first mobile ordering, explicit clarification drafts, a nearby preparation action, readable output with explicit editing, audited case reopening and explicit example-kind labels. Additional correctness checks fixed width-aware editor sizing and searching for visible example labels. Typecheck, lint, 33 application/domain tests, the production build and four service-worker tests passed.

A fresh senior UI/UX designer inspected the frozen application directly without reading source files, implementation rationale, previous reviews or target scores. This review covered all three industry workspaces at 1280×720, 390×844 and 320×740. Its rubric differs from the earlier medical-only review; the numbers are expert judgments, not a controlled benchmark.

| Dimension | Weight | Score |
| --- | --- | --- |
| Clarity and orientation | 25% | 8.5 |
| Task efficiency | 25% | 7.5 |
| Visual hierarchy and polish | 15% | 8.5 |
| Readability and accessibility | 15% | 8.0 |
| Errors and recovery | 10% | 8.5 |
| Mobile usability | 10% | 7.5 |
| Weighted result | 100% | 8.1/10 |

### Observed findings

1. Long vertical workflows and nested padding make evidence/output comparison expensive, particularly at 320px.
2. Desktop industry navigation retains an unrelated scroll position and can hide the new workspace heading/request.
3. The “Need clarification” summary classifies unprepared examples, while the adjacent approval summary represents workflow state.
4. Transport replacement feedback incorrectly describes an administrator confirmation.
5. Narrow source selectors truncate document identities; a full wrapping selected title would help comparison.
6. Meaningful supporting text needs more readable size/contrast.

A separate source review also identified that the reset dialog should make the main background inert, not only the sidebar. This is queued with the UI findings.

### Coverage and limits

Direct testing included medical preparation/approval/edit/revision and clarification/resolution; distribution preparation/rejection/reopening and conflicting-source comparison; transport preparation, viewer mode and document replacement. Mobile testing included navigation, clarification, selected-case/evidence layout, empty search/recovery and history. No horizontal overflow was observed in the sampled 320px state.

Downloads, clipboard contents, installation, alternate organizations, complete keyboard traversal, screen-reader announcements, measured contrast, zoom and real devices were not fully verified. This is an expert inspection, not research with representative users or a production security assessment.

## Acceptance and next iteration

The owner initially requested a subjective designer rating of at least 9/10, with the target withheld from the designer. Both evaluated variants are below that threshold, so implementation transferred to a GPT-6.2 Astra frontend developer as requested.

The owner then narrowed the immediate delivery to **one Astra candidate, followed by a local preview and discussion**. Further score-driven implementation loops are on hold until that discussion. The candidate prioritizes a useful medical reception workflow: administrative request, approved-source review, clarification when needed, response approval and local closure. This is a synthetic workflow hypothesis, not a claim about a real clinic's processes.

The independent designer may assess the frozen candidate with the same rubric and must verify actual behavior rather than accept implementation claims. A score below the earlier target must be reported honestly; it does not authorize another redesign before the owner reviews this candidate.

## Single Astra candidate

The GPT-6.2 Astra developer delivered one frozen reception-focused candidate. It adds compact section navigation, workspace orientation on industry changes, waiting-for-reply filtering, action-specific resolution events, complete source identities and more readable supporting text. The medical workflow adds explicit next-action guidance and an audited local close action after approval. Closed responses retain history and export while remaining immutable. Reset background inertness was also corrected.

Validation passed: TypeScript, ESLint, 36 application/domain/component tests, production build and four service-worker tests. The build identifier is `3ea74508c2f3`.

The independent designer's hidden browser was unavailable for this candidate. The coordinator supplied unaltered initial desktop/mobile screenshots and accessibility states; mobile dimensions were verified as 390×844, while the desktop used the default browser surface (approximately 894px image width). This bounded evidence review is distinct from the earlier direct browser review. No new overall 9/10 result or full interaction verification is claimed. Further redesign remains paused for the owner discussion.
