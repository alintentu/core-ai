import {
  requests,
  slots,
  teams,
  scheduleDay,
  type Clinic,
  type Team,
  type RequestExample,
} from "./examples.ro";
export type Stage =
  "new" | "review" | "waiting" | "approved" | "handover" | "closed";
export const stages: Record<Stage, string> = {
  new: "Nouă",
  review: "În lucru",
  waiting: "În așteptare",
  approved: "Aprobată",
  handover: "Predată",
  closed: "Închisă",
};
export interface DeskRecord {
  stage: Stage;
  previousStage?: Exclude<Stage, "handover" | "closed">;
  owner: Team;
  verified: boolean;
  resolved: boolean;
  slot: string;
  answer: string;
  edited: boolean;
  question: string;
  note: string;
  recipient: string;
  revision: number;
  history: { text: string; at: string }[];
}
type Action =
  | {
      type:
        | "verify"
        | "ask"
        | "reply"
        | "approve"
        | "close"
        | "handover"
        | "resume"
        | "revise";
    }
  | {
      type: "slot" | "answer" | "question" | "note" | "recipient";
      value: string;
    };
function initial(example: RequestExample): DeskRecord {
  return {
    stage: "new",
    owner: teams[0],
    verified: false,
    resolved: false,
    slot: "",
    answer: "",
    edited: false,
    question: example.conflict?.question ?? "",
    note: "",
    recipient: "",
    revision: 1,
    history: [],
  };
}
export function nextStep(r: DeskRecord, e: RequestExample) {
  if (r.stage === "closed") return "Solicitare finalizată în registrul local.";
  if (r.stage === "handover")
    return "Preia solicitarea și verifică nota de tură.";
  if (r.stage === "approved")
    return "Închide solicitarea sau predă răspunsul turei următoare.";
  if (r.stage === "waiting") return "Așteaptă confirmarea administratorului.";
  if (e.conflict && !r.resolved)
    return "Clarifică documentele necesare cu administratorul.";
  if (!r.verified) return "Verifică tariful și documentele necesare.";
  if (!r.slot) return "Alege un interval potrivit din agenda simulată.";
  return "Revizuiește răspunsul și aprobă-l.";
}
export function createDesk() {
  const clinics = new Map<Clinic, Map<string, DeskRecord>>();
  function read(clinic: Clinic, id: string) {
    const example = requests.find((e) => e.id === id);
    if (!example) throw new Error("Solicitare inexistentă.");
    return structuredClone(clinics.get(clinic)?.get(id) ?? initial(example));
  }
  function options(clinic: Clinic, e: RequestExample) {
    return slots
      .filter((s) => s.service === e.service && s.minutes > e.after)
      .map((s) => ({
        ...s,
        available: !requests.some((other) => {
          if (other.id === e.id) return false;
          const r = read(clinic, other.id);
          return (
            r.slot === s.id &&
            (r.stage === "approved" ||
              r.stage === "closed" ||
              (r.stage === "handover" && r.previousStage === "approved"))
          );
        }),
      }));
  }
  function apply(
    clinic: Clinic,
    id: string,
    action: Action,
    role: "operator" | "viewer",
  ) {
    if (role !== "operator")
      throw new Error("Rolul de observator permite doar citirea.");
    const r = read(clinic, id),
      e = requests.find((x) => x.id === id)!;
    const editable = r.stage === "new" || r.stage === "review";
    const ensure = (ok: unknown, message: string) => {
      if (!ok) throw new Error(message);
    };
    let event = "";
    switch (action.type) {
      case "question":
        ensure(
          editable && e.conflict && !r.resolved,
          "Întrebarea nu poate fi modificată.",
        );
        r.question = action.value;
        break;
      case "ask":
        ensure(
          editable && e.conflict && !r.resolved && r.question.trim(),
          "Completează întrebarea pentru administrator.",
        );
        r.stage = "waiting";
        event = "Clarificare înregistrată local: " + r.question;
        break;
      case "reply":
        ensure(
          r.stage === "waiting" && e.conflict,
          "Nu există o clarificare în așteptare.",
        );
        r.resolved = true;
        r.stage = "review";
        event = "Confirmare simulată primită de la administrator.";
        break;
      case "verify":
        ensure(
          editable && (!e.conflict || r.resolved),
          "Clarifică mai întâi informațiile contradictorii.",
        );
        r.verified = true;
        r.stage = "review";
        event = "Tariful și documentele au fost verificate.";
        break;
      case "slot": {
        ensure(
          editable && r.verified,
          "Verifică întâi sursele administrative.",
        );
        const slot = options(clinic, e).find(
          (s) => s.id === action.value && s.available,
        );
        if (!slot)
          throw new Error("Interval indisponibil. Alege alt interval.");
        r.slot = slot.id;
        r.edited = false;
        r.answer = `Consultația cu plată la ${e.service.toLowerCase()} costă ${e.fee} lei. ${e.paperwork}${e.conflict ? " Formularul se completează la ghișeu." : ""} Vă putem propune ${scheduleDay}, la ora ${slot.time}. Intervalul este o propunere, fără programare confirmată.`;
        event =
          "Interval propus: " +
          slot.time +
          ". Răspuns pregătit din sursele verificate.";
        break;
      }
      case "answer":
        ensure(
          editable && r.verified && r.slot,
          "Răspunsul nu poate fi editat acum.",
        );
        r.answer = action.value;
        r.edited = true;
        break;
      case "approve":
        ensure(
          editable &&
            r.verified &&
            (!e.conflict || r.resolved) &&
            r.answer.trim(),
          "Verifică sursele și completează răspunsul.",
        );
        ensure(
          options(clinic, e).some((s) => s.id === r.slot && s.available),
          "Intervalul nu mai este disponibil. Alege alt interval.",
        );
        r.stage = "approved";
        event = "Răspuns și interval aprobate de recepție în simulare.";
        break;
      case "revise":
        ensure(
          r.stage === "approved",
          "Numai răspunsul aprobat poate fi revizuit.",
        );
        r.revision++;
        r.stage = "review";
        event = "Revizie deschisă. Intervalul simulat a fost eliberat.";
        break;
      case "recipient":
      case "note":
        ensure(
          r.stage !== "closed" && r.stage !== "handover",
          "Solicitarea nu poate fi predată.",
        );
        r[action.type] = action.value;
        break;
      case "handover": {
        const recipient = teams.find((t) => t === r.recipient && t !== r.owner);
        if (
          r.stage === "closed" ||
          r.stage === "handover" ||
          !recipient ||
          !r.note.trim()
        )
          throw new Error("Alege o altă tură și completează nota de predare.");
        r.previousStage = r.stage;
        r.owner = recipient;
        r.stage = "handover";
        event = "Predat către " + recipient + ". " + r.note.trim();
        break;
      }
      case "resume":
        ensure(r.stage === "handover", "Solicitarea nu este predată.");
        r.stage = r.previousStage ?? "review";
        delete r.previousStage;
        r.recipient = "";
        r.note = "";
        event = "Solicitare preluată de " + r.owner + ".";
        break;
      case "close":
        ensure(
          r.stage === "approved",
          "Aprobă răspunsul sau preia predarea înainte de închidere.",
        );
        r.stage = "closed";
        event = "Solicitare închisă local. Răspunsul aprobat a fost păstrat.";
        break;
    }
    if (event) r.history.push({ text: event, at: new Date().toISOString() });
    if (!clinics.has(clinic)) clinics.set(clinic, new Map());
    clinics.get(clinic)!.set(id, r);
  }
  return { read, options, apply, reset: () => clinics.clear() };
}
export type Desk = ReturnType<typeof createDesk>;
export type DeskAction = Action;
