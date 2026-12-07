import { useEffect, useReducer, useRef, useState } from "react";
import {
  Activity,
  Check,
  CheckCheck,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Download,
  FileCheck2,
  FileText,
  History,
  Layers3,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import {
  blockers,
  canApprove,
  createLocalRepository,
  transition,
  type CaseAction,
  type CaseStatus,
  type ModuleId,
  type Role,
} from "../core/workflow";
import { modules, organizations, scenarios } from "../scenarios/catalog";
import { SourceViewer } from "../components/SourceViewer";
import { AutoGrowTextarea } from "../components/AutoGrowTextarea";
import { ClarificationComposer } from "../components/ClarificationComposer";
import { exampleKind } from "./presentation";

const icons = { medical: Activity, distribution: Package, transport: Truck };
const statusNames: Record<CaseStatus, string> = {
  closed: "Closed locally",
  new: "Not prepared",
  review: "In review",
  waiting: "Awaiting confirmation",
  approved: "Approved",
  rejected: "Rejected",
};
function moduleFromHash(): ModuleId {
  const value = window.location.hash.slice(2);
  return value === "distribution" || value === "transport" ? value : "medical";
}
type InstallPrompt = Event & {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

export function App() {
  const repository = useRef(createLocalRepository());
  const [, refresh] = useReducer((value) => value + 1, 0);
  const [moduleId, setModuleId] = useState<ModuleId>(moduleFromHash);
  const [organizationId, setOrganizationId] = useState(
    () => organizations.find((org) => org.module === moduleFromHash())!.id,
  );
  const [selectedId, setSelectedId] = useState("");
  const [role, setRole] = useState<Role>("operator");
  const [filter, setFilter] = useState<"all" | "attention" | "approved">("all");
  const [mobileNav, setMobileNav] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CaseStatus | "all">("all");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [clarificationDrafts, setClarificationDrafts] = useState<
    Record<string, string>
  >({});
  const [tab, setTab] = useState<"sources" | "history">("sources");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(
    null,
  );
  const [helpOpen, setHelpOpen] = useState(false);
  const resetCancel = useRef<HTMLButtonElement>(null);
  const resetTrigger = useRef<HTMLButtonElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menuClose = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const caseHeading = useRef<HTMLHeadingElement>(null);
  const [queueOpen, setQueueOpen] = useState(false);
  const workspaceHeading = useRef<HTMLHeadingElement>(null);
  const previousModule = useRef(moduleId);
  const wasMenuOpen = useRef(false);

  useEffect(() => {
    const change = () => {
      const id = moduleFromHash();
      setModuleId(id);
      setOrganizationId(organizations.find((org) => org.module === id)!.id);
      setSelectedId("");
      setFilter("all");
      setQuery("");
      setStatusFilter("all");
      setQueueOpen(false);
      setTab("sources");
      setMobileNav(false);
      setMessage("");
      setError("");
    };
    const install = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("beforeinstallprompt", install);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("beforeinstallprompt", install);
    };
  }, []);
  useEffect(() => {
    if (resetOpen) resetCancel.current?.focus();
  }, [resetOpen]);

  useEffect(() => {
    if (mobileNav) menuClose.current?.focus();
    else if (wasMenuOpen.current) menuTrigger.current?.focus();
    wasMenuOpen.current = mobileNav;
  }, [mobileNav]);

  useEffect(() => {
    if (previousModule.current !== moduleId) {
      workspaceHeading.current?.focus({ preventScroll: true });
      document
        .getElementById("workspace")
        ?.scrollIntoView?.({ block: "start" });
      previousModule.current = moduleId;
    }
  }, [moduleId]);

  function jumpTo(section: string) {
    const target = document.getElementById(section);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "start" });
  }

  const module = modules.find((item) => item.id === moduleId)!;
  const organization = organizations.find(
    (item) => item.id === organizationId,
  )!;
  const available = scenarios.filter((item) => item.module === moduleId);
  const getCase = (id: string) => repository.current.read(organizationId, id);
  const needsAttention = (id: string) => {
    const scenario = available.find((item) => item.id === id)!;
    const item = getCase(id);
    if (moduleId === "medical") return item.status === "waiting";
    return item.status !== "rejected" && blockers(scenario, item).length > 0;
  };
  const attentionCount = available.filter((item) =>
    needsAttention(item.id),
  ).length;
  const approvedCount = available.filter(
    (item) => getCase(item.id).status === "approved",
  ).length;
  const visible = available.filter((entry) => {
    const record = getCase(entry.id);
    const matchesQueue =
      filter === "all" ||
      (filter === "attention"
        ? needsAttention(entry.id)
        : record.status === "approved");
    const matchesSearch = (
      entry.reference +
      " " +
      entry.title +
      " " +
      entry.category +
      " " +
      exampleKind(entry.category)
    )
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return (
      matchesQueue &&
      matchesSearch &&
      (statusFilter === "all" || record.status === statusFilter)
    );
  });
  const scenario = visible.find((item) => item.id === selectedId) ?? visible[0];
  const item = scenario ? getCase(scenario.id) : null;
  const key = scenario ? `${organizationId}:${scenario.id}` : "";
  const draft = drafts[key] === undefined ? null : { key, text: drafts[key] };
  const editing = draft !== null;
  const dirty = editing && draft.text !== item?.output;
  const canEdit =
    role === "operator" && item && ["review", "approved"].includes(item.status);
  const currentBlockers = scenario && item ? blockers(scenario, item) : [];
  const sourceList = scenario
    ? [
        ...scenario.sources,
        ...(item?.resolved && scenario.resolution
          ? [scenario.resolution.source]
          : []),
      ]
    : [];

  function discardDraft() {
    setDrafts((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
  function act(action: CaseAction) {
    if (!scenario || !item) return;
    try {
      const next = transition(scenario, item, action, role, organizationId);
      repository.current.write(next);
      refresh();
      setSelectedId(scenario.id);
      setStatusFilter("all");
      if (
        (filter === "attention" &&
          (moduleId === "medical"
            ? next.status !== "waiting"
            : !blockers(scenario, next).length ||
              next.status === "rejected")) ||
        (filter === "approved" && next.status !== "approved")
      )
        setFilter("all");
      discardDraft();
      setError("");
      const last = next.history.at(-1);
      setMessage(last?.action ?? "Case updated.");
    } catch (issue) {
      setError(
        issue instanceof Error ? issue.message : "Unable to update this case.",
      );
    }
  }
  function selectCase(id: string) {
    setQueueOpen(false);
    setSelectedId(id);
    setMessage("");
    setError("");
    setTab("sources");
    if (window.matchMedia?.("(max-width: 620px)").matches)
      setTimeout(() => {
        caseHeading.current?.focus();
        caseHeading.current?.scrollIntoView?.({ block: "start" });
      }, 0);
  }
  function changeFilter(value: typeof filter) {
    setFilter(value);
    setQuery("");
    setStatusFilter("all");
    selectCase("");
  }
  function closeReset() {
    setResetOpen(false);
    resetTrigger.current?.focus();
  }
  function exportDraft() {
    if (
      !item ||
      !scenario ||
      !["approved", "closed"].includes(item.status) ||
      editing
    )
      return;
    const text = `CORE AI — SYNTHETIC DEMO\n${organization.name} · ${scenario.reference} · revision ${item.revision}\nRecorded example; not a live AI result. Nothing sent externally.\n\n${item.output}\n\nHISTORY\n${item.history.map((event) => `${event.at} · r${event.revision} · ${event.action}`).join("\n")}`;
    const url = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${scenario.reference}-demo-r${item.revision}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Approved synthetic draft downloaded. Nothing sent externally.");
  }
  async function install() {
    if (installPrompt) {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } else setHelpOpen((value) => !value);
  }

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#workspace"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("workspace")?.focus();
        }}
      >
        Skip to workspace
      </a>
      <aside
        ref={sidebar}
        className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
        role={mobileNav && !resetOpen ? "dialog" : undefined}
        aria-modal={(mobileNav && !resetOpen) || undefined}
        inert={resetOpen}
        onKeyDown={(event) => {
          if (!mobileNav || resetOpen) return;
          if (event.key === "Escape") setMobileNav(false);
          if (event.key === "Tab") {
            const controls = Array.from(
              sidebar.current!.querySelectorAll<HTMLElement>("a,button"),
            ).filter((element) => !element.hasAttribute("disabled"));
            const first = controls[0];
            const last = controls.at(-1)!;
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <a
          className="brand"
          href="#/medical"
          onClick={() => setMobileNav(false)}
        >
          <span className="brand-mark">
            <Layers3 size={23} />
          </span>
          <span>
            CORE <span className="brand-light">AI</span>
            <small>WORKFLOW STUDIO</small>
          </span>
        </a>
        <button
          ref={menuClose}
          className="mobile-close icon-button"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        >
          <X size={20} />
        </button>
        <div className="nav-label">INDUSTRY WORKSPACES</div>
        <nav>
          {modules.map((entry) => {
            const Icon = icons[entry.id];
            return (
              <a
                key={entry.id}
                className={`nav-item ${moduleId === entry.id ? "active" : ""}`}
                href={`#/${entry.id}`}
                onClick={() => setMobileNav(false)}
                aria-current={moduleId === entry.id ? "page" : undefined}
              >
                <Icon size={19} />
                <span>
                  {entry.id === "medical"
                    ? "Medical administration"
                    : entry.id === "distribution"
                      ? "Distribution"
                      : "Transport"}
                </span>
                <ChevronRight size={14} />
              </a>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <span className="environment">
            <span />
            LOCAL DEMO
          </span>
          <p>
            Synthetic data only.
            <br />
            Changes last until this page reloads.
          </p>
          <button
            ref={resetTrigger}
            className="reset-button"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw size={15} /> Reset all demo cases
          </button>
        </div>
      </aside>
      {mobileNav && (
        <button
          className="nav-backdrop"
          onClick={() => setMobileNav(false)}
          aria-label="Close navigation overlay"
        />
      )}
      <div className="main-shell" inert={mobileNav || resetOpen}>
        <header className="topbar">
          <div className="breadcrumb">
            <button
              ref={menuTrigger}
              className="icon-button mobile-menu"
              onClick={() => setMobileNav(true)}
              aria-label="Open navigation"
              aria-expanded={mobileNav}
            >
              <Menu size={21} />
            </button>
            <span>Workspaces</span>
            <ChevronRight size={14} />
            <strong>
              {moduleId === "medical"
                ? "Medical administration"
                : moduleId === "distribution"
                  ? "Distribution"
                  : "Transport"}
            </strong>
          </div>
          <div className="topbar-actions">
            <span className="demo-chip">
              <Sparkles size={13} /> Recorded demo
            </span>
            <button
              className="icon-button"
              onClick={install}
              aria-label="Install app or view installation instructions"
              title="Install app"
            >
              <Download size={18} />
            </button>
          </div>
        </header>
        {helpOpen && (
          <div className="install-help">
            <strong>Install CORE AI</strong>
            <span>
              On Android, use the browser’s Install app option. On iPhone, use
              Safari → Share → Add to Home Screen. Installation requires HTTPS
              or localhost; live push will be connected later.
            </span>
            <button
              className="icon-button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close installation instructions"
            >
              <X size={16} />
            </button>
          </div>
        )}
        <main id="workspace" className="workspace" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {moduleId === "medical"
                  ? "FRONT DESK · ADMINISTRATIVE REQUESTS"
                  : "DOCUMENTS · RULES · HUMAN REVIEW"}
              </div>
              <h1 ref={workspaceHeading} tabIndex={-1}>
                {module.name}
              </h1>
              <p>{module.description}</p>
            </div>
            <label className="organization-picker">
              <span>DEMO ORGANIZATION</span>
              <select
                aria-label="Demo organization"
                value={organizationId}
                onChange={(event) => {
                  setOrganizationId(event.target.value);
                  setSelectedId("");
                  setFilter("all");
                  setQuery("");
                  setStatusFilter("all");
                  setMessage("");
                  setError("");
                  setQueueOpen(false);
                  setTab("sources");
                }}
              >
                {organizations
                  .filter((org) => org.module === moduleId)
                  .map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <div className="demo-notice">
            <ShieldCheck size={17} />
            <span>
              <strong>Demo workspace.</strong> Synthetic data and recorded
              outputs. Changes reset on reload. No external actions.
            </span>
          </div>
          <div className="queue-summary" role="group" aria-label="Filter cases">
            <button
              className={filter === "all" ? "selected" : ""}
              onClick={() => changeFilter("all")}
              aria-pressed={filter === "all"}
            >
              <ClipboardList size={18} />
              <span>Demo cases</span>
              <strong>{available.length}</strong>
            </button>
            <button
              className={filter === "attention" ? "selected" : ""}
              onClick={() => changeFilter("attention")}
              aria-pressed={filter === "attention"}
            >
              <CircleAlert size={18} />
              <span>
                {moduleId === "medical"
                  ? "Waiting for reply"
                  : "Flagged examples"}
              </span>
              <strong>{attentionCount}</strong>
            </button>
            <button
              className={filter === "approved" ? "selected" : ""}
              onClick={() => changeFilter("approved")}
              aria-pressed={filter === "approved"}
            >
              <CheckCheck size={18} />
              <span>Approved locally</span>
              <strong>{approvedCount}</strong>
            </button>
          </div>
          <div className="workbench">
            <section className="case-queue" aria-label="Case queue">
              <div className="section-heading">
                <h2>Work queue</h2>
                <span>
                  {visible.length} {visible.length === 1 ? "case" : "cases"}
                </span>
              </div>
              <button
                className="queue-toggle"
                aria-expanded={queueOpen}
                aria-controls="queue-content"
                onClick={() => setQueueOpen(!queueOpen)}
              >
                <span>
                  <ClipboardList size={17} /> Work queue{" "}
                  <strong>{visible.length}</strong>
                </span>
                <span>
                  {queueOpen ? "Close" : "Browse"} <ChevronRight size={16} />
                </span>
              </button>
              <div id="queue-content" className={queueOpen ? "queue-open" : ""}>
                <div className="queue-tools">
                  <label className="queue-search">
                    <Search size={16} aria-hidden="true" />
                    <span className="sr-only">Search cases</span>
                    <input
                      type="search"
                      value={query}
                      placeholder="Search cases…"
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setSelectedId("");
                        setMessage("");
                        setError("");
                      }}
                    />
                  </label>
                  <label className="queue-status">
                    <span>Status</span>
                    <select
                      aria-label="Filter by case status"
                      value={statusFilter}
                      onChange={(event) => {
                        setStatusFilter(
                          event.target.value as CaseStatus | "all",
                        );
                        setSelectedId("");
                        setMessage("");
                        setError("");
                      }}
                    >
                      <option value="all">All statuses</option>
                      {Object.entries(statusNames)
                        .filter(
                          ([value]) =>
                            moduleId === "medical" || value !== "closed",
                        )
                        .map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                    </select>
                  </label>
                </div>
                <div className="case-list">
                  {visible.map((entry) => {
                    const record = getCase(entry.id);
                    return (
                      <button
                        key={entry.id}
                        className={`case-card ${scenario?.id === entry.id ? "case-selected" : ""}`}
                        onClick={() => selectCase(entry.id)}
                        aria-pressed={scenario?.id === entry.id}
                      >
                        <span className="case-reference">
                          {entry.reference}
                          <ChevronRight size={15} />
                        </span>
                        <strong>{entry.title}</strong>
                        <span className="case-category">
                          Example: {exampleKind(entry.category)}
                        </span>
                        <span className={`status status-${record.status}`}>
                          <span />
                          {statusNames[record.status]}
                        </span>
                      </button>
                    );
                  })}
                  {!visible.length && (
                    <div className="queue-empty">
                      <FileCheck2 size={26} />
                      <strong>
                        {query.trim() || statusFilter !== "all"
                          ? "No matching cases"
                          : filter === "approved"
                            ? "No approvals yet"
                            : "All clear"}
                      </strong>
                      <p>
                        {query.trim() || statusFilter !== "all"
                          ? "Try another search or clear the filters."
                          : filter === "approved"
                            ? "Prepare and review a case to see approved work here."
                            : moduleId === "medical"
                              ? "No reception requests are waiting for confirmation."
                              : "No cases currently need clarification."}
                      </p>
                      <button
                        className="button secondary"
                        onClick={() => changeFilter("all")}
                      >
                        View all cases
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
            {scenario && item ? (
              <section
                className="case-detail"
                aria-label="Selected case"
                key={key}
              >
                <div className="detail-heading">
                  <div>
                    <span className="detail-reference">
                      {scenario.reference} <span> / </span> REVISION{" "}
                      {item.revision}
                    </span>
                    <h2 ref={caseHeading} tabIndex={-1}>
                      {scenario.title}
                    </h2>
                  </div>
                  <span className={`status status-${item.status}`}>
                    <span />
                    {statusNames[item.status]}
                  </span>
                </div>
                <nav className="case-navigation" aria-label="Case sections">
                  <button onClick={() => jumpTo("case-request")}>
                    <MessageSquare size={15} /> Request
                  </button>
                  <button onClick={() => jumpTo("case-evidence")}>
                    <FileText size={15} /> Evidence
                  </button>
                  <button onClick={() => jumpTo("case-output")}>
                    <FileCheck2 size={15} /> Output
                  </button>
                </nav>
                <div className="request-block" id="case-request" tabIndex={-1}>
                  <span className="field-label">
                    <MessageSquare size={15} /> INCOMING REQUEST
                  </span>
                  <p>{scenario.request}</p>
                  {moduleId === "medical" && item.status !== "new" && (
                    <div className="reception-next">
                      <strong>
                        {item.status === "closed"
                          ? "Desk record"
                          : "Next at reception"}
                      </strong>
                      <span>
                        {item.status === "closed"
                          ? "Closed with the reviewed response. The decision and source remain available for this session."
                          : item.status === "approved"
                            ? "The response is approved. Download it if needed, then close the desk request."
                            : item.status === "waiting"
                              ? `Awaiting confirmation from ${scenario.clarification?.recipient}. Keep the response on hold until supporting evidence arrives.`
                              : item.status === "rejected"
                                ? "Reopen the request if reception needs to revise the response."
                                : currentBlockers.length
                                  ? `Ask ${scenario.clarification?.recipient} to confirm the missing or conflicting detail before quoting an answer.`
                                  : "Compare the proposed answer with the cited procedure, then approve or revise it."}
                      </span>
                    </div>
                  )}
                  {item.status === "new" && (
                    <div className="prepare-bar">
                      <button
                        className="button primary"
                        disabled={role === "viewer"}
                        onClick={() => act({ type: "prepare" })}
                      >
                        <Sparkles size={16} />
                        {module.verb}
                      </button>
                      <span>
                        {role === "viewer"
                          ? "Read only. Switch the simulated role to Operator below."
                          : "Prepare a recorded example. Then review evidence before approval."}
                      </span>
                    </div>
                  )}
                </div>
                <div className="detail-grid">
                  <div
                    className="evidence-column"
                    id="case-evidence"
                    tabIndex={-1}
                  >
                    <div
                      className="tabs"
                      role="group"
                      aria-label="Case evidence"
                    >
                      <button
                        id="sources-tab"
                        aria-pressed={tab === "sources"}
                        aria-controls="sources-panel"
                        onClick={() => setTab("sources")}
                      >
                        <FileText size={16} />
                        Sources <span>{sourceList.length}</span>
                      </button>
                      <button
                        id="history-tab"
                        aria-pressed={tab === "history"}
                        aria-controls="history-panel"
                        onClick={() => setTab("history")}
                      >
                        <History size={16} />
                        History <span>{item.history.length}</span>
                      </button>
                    </div>
                    <div
                      id="sources-panel"
                      role="region"
                      aria-labelledby="sources-tab"
                      hidden={tab !== "sources"}
                    >
                      <SourceViewer
                        key={key + ":" + sourceList.length}
                        sources={sourceList}
                        initialSourceId={
                          item.resolved && scenario.resolution
                            ? scenario.resolution.source.id
                            : sourceList[0].id
                        }
                      />
                    </div>
                    <div
                      id="history-panel"
                      role="region"
                      aria-labelledby="history-tab"
                      hidden={tab !== "history"}
                    >
                      {item.history.length ? (
                        <ol className="history-list">
                          {item.history.map((event) => (
                            <li key={event.id}>
                              <span className="history-dot" />
                              <div>
                                <strong>{event.action}</strong>
                                <span>
                                  Revision {event.revision} ·{" "}
                                  {new Date(event.at).toLocaleTimeString(
                                    "en-GB",
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      second: "2-digit",
                                    },
                                  )}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ol>
                      ) : (
                        <p className="empty-history">
                          No changes yet. Prepare this case to start its
                          history.
                        </p>
                      )}
                    </div>
                    <div className="checks-block">
                      <h3>Verification checklist</h3>
                      {scenario.checks.map((check) => {
                        const passed = check.passed || item.resolved;
                        return (
                          <div
                            className={`check-row ${passed ? "check-pass" : "check-blocked"}`}
                            key={check.id}
                          >
                            {passed ? (
                              <Check size={17} />
                            ) : (
                              <CircleAlert size={17} />
                            )}
                            <div>
                              <strong>
                                {check.label}
                                {!check.passed && item.resolved
                                  ? " — resolved"
                                  : ""}
                              </strong>
                              <p>
                                {!check.passed && item.resolved
                                  ? `Verified against ${scenario.resolution?.source.title}.`
                                  : check.detail}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="draft-column" id="case-output" tabIndex={-1}>
                    <div className="draft-header">
                      <div>
                        <span className="field-label">PROPOSED OUTPUT</span>
                        <h3>
                          {moduleId === "medical"
                            ? "Response draft"
                            : moduleId === "distribution"
                              ? "Quotation draft"
                              : "Handover draft"}
                        </h3>
                      </div>
                      <span className="recorded-label">Recorded</span>
                    </div>
                    {item.status === "new" ? (
                      <div className="draft-placeholder">
                        <span>
                          <FileCheck2 size={30} />
                        </span>
                        <h3>Start with the evidence</h3>
                        <p>
                          Prepare the recorded example, then review its sources
                          and checks before approving.
                        </p>
                      </div>
                    ) : (
                      <>
                        {editing && canEdit ? (
                          <>
                            <label className="sr-only" htmlFor="draft-output">
                              Proposed output draft
                            </label>
                            <AutoGrowTextarea
                              id="draft-output"
                              value={draft.text}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [key]: event.target.value,
                                }))
                              }
                            />
                          </>
                        ) : (
                          <div
                            className="draft-reading"
                            role="region"
                            aria-label="Proposed output draft"
                          >
                            <p>{editing ? draft.text : item.output}</p>
                          </div>
                        )}
                        {!editing && canEdit && (
                          <button
                            className="button secondary edit-draft"
                            onClick={() =>
                              setDrafts((current) => ({
                                ...current,
                                [key]: item.output,
                              }))
                            }
                          >
                            Edit draft
                          </button>
                        )}
                        <div className="draft-controls">
                          {editing ? (
                            <>
                              <button
                                className="button primary"
                                disabled={
                                  role === "viewer" ||
                                  !dirty ||
                                  !draft.text.trim()
                                }
                                onClick={() =>
                                  act({ type: "edit", output: draft.text })
                                }
                              >
                                Save revision
                              </button>
                              <button
                                className="button ghost"
                                onClick={discardDraft}
                              >
                                Cancel editing
                              </button>
                              <p className="disabled-reason">
                                Unsaved edits stay with this case for this
                                session. Save before approval or export.
                              </p>
                            </>
                          ) : currentBlockers.length > 0 &&
                            item.status !== "rejected" ? (
                            <>
                              <div className="blocker-notice">
                                <CircleAlert size={17} />
                                <span>
                                  Approval blocked. An approved confirmation
                                  source is required.
                                </span>
                              </div>
                              <button
                                className="button secondary"
                                disabled={
                                  role === "viewer" || item.status === "waiting"
                                }
                                onClick={() => act({ type: "request" })}
                              >
                                {item.status === "waiting"
                                  ? "Confirmation requested locally"
                                  : "Draft clarification request"}
                              </button>
                              {item.status === "waiting" &&
                                scenario.clarification && (
                                  <ClarificationComposer
                                    key={key}
                                    recipient={scenario.clarification.recipient}
                                    message={
                                      clarificationDrafts[key] ??
                                      scenario.clarification.message
                                    }
                                    readOnly={role === "viewer"}
                                    onChange={(text) =>
                                      setClarificationDrafts((current) => ({
                                        ...current,
                                        [key]: text,
                                      }))
                                    }
                                  />
                                )}
                              {scenario.resolution && (
                                <button
                                  className="button ghost confirmation"
                                  disabled={role === "viewer"}
                                  onClick={() => act({ type: "resolve" })}
                                >
                                  {scenario.resolution.label}
                                </button>
                              )}
                            </>
                          ) : item.status === "closed" ? (
                            <div className="approved-notice">
                              <CheckCheck size={18} />
                              <strong>Reception request closed</strong>
                            </div>
                          ) : item.status === "approved" ? (
                            <div className="approved-notice">
                              <CheckCheck size={18} />
                              <div>
                                <strong>Approved locally</strong>
                                <span>
                                  Edit the draft to create a revision requiring
                                  fresh approval.
                                </span>
                              </div>
                            </div>
                          ) : item.status === "rejected" ? (
                            <div className="reopen-notice">
                              <p>
                                This draft was rejected. Reopen this case to
                                revise it; other cases and history stay
                                unchanged.
                              </p>
                              <button
                                className="button secondary"
                                disabled={role === "viewer"}
                                onClick={() => act({ type: "reopen" })}
                              >
                                <RotateCcw size={16} />
                                Reopen case
                              </button>
                            </div>
                          ) : (
                            <button
                              className="button primary"
                              disabled={!canApprove(scenario, item, role)}
                              onClick={() => act({ type: "approve" })}
                            >
                              <Check size={17} />
                              Approve draft
                            </button>
                          )}
                          {!editing && item.status === "review" && (
                            <button
                              className="button ghost reject"
                              disabled={role === "viewer"}
                              onClick={() => act({ type: "reject" })}
                            >
                              Reject draft
                            </button>
                          )}
                          {moduleId === "medical" &&
                            item.status === "approved" &&
                            !editing && (
                              <button
                                className="button primary"
                                disabled={role === "viewer"}
                                onClick={() => act({ type: "close" })}
                              >
                                <Check size={16} />
                                Close reception request
                              </button>
                            )}
                          {["approved", "closed"].includes(item.status) &&
                            !editing && (
                              <button
                                className="button secondary"
                                onClick={exportDraft}
                              >
                                <Download size={16} />
                                Download approved draft
                              </button>
                            )}
                        </div>
                      </>
                    )}
                    <div
                      className="action-feedback"
                      role="status"
                      aria-live="polite"
                    >
                      {message}
                    </div>
                    {error && (
                      <div className="error-message" role="alert">
                        {error}
                      </div>
                    )}
                    {role === "viewer" && item.status !== "new" && (
                      <p className="viewer-notice">
                        Read only. Switch “Simulated role” to Operator to edit
                        or approve.
                      </p>
                    )}
                    <div className="output-footnote">
                      <ShieldCheck size={14} />
                      <span>
                        Nothing is sent or written to an external system.
                      </span>
                    </div>
                  </div>
                </div>
                <footer className="case-footer">
                  <label>
                    Simulated role
                    <select
                      aria-label="Simulated role"
                      value={role}
                      onChange={(event) => {
                        setRole(event.target.value as Role);
                        setError("");
                        setMessage("");
                      }}
                    >
                      <option value="operator">Operator · can review</option>
                      <option value="viewer">Viewer · read only</option>
                    </select>
                  </label>
                  <span>Role simulation only · authentication deferred</span>
                </footer>
              </section>
            ) : (
              <section className="detail-empty">
                <FileCheck2 size={38} />
                <h2>
                  {query.trim() || statusFilter !== "all"
                    ? "No matching case selected"
                    : filter === "approved"
                      ? "Your approved work will appear here"
                      : "No cases need attention"}
                </h2>
                <p>
                  {query.trim() || statusFilter !== "all"
                    ? "Clear your search or filters to return to the work queue."
                    : "Select “Demo cases” to explore another workflow."}
                </p>
                <button
                  className="button secondary"
                  onClick={() => changeFilter("all")}
                >
                  Show all demo cases
                </button>
              </section>
            )}
          </div>

          <footer className="page-footer">
            <span>CORE AI · Local workflow studio</span>
            <span>Recorded examples · Human approval required</span>
          </footer>
        </main>
      </div>
      {resetOpen && (
        <div
          className="modal-backdrop"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeReset();
            if (event.key === "Tab") {
              const buttons =
                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "button",
                );
              if (event.shiftKey && document.activeElement === buttons[0]) {
                event.preventDefault();
                buttons[1].focus();
              } else if (
                !event.shiftKey &&
                document.activeElement === buttons[1]
              ) {
                event.preventDefault();
                buttons[0].focus();
              }
            }
          }}
        >
          <section
            className="reset-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            aria-describedby="reset-description"
          >
            <RotateCcw size={24} />
            <h2 id="reset-title">Reset all demo cases?</h2>
            <p id="reset-description">
              This clears edits, approvals and history for every fictional
              organization in this session.
            </p>
            <div>
              <button
                ref={resetCancel}
                className="button secondary"
                onClick={closeReset}
              >
                Keep my work
              </button>
              <button
                className="button primary"
                onClick={() => {
                  repository.current = createLocalRepository();
                  refresh();
                  setDrafts({});
                  setClarificationDrafts({});
                  setFilter("all");
                  setSelectedId("");
                  setQuery("");
                  setStatusFilter("all");
                  setError("");
                  setMessage("All synthetic demo cases have been reset.");
                  closeReset();
                }}
              >
                Reset demo
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
