import { useState } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  CalendarDays,
  Check,
  FileText,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { AutoGrowTextarea } from "../../components/AutoGrowTextarea";
import {
  scheduleDay,
  teams,
  type Clinic,
  type DeskSource,
  type RequestExample,
} from "./examples.ro";
import { stages, type Desk, type DeskRecord, type DeskAction } from "./desk";
type Role = "operator" | "viewer";
interface WorkProps {
  desk: Desk;
  clinic: Clinic;
  example: RequestExample;
  record: DeskRecord;
  role: Role;
  act: (a: DeskAction) => void;
}
function SourceCues({ sources }: { sources: DeskSource[] }) {
  return (
    <ul className="rd-source-cues" aria-label="Surse pentru verificare">
      {sources.map((source) => (
        <li key={source.title}>
          {source.title} · v{source.version}
        </li>
      ))}
    </ul>
  );
}

function CopyApprovedAnswer({ answer }: { answer: string }) {
  const [copyStatus, setCopyStatus] = useState("");
  return (
    <div>
      <button
        className="rd-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(answer);
            setCopyStatus("Răspuns copiat. Niciun mesaj trimis.");
          } catch {
            setCopyStatus(
              "Copiere indisponibilă. Poți selecta textul răspunsului.",
            );
          }
        }}
      >
        Copiază răspunsul aprobat
      </button>
      <span className="rd-caption" role="status">
        {copyStatus}
      </span>
    </div>
  );
}
export function Review({
  desk,
  clinic,
  example: e,
  record: r,
  role,
  act,
}: WorkProps) {
  const editable =
    role === "operator" && (r.stage === "new" || r.stage === "review");
  const options = desk.options(clinic, e);
  const selected = options.find((s) => s.id === r.slot);
  const [replaceSlot, setReplaceSlot] = useState("");
  if (!editable && replaceSlot) setReplaceSlot("");
  const sources = [
    ...e.sources,
    ...(r.resolved && e.conflict ? [e.conflict.reply] : []),
  ];
  const locked = r.stage === "closed" || r.stage === "handover";
  return (
    <>
      <section className="rd-step">
        <div className="rd-step-heading">
          <BookOpen size={18} />
          <h3>Tarif și documente</h3>
          {r.verified && (
            <span className="rd-verified">
              <Check size={14} />
              Verificate
            </span>
          )}
        </div>
        <div className="rd-facts">
          <div>
            <small>Consultație cu plată</small>
            <strong>{e.fee} lei</strong>
            <SourceCues
              sources={e.sources.filter((s) => s.subject === "fee")}
            />
          </div>
          <div>
            <small>La înregistrare</small>
            <strong>
              {e.conflict && !r.resolved
                ? "Instrucțiuni diferite"
                : "Act de identitate"}
            </strong>
            <SourceCues
              sources={
                e.conflict && r.resolved
                  ? [e.conflict.reply]
                  : e.sources.filter((s) => s.subject === "paperwork")
              }
            />
          </div>
        </div>
        <details className="rd-sources">
          <summary>
            <FileText size={15} />
            Consultă sursele administrative <span>{sources.length}</span>
          </summary>
          {sources.map((s) => (
            <article key={s.title}>
              <strong>
                {s.title} · v{s.version}
              </strong>
              <p>{s.text}</p>
            </article>
          ))}
        </details>
        {e.conflict && !r.resolved && (
          <div className="rd-clarify">
            <strong>Este necesară o confirmare</strong>
            <p>
              Procedura generală și fișa ghișeului diferă în privința
              formularului.
            </p>
            <label>
              Întrebare pentru administrator
              <AutoGrowTextarea
                value={r.question}
                readOnly={!editable}
                onChange={(ev) =>
                  act({ type: "question", value: ev.target.value })
                }
              />
            </label>
            {r.stage === "waiting" ? (
              <button
                className="rd-primary"
                disabled={role === "viewer"}
                onClick={() => act({ type: "reply" })}
              >
                Încarcă răspunsul simulat
              </button>
            ) : (
              !locked && (
                <button
                  className="rd-secondary"
                  disabled={!editable || !r.question.trim()}
                  onClick={() => act({ type: "ask" })}
                >
                  Înregistrează clarificarea local
                </button>
              )
            )}
          </div>
        )}
        {r.resolved && e.conflict && (
          <div className="rd-confirm">
            <strong>Administrator · răspuns simulat</strong>
            <p>{e.conflict.reply.text}</p>
          </div>
        )}
        {!r.verified && (!e.conflict || r.resolved) && !locked && (
          <button
            className="rd-primary"
            disabled={!editable}
            onClick={() => act({ type: "verify" })}
          >
            <Check size={16} />
            Confirm tariful și documentele
          </button>
        )}
      </section>
      {r.verified && (
        <section className="rd-step">
          <div className="rd-step-heading">
            <CalendarDays size={18} />
            <h3>Interval propus</h3>
          </div>
          <p className="rd-caption">
            Agendă fictivă · {scheduleDay} · {e.service}
          </p>
          <div
            className="rd-slots"
            role="group"
            aria-label="Intervale disponibile"
          >
            {options.map((s) => (
              <button
                key={s.id}
                disabled={!editable || !s.available}
                aria-pressed={s.id === r.slot}
                onClick={() => {
                  if (s.id === r.slot) return;
                  if (r.answer && r.edited) {
                    setReplaceSlot(s.id);
                    return;
                  }
                  act({ type: "slot", value: s.id });
                }}
              >
                {s.time}
                {!s.available ? (
                  " · ocupat"
                ) : s.id === r.slot ? (
                  <Check size={14} />
                ) : null}
              </button>
            ))}
          </div>
          {editable && replaceSlot && (
            <div className="rd-clarify">
              <p>
                Schimbarea intervalului reface răspunsul din surse și
                înlocuiește editările.
              </p>
              <button
                className="rd-secondary"
                onClick={() => {
                  act({ type: "slot", value: replaceSlot });
                  setReplaceSlot("");
                }}
              >
                Schimbă intervalul
              </button>
              <button className="rd-link" onClick={() => setReplaceSlot("")}>
                Păstrează răspunsul
              </button>
            </div>
          )}
        </section>
      )}
      {r.slot && (
        <section className="rd-step">
          <div className="rd-step-heading">
            <MessageSquare size={18} />
            <h3>Răspuns pentru solicitant</h3>
          </div>
          <p className="rd-caption">
            Propunere din surse · revizia {r.revision} · interval{" "}
            {selected?.time}
          </p>
          {editable ? (
            <label className="rd-answer">
              <span className="sr-only">Răspuns editabil</span>
              <AutoGrowTextarea
                value={r.answer}
                onChange={(ev) => {
                  act({ type: "answer", value: ev.target.value });
                }}
              />
            </label>
          ) : (
            <p className="rd-read">{r.answer}</p>
          )}
          {editable && (
            <button
              className="rd-primary"
              disabled={
                !r.answer.trim() || !selected?.available || !!replaceSlot
              }
              onClick={() => act({ type: "approve" })}
            >
              <ShieldCheck size={16} />
              Aprobă răspunsul și intervalul
            </button>
          )}
          {r.stage === "approved" && (
            <div className="rd-actions">
              <button
                className="rd-primary"
                disabled={role === "viewer"}
                onClick={() => act({ type: "close" })}
              >
                <Check size={16} />
                Închide solicitarea
              </button>
              <button
                className="rd-secondary"
                disabled={role === "viewer"}
                onClick={() => act({ type: "revise" })}
              >
                Revizuiește
              </button>
            </div>
          )}
          {["approved", "closed"].includes(r.stage) && (
            <CopyApprovedAnswer key={r.revision} answer={r.answer} />
          )}
          {r.stage === "closed" && (
            <strong className="rd-verified">
              <Check size={16} />
              Răspuns aprobat și păstrat local
            </strong>
          )}
        </section>
      )}
    </>
  );
}
export function Continuity({
  record: r,
  role,
  act,
}: Pick<WorkProps, "record" | "role" | "act">) {
  return (
    <>
      <div className="rd-step-heading">
        <ArrowLeftRight size={17} />
        <h3>Predare de tură</h3>
      </div>
      {r.stage === "handover" ? (
        <>
          <p className="rd-read">{r.note}</p>
          <p className="rd-caption">
            Stare la predare · {stages[r.previousStage ?? "review"]}
          </p>
          <button
            disabled={role === "viewer"}
            className="rd-secondary"
            onClick={() => act({ type: "resume" })}
          >
            Preia solicitarea
          </button>
        </>
      ) : r.stage === "closed" ? (
        <p className="rd-caption">Solicitarea este închisă.</p>
      ) : (
        <details>
          <summary>Predă unui coleg</summary>
          <label>
            Tură destinatară
            <select
              value={r.recipient}
              disabled={role === "viewer"}
              onChange={(ev) =>
                act({ type: "recipient", value: ev.target.value })
              }
            >
              <option value="">Alege tura</option>
              {teams
                .filter((t) => t !== r.owner)
                .map((t) => (
                  <option key={t}>{t}</option>
                ))}
            </select>
          </label>
          <label>
            Ce trebuie continuat?
            <AutoGrowTextarea
              value={r.note}
              readOnly={role === "viewer"}
              onChange={(ev) => act({ type: "note", value: ev.target.value })}
            />
          </label>
          <button
            className="rd-secondary"
            disabled={role === "viewer" || !r.note.trim() || !r.recipient}
            onClick={() => act({ type: "handover" })}
          >
            Confirmă predarea
          </button>
        </details>
      )}
    </>
  );
}
