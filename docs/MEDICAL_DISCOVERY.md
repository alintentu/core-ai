# Medical administration: discovery plan

## Decision and limits

Test a reception workbench that complements existing clinic software. We do not know the prospective clinic's workflows, systems, workload or purchasing authority. The following are hypotheses, not diagnosed problems or validated demand.

Existing Romanian vendors already advertise substantial administration capabilities: MedSoft lists scheduling, cashier/billing, reports, inventory and automated SMS; Docbook describes booking registration, confirmation, cancellation and rescheduling. Those are vendor capabilities, not evidence that a specific prospect uses or likes them.

Sources reviewed on 2026-12-03:

- [MedSoft](https://www.med-soft.ro/)
- [Docbook FAQ](https://www.docbook.ro/home/faq)

## Hypotheses worth testing

1. Approved administrative answers are fragmented or outdated. Observe the last question reception had to escalate and how the correct version was established. Measure time to a correct answer, source/version errors and escalations.
2. Unresolved non-patient requests disappear between shifts. Observe supplier confirmations, internal administrative questions or equipment-service requests. Test owner, status and next action before adding a full task manager.
3. Supplier paperwork needs repeated checks. Test references, quantities and duplicate identifiers in fictional purchase-order/delivery/invoice packs. Validate transaction volume before investing.

Start with approved knowledge and exceptions. Supplier verification may have stronger measurable value but insufficient frequency in a small clinic.

## Dashboard content and user actions

| Element                   | Action                                        | Purpose                               |
| ------------------------- | --------------------------------------------- | ------------------------------------- |
| Work queue                | Select a case or clarification filter         | Focus on unresolved work              |
| Request and sources       | Read approved excerpts and versions           | Check the proposed answer             |
| Verification checklist    | Identify unresolved blockers                  | Avoid unsupported approvals           |
| Draft and approval        | Edit, approve, reject or request confirmation | Keep a human accountable              |
| History                   | Review earlier actions and revisions          | Make handover and decisions traceable |
| Later: source maintenance | Review expired/unapproved documents           | Keep changing information current     |

The local demo implements the first five elements using synthetic examples and identities. Owner assignment and source-review dates are future hypotheses, not shipped features. Queue counts navigate to real demo cases; no invented ROI, confidence or patient metrics are shown.

## Discovery questions

- Show the last administrative question you had to ask someone else.
- Where was the answer found, and who approves that version?
- Which unresolved tasks must the next shift know about?
- Which tasks already work well in the current software?
- How often do procedures and contacts change?
- Can we test using fictional examples or documents without patient information?
- Who owns the process and who approves a paid continuation?

## Demo and exclusions

Demonstrate a supported answer, missing contact information and two conflicting approved schedules. Unsupported answers remain blocked until a synthetic documented confirmation is loaded. No external message is sent. The clinic names, schedules, contacts and prices in the app are fictional.

Do not build patient lists, clinical guidance, another scheduling/billing system or unrestricted real inbox/file ingestion in this phase.

## Recurring value

A recurring service needs continuing document volume, changing approved information or unresolved work to track. Price drivers include workflow/site count, volume, exceptions, integration complexity, update frequency, support and response commitments. Measure time to correct approved output and corrections; released staff capacity is not automatically cash saved. No monthly price or SaaS demand has been validated yet.
