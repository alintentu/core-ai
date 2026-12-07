import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  ChevronDown,
  ClipboardList,
  Clock3,
  Headphones,
  History,
  Inbox,
  Layers3,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { requests, type Clinic } from "./examples.ro";
import { nextStep, stages, type Desk, type DeskAction } from "./desk";
import { Review, Continuity } from "./RequestReview";
import "./reception.css";
type Role = "operator" | "viewer";
type Filter = "all" | "waiting" | "handover" | "closed";
export function Reception({ desk }: { desk: Desk }) {
  const [clinic, setClinic] = useState<Clinic>("clinic-a"),
    [role, setRole] = useState<Role>("operator"),
    [filter, setFilter] = useState<Filter>("all"),
    [id, setId] = useState(requests[0].id),
    [query, setQuery] = useState(""),
    [queueOpen, setQueueOpen] = useState(false),
    [error, setError] = useState(""),
    [, refresh] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = "ro";
    document.title = "Recepție • CORE AI";
    document.querySelector(".rd")?.scrollIntoView?.({ block: "start" });
    return () => {
      document.documentElement.lang = prev;
      document.title = "CORE AI";
    };
  }, []);
  const visible = requests.filter(
    (e) =>
      (filter === "all" || desk.read(clinic, e.id).stage === filter) &&
      [e.title, e.service, e.id]
        .join(" ")
        .toLocaleLowerCase("ro")
        .includes(query.trim().toLocaleLowerCase("ro")),
  );
  const e = visible.find((e) => e.id === id) ?? visible[0],
    r = e && desk.read(clinic, e.id);
  function act(a: DeskAction) {
    if (!e) return;
    try {
      desk.apply(clinic, e.id, a, role);
      setError("");
      setId(e.id);
      if (filter !== "all" && desk.read(clinic, e.id).stage !== filter)
        setFilter("all");
      refresh((v) => v + 1);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Operațiunea a eșuat.");
    }
  }
  const counts = (f: Filter) =>
    requests.filter((e) => f === "all" || desk.read(clinic, e.id).stage === f)
      .length;
  return (
    <div className="rd" lang="ro">
      <a
        href="#desk-content"
        className="skip-link"
        onClick={(ev) => {
          ev.preventDefault();
          document.getElementById("desk-content")?.focus();
        }}
      >
        Sari la solicitare
      </a>
      <header className="rd-bar">
        <div className="rd-brand">
          <span>
            <Layers3 size={20} />
          </span>{" "}
          CORE AI
        </div>
        <span className="rd-divider" />
        <span className="rd-appname">
          <Headphones size={17} /> Recepție medicală
        </span>
        <label className="rd-modules">
          <span className="sr-only">Modul activ</span>
          <select
            value="medical"
            onChange={(ev) => {
              window.location.hash = "/" + ev.target.value;
            }}
          >
            <option value="medical">Recepție medicală</option>
            <option value="distribution">Distribuție</option>
            <option value="transport">Transport</option>
          </select>
        </label>
      </header>
      <main className="rd-main">
        <div className="rd-title">
          <div>
            <p className="rd-kicker">
              <Activity size={14} /> OPERAȚIUNI DE RECEPȚIE
            </p>
            <h1>Registrul de solicitări</h1>
          </div>
          <div className="rd-settings">
            <label>
              Clinică simulată
              <select
                value={clinic}
                onChange={(ev) => {
                  setClinic(ev.target.value as Clinic);
                  setFilter("all");
                  setQuery("");
                  setId(requests[0].id);
                  setError("");
                }}
              >
                <option value="clinic-a">Clinica Demo Nord</option>
                <option value="clinic-b">Clinica Demo Vest</option>
              </select>
            </label>
            <label>
              Rol simulat
              <select
                value={role}
                onChange={(ev) => {
                  setRole(ev.target.value as Role);
                  setError("");
                }}
              >
                <option value="operator">Operator</option>
                <option value="viewer">Observator</option>
              </select>
            </label>
          </div>
        </div>
        <p className="rd-demo">
          <ShieldCheck size={16} />
          <span>
            <strong>Simulare locală.</strong> Tarife și agendă fictive. Niciun
            mesaj trimis, nicio programare reală. Datele se șterg la
            reîncărcare.
          </span>
        </p>
        <div
          className="rd-filter"
          role="group"
          aria-label="Filtrează solicitările"
        >
          {(
            [
              ["all", "Toate"],
              ["waiting", "În așteptare"],
              ["handover", "Predate"],
              ["closed", "Închise"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              aria-pressed={filter === v}
              onClick={() => {
                setFilter(v);
                setQuery("");
                setError("");
              }}
            >
              {label}
              <b>{counts(v)}</b>
            </button>
          ))}
        </div>
        <div className="rd-work">
          <aside className="rd-queue">
            <div className="rd-queue-title">
              <Inbox size={18} />
              <h2>Solicitări</h2>
              <span>{visible.length}</span>
            </div>
            <button
              className="rd-queue-toggle"
              aria-expanded={queueOpen}
              onClick={() => setQueueOpen(!queueOpen)}
            >
              <Inbox size={18} />
              Alege solicitarea ({visible.length})<ChevronDown size={16} />
            </button>
            <div className={queueOpen ? "rd-queue-body open" : "rd-queue-body"}>
              <label className="rd-search">
                <span className="sr-only">Caută în registru</span>
                <input
                  type="search"
                  placeholder="Caută serviciul sau solicitarea…"
                  value={query}
                  onChange={(ev) => {
                    setQuery(ev.target.value);
                    setError("");
                  }}
                />
              </label>
              {visible.map((x) => {
                const record = desk.read(clinic, x.id);
                return (
                  <button
                    key={x.id}
                    className="rd-case"
                    aria-pressed={e?.id === x.id}
                    onClick={() => {
                      setId(x.id);
                      setError("");
                      setQueueOpen(false);
                      if (window.matchMedia?.("(max-width: 760px)").matches)
                        requestAnimationFrame(() => heading.current?.focus());
                    }}
                  >
                    <small>
                      {x.id}
                      <span>{x.received}</span>
                    </small>
                    <strong>{x.title}</strong>
                    <span>{x.service}</span>
                    <em className={"rd-status " + record.stage}>
                      {stages[record.stage]}
                    </em>
                  </button>
                );
              })}
            </div>
          </aside>
          <section className="rd-detail" id="desk-content" tabIndex={-1}>
            {e && r ? (
              <>
                <header className="rd-case-head">
                  <div className="rd-meta">
                    {e.id}
                    <span>·</span>
                    {e.channel === "Telefon" ? (
                      <Phone size={13} />
                    ) : (
                      <UserRound size={13} />
                    )}{" "}
                    {e.channel} · {e.received}
                  </div>
                  <div className="rd-case-title">
                    <h2 tabIndex={-1} ref={heading}>
                      {e.title}
                    </h2>
                    <span className={"rd-status " + r.stage}>
                      {stages[r.stage]}
                    </span>
                  </div>
                  <p className="rd-request">„{e.request}”</p>
                </header>
                <div className="rd-content">
                  <div className="rd-primary-col">
                    <Review
                      key={clinic + e.id}
                      {...{ desk, clinic, example: e, record: r, role, act }}
                    />
                  </div>
                  <aside className="rd-context">
                    <section className="rd-next">
                      <div className="rd-step-heading">
                        <ArrowRight size={17} />
                        <h3>Următorul pas</h3>
                      </div>
                      <p aria-live="polite">{nextStep(r, e)}</p>
                      <span>
                        <UserRound size={14} />
                        {r.owner}
                      </span>
                    </section>
                    <section className="rd-side">
                      <Continuity
                        key={clinic + e.id}
                        record={r}
                        role={role}
                        act={act}
                      />
                    </section>
                    <details
                      className="rd-history"
                      key={"history" + clinic + e.id}
                    >
                      <summary>
                        <History size={16} />
                        Istoric <b>{r.history.length}</b>
                      </summary>
                      {r.history.length ? (
                        <ol>
                          {r.history.map((h, i) => (
                            <li key={i}>
                              <time>
                                {new Date(h.at).toLocaleTimeString("ro-RO", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </time>
                              <p>{h.text}</p>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="rd-caption">
                          Nicio acțiune înregistrată.
                        </p>
                      )}
                    </details>
                  </aside>
                </div>
                {error && (
                  <p role="alert" className="rd-error">
                    {error}
                  </p>
                )}
              </>
            ) : (
              <div className="rd-empty">
                <ClipboardList size={28} />
                <h2>Nicio solicitare în această listă</h2>
                <button
                  className="rd-secondary"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                >
                  Arată toate solicitările
                </button>
              </div>
            )}
          </section>
        </div>
        <footer className="rd-foot">
          <Clock3 size={14} /> Sesiune locală · numai solicitări administrative
          anonime
        </footer>
      </main>
    </div>
  );
}
