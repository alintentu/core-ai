import type {
  ModuleId,
  Organization,
  Scenario,
  Source,
} from "../core/workflow";

export const modules: {
  id: ModuleId;
  name: string;
  description: string;
  verb: string;
}[] = [
  {
    id: "medical",
    name: "Reception workbench",
    description:
      "Clear administrative answers, grounded in approved procedures.",
    verb: "Prepare response",
  },
  {
    id: "distribution",
    name: "Order workbench",
    description: "Turn incoming requests into checked quotation drafts.",
    verb: "Prepare quotation",
  },
  {
    id: "transport",
    name: "Document workbench",
    description: "See what is missing before a shipment reaches billing.",
    verb: "Check documents",
  },
];
export const organizations: Organization[] = [
  { id: "clinic-a", name: "Northstar Clinic", module: "medical" },
  { id: "clinic-b", name: "Willow Clinic", module: "medical" },
  { id: "supply-a", name: "Atlas Supply", module: "distribution" },
  { id: "supply-b", name: "Cedar Supply", module: "distribution" },
  { id: "transport-a", name: "Waypoint Logistics", module: "transport" },
  { id: "transport-b", name: "Summit Logistics", module: "transport" },
];
const fees: Source = {
  id: "fees",
  title: "Reception handbook · pricing",
  version: "1.3 · synthetic",
  text: "§2.1 — Use the tariff register entry marked “Current”. If two versions have the same effective date, ask the administrator to confirm the active version before quoting a price. Reception cannot amend tariffs.",
};
const suppliers: Source = {
  id: "suppliers",
  title: "Supplier request procedure",
  version: "1.0 · synthetic",
  text: "§3 — Record the supplier business name, topic and business contact. Forward to the administrator. Reception may acknowledge receipt but must not promise approval or a delivery slot.",
};
const hours: Source = {
  id: "hours",
  title: "Reception handbook · opening hours",
  version: "1.2 · synthetic",
  text: "§1 — Approved and effective in this fictional example: the administrative desk is open Monday to Friday and closed on Saturdays.",
};
const note: Source = {
  id: "note",
  title: "Approved schedule circular",
  version: "1.0 · synthetic",
  text: "§2 — Also marked approved and effective for the same period: the administrative desk opens Saturday, 09:00–12:00. This conflicts with the handbook.",
};
export const scenarios: Scenario[] = [
  {
    id: "med-tariff",
    module: "medical",
    reference: "ADM-001",
    category: "Ready to review",
    title: "Which tariff list should reception use?",
    request:
      "A new colleague needs to find the current tariff list. Where should they look, and what should they do if two versions appear current?",
    sources: [fees],
    checks: [
      {
        id: "source",
        label: "Approved procedure available",
        detail: "Handbook v1.3, section 2.1 supports this answer.",
        blocking: true,
        passed: true,
      },
      {
        id: "scope",
        label: "Administrative scope only",
        detail: "No patient information or clinical guidance is involved.",
        blocking: true,
        passed: true,
      },
    ],
    output:
      "Use the entry marked “Current” in the internal tariff register. If two versions share the same effective date, ask the administrator to confirm which one applies before quoting a price. Reception should not amend the tariff list.\n\nSource: Reception handbook v1.3, §2.1 (synthetic).",
  },
  {
    id: "med-supplier",
    clarification: {
      recipient: "Clinic administrator (demo role)",
      message:
        "Please confirm which internal queue or contact should receive supplier delivery requests. The procedure identifies the administrator role but does not name a current contact. Reception will acknowledge receipt without approving a delivery slot.",
    },
    module: "medical",
    reference: "ADM-002",
    category: "Missing information",
    title: "Who approves a supplier delivery request?",
    request:
      "A supplier asks reception to confirm a delivery slot. Can reception approve it, and which internal contact should receive the request?",
    sources: [suppliers],
    checks: [
      {
        id: "scope",
        label: "Reception authority is defined",
        detail:
          "Reception may acknowledge receipt, but cannot approve delivery.",
        blocking: true,
        passed: true,
      },
      {
        id: "owner",
        label: "Named administrative contact missing",
        detail:
          "The procedure identifies a role, but contains no current contact.",
        blocking: true,
        passed: false,
      },
    ],
    output:
      "Acknowledge receipt without confirming a delivery slot. Record the business name, topic and business contact. Forward to the administrator after confirming the current internal contact.\n\nOpen question: who owns this administrative queue?\nSource: Supplier request procedure v1.0, §3 (synthetic).",
    resolution: {
      label: "Load simulated contact confirmation",
      source: {
        id: "supplier-confirmation",
        title: "Administrator confirmation · supplier routing",
        version: "1.0 · synthetic",
        text: "Approved demo update: route supplier requests to the Internal Administration queue. This is a fictional queue, not a real email address.",
      },
      output:
        "Acknowledge receipt without confirming a delivery slot. Record the supplier business name, topic and business contact, then route the request to Internal Administration.\n\nSources: Supplier request procedure v1.0, §3; Administrator confirmation v1.0 (synthetic).",
    },
  },
  {
    id: "med-hours",
    clarification: {
      recipient: "Clinic administrator (demo role)",
      message:
        "Please confirm the administrative desk opening hours for Saturday. The approved handbook says closed, while the approved circular says 09:00–12:00 for the same period. Which schedule applies, and which document supersedes the other?",
    },
    module: "medical",
    reference: "ADM-003",
    category: "Conflicting sources",
    title: "Can we confirm Saturday opening?",
    request:
      "The handbook and an approved circular disagree about Saturday opening. What can reception communicate?",
    sources: [hours, note],
    checks: [
      {
        id: "version",
        label: "Two approved schedules disagree",
        detail:
          "Both claim to apply to the same period. Neither can be selected without a documented resolution.",
        blocking: true,
        passed: false,
      },
      {
        id: "scope",
        label: "No clinical content",
        detail: "The request concerns desk opening hours only.",
        blocking: true,
        passed: true,
      },
    ],
    output:
      "Saturday opening cannot be confirmed from these documents. Ask the administrator to resolve the conflict before communicating hours. Both documents are marked approved for the same period.\n\nSources: Reception handbook v1.2, §1; Approved schedule circular v1.0, §2 (synthetic).",
    resolution: {
      label: "Load simulated schedule confirmation",
      source: {
        id: "hours-confirmation",
        title: "Approved desk schedule",
        version: "2.0 · synthetic",
        text: "Approved demo resolution: the administrative desk is closed on Saturdays. This explicitly supersedes both the handbook schedule and the conflicting circular for this period. Fictional schedule for demonstration only.",
      },
      output:
        "The administrative desk is closed on Saturdays according to the approved desk schedule v2.0, which supersedes both conflicting schedules.\n\nSource: Approved desk schedule v2.0 (synthetic; not a real clinic schedule).",
    },
  },
  {
    id: "dist-clear",
    module: "distribution",
    reference: "ORD-101",
    category: "Ready to review",
    title: "Prepare a quotation for a clear request",
    request:
      "Please quote 20 bags of EXT-25 exterior adhesive and 4 rolls of MESH-50. Delivery is not required.",
    sources: [
      {
        id: "catalog-1",
        title: "Demonstration product catalog",
        version: "1.0 · synthetic",
        text: "EXT-25 — Exterior adhesive, 25 kg bag: €8 per bag. MESH-50 — Fiberglass mesh, 50 m roll: €25 per roll. Prices exclude tax. Stock and customer-specific discounts are not connected.",
      },
    ],
    checks: [
      {
        id: "match",
        label: "Product codes and units match",
        detail: "Both requested codes exist in the demo catalog.",
        blocking: true,
        passed: true,
      },
    ],
    output:
      "QUOTATION DRAFT\n20 × EXT-25, 25 kg bags × €8 = €160\n4 × MESH-50, 50 m rolls × €25 = €100\nSubtotal excluding tax: €260\nDelivery: not requested.\n\nDemo prices only. Verify availability and customer terms before any real quotation.\nSource: Demonstration product catalog v1.0.",
  },
  {
    id: "dist-ambiguous",
    clarification: {
      recipient: "Customer business contact (demo role)",
      message:
        "Please confirm the insulation grade (EPS 80 or EPS 100) and whether thickness “10” means 100 mm, for a quantity of 30 m². We have not selected a product or price.",
    },
    module: "distribution",
    reference: "ORD-102",
    category: "Missing information",
    title: "Clarify an incomplete insulation request",
    request:
      "Please quote 30 m² of insulation, thickness 10. I will collect it.",
    sources: [
      {
        id: "catalog-2",
        title: "Insulation catalog excerpt",
        version: "1.0 · synthetic",
        text: "EPS80-100: EPS 80 insulation, 100 mm, €7/m². EPS100-100: EPS 100 insulation, 100 mm, €9/m². Both exist in this fictional catalog. Never choose a grade or infer units without confirmation.",
      },
    ],
    checks: [
      {
        id: "spec",
        label: "Grade and thickness unit are missing",
        detail: "“Thickness 10” does not uniquely identify a product.",
        blocking: true,
        passed: false,
      },
    ],
    output:
      "CLARIFICATION DRAFT\nPlease confirm the insulation grade (EPS 80 or EPS 100) and whether you require a thickness of 100 mm, for 30 m². No product or price has been selected.\n\nSource: Insulation catalog excerpt v1.0 (synthetic).",
    resolution: {
      label: "Load simulated customer clarification",
      source: {
        id: "spec-confirmed",
        title: "Customer specification confirmation",
        version: "1.0 · synthetic",
        text: "Fictional customer confirms EPS 80, 100 mm, 30 m², collection.",
      },
      output:
        "QUOTATION DRAFT\n30 m² × EPS80-100 (EPS 80, 100 mm) × €7 = €210 excluding tax.\nCollection requested. Stock is not connected.\n\nSources: Insulation catalog excerpt v1.0; Customer specification confirmation v1.0 (synthetic).",
    },
  },
  {
    id: "dist-conflict",
    clarification: {
      recipient: "Customer business contact (demo role)",
      message:
        "Please confirm whether you require 12 or 21 units of FIX-01. Your email states 12 units, while the attached request sheet states 21. We will prepare the quotation after confirmation.",
    },
    module: "distribution",
    reference: "ORD-103",
    category: "Conflicting sources",
    title: "Resolve a quantity mismatch",
    request:
      "Email requests 12 units of FIX-01. The attached request sheet lists 21 units of FIX-01.",
    sources: [
      {
        id: "email",
        title: "Customer email",
        version: "Original · synthetic",
        text: "Requested quantity: 12 units of FIX-01.",
      },
      {
        id: "sheet",
        title: "Attached request sheet",
        version: "A · synthetic",
        text: "Requested quantity: 21 units of FIX-01. Demo unit price: €5 excluding tax.",
      },
    ],
    checks: [
      {
        id: "qty",
        label: "Quantities disagree: 12 versus 21",
        detail: "Do not silently prefer either source.",
        blocking: true,
        passed: false,
      },
    ],
    output:
      "CLARIFICATION DRAFT\nYour email requests 12 units of FIX-01, while the attachment lists 21. Please confirm the intended quantity before we prepare the quotation.",
    resolution: {
      label: "Load simulated quantity confirmation",
      source: {
        id: "qty-confirmed",
        title: "Confirmed quantity",
        version: "1.0 · synthetic",
        text: "Fictional customer confirms 12 units. The attachment is superseded for quantity only.",
      },
      output:
        "QUOTATION DRAFT\n12 × FIX-01 × €5 = €60 excluding tax.\n\nSources: Attached request sheet A (unit price); Confirmed quantity v1.0 (quantity). Synthetic data; stock not connected.",
    },
  },
  {
    id: "tr-clear",
    module: "transport",
    reference: "TR-1043",
    category: "Ready to review",
    title: "Check a complete transport document set",
    request:
      "Check the fictional shipment TR-1043 before it is handed to billing.",
    sources: [
      {
        id: "tr-1",
        title: "Shipment document index",
        version: "1.0 · synthetic",
        text: "Order: TR-1043, present. Signed CMR: TR-1043, present. Billing checklist: requires an order and matching signed CMR. Other contractual requirements are outside this demo.",
      },
    ],
    checks: [
      {
        id: "docs",
        label: "Required demo documents present",
        detail: "Order and signed CMR share reference TR-1043.",
        blocking: true,
        passed: true,
      },
    ],
    output:
      "HANDOVER DRAFT\nTR-1043 has an order and matching signed CMR under the demonstration checklist. Ready for operator approval and a subsequent billing review.\n\nNo invoice has been created. Source: Shipment document index v1.0 (synthetic).",
  },
  {
    id: "tr-missing",
    clarification: {
      recipient: "Document coordinator (demo role)",
      message:
        "Please provide the signed CMR for shipment TR-1042 and confirm that its reference matches the transport order. The billing handover remains blocked until this document is checked.",
    },
    module: "transport",
    reference: "TR-1042",
    category: "Missing information",
    title: "Find the missing signed CMR",
    request:
      "TR-1042 is completed, but the billing document pack may be incomplete.",
    sources: [
      {
        id: "tr-2",
        title: "Shipment document index",
        version: "1.0 · synthetic",
        text: "Order: TR-1042, present. Signed CMR: missing. Billing checklist: requires both before handover.",
      },
    ],
    checks: [
      {
        id: "cmr",
        label: "Signed CMR is missing",
        detail: "The demonstration billing checklist is not satisfied.",
        blocking: true,
        passed: false,
      },
    ],
    output:
      "DOCUMENT REQUEST DRAFT\nPlease provide the signed CMR for TR-1042. Keep the case out of the billing handover until the matching document has been checked.\n\nSource: Shipment document index v1.0 (synthetic).",
    resolution: {
      label: "Load simulated received document",
      source: {
        id: "cmr-confirmed",
        title: "Received signed CMR index",
        version: "1.0 · synthetic",
        text: "Signed CMR for TR-1042 received and matched to its order in this recorded example.",
      },
      output:
        "HANDOVER DRAFT\nOrder and signed CMR match TR-1042 in the recorded example. The demonstration checklist is complete, pending operator approval.\n\nNo invoice has been created. Sources: Shipment document index v1.0; Received signed CMR index v1.0 (synthetic).",
    },
  },
  {
    id: "tr-conflict",
    clarification: {
      recipient: "Document coordinator (demo role)",
      message:
        "Please replace the attached TR-1041 CMR with the correct signed document for shipment TR-1044. Confirm that the replacement matches the order reference before billing handover.",
    },
    module: "transport",
    reference: "TR-1044",
    category: "Conflicting sources",
    title: "Catch a document linked to the wrong shipment",
    request:
      "The TR-1044 order has a signed CMR attached. Check that they refer to the same shipment.",
    sources: [
      {
        id: "tr-3",
        title: "Order and attached CMR index",
        version: "1.0 · synthetic",
        text: "Order reference: TR-1044. Attached signed CMR reference: TR-1041. Do not associate a document with a different shipment reference.",
      },
    ],
    checks: [
      {
        id: "reference",
        label: "Shipment references do not match",
        detail: "Order TR-1044 versus signed CMR TR-1041.",
        blocking: true,
        passed: false,
      },
    ],
    output:
      "EXCEPTION DRAFT\nThe attached CMR belongs to TR-1041, not TR-1044. Request the correct signed document and verify its reference before handover.\n\nSource: Order and attached CMR index v1.0 (synthetic).",
    resolution: {
      label: "Load simulated replacement document",
      source: {
        id: "reference-confirmed",
        title: "Replacement CMR index",
        version: "1.0 · synthetic",
        text: "Recorded correction: the unrelated TR-1041 document is removed from this pack and replaced by a signed CMR matching TR-1044.",
      },
      output:
        "HANDOVER DRAFT\nThe replacement signed CMR matches TR-1044. The unrelated TR-1041 document is excluded from this pack. Ready for operator review under the demo checklist.\n\nSource: Replacement CMR index v1.0 (synthetic). No invoice created.",
    },
  },
];
