export type ModuleId = "medical" | "distribution" | "transport";
export type Role = "operator" | "viewer";
export type CaseStatus =
  "new" | "review" | "waiting" | "approved" | "rejected" | "closed";
export interface Source {
  id: string;
  title: string;
  version: string;
  text: string;
}
export interface Check {
  id: string;
  label: string;
  detail: string;
  blocking: boolean;
  passed: boolean;
}
export interface Scenario {
  id: string;
  module: ModuleId;
  reference: string;
  title: string;
  category: string;
  request: string;
  sources: Source[];
  checks: Check[];
  output: string;
  clarification?: { recipient: string; message: string };
  resolution?: { label: string; output: string; source: Source };
}
export interface Organization {
  id: string;
  name: string;
  module: ModuleId;
}
export interface AuditEvent {
  id: string;
  at: string;
  action: string;
  revision: number;
}
export interface WorkflowCase {
  organizationId: string;
  scenarioId: string;
  status: CaseStatus;
  output: string;
  revision: number;
  resolved: boolean;
  history: AuditEvent[];
}
export type CaseAction =
  | {
      type:
        | "prepare"
        | "resolve"
        | "request"
        | "approve"
        | "reject"
        | "reopen"
        | "close";
    }
  | { type: "edit"; output: string };

export function newCase(
  organizationId: string,
  scenarioId: string,
): WorkflowCase {
  return {
    organizationId,
    scenarioId,
    status: "new",
    output: "",
    revision: 1,
    resolved: false,
    history: [],
  };
}
export function blockers(scenario: Scenario, item: WorkflowCase): Check[] {
  return item.resolved
    ? []
    : scenario.checks.filter((check) => check.blocking && !check.passed);
}
export function canApprove(
  scenario: Scenario,
  item: WorkflowCase,
  role: Role,
): boolean {
  return (
    role === "operator" &&
    item.status === "review" &&
    item.output.trim().length > 0 &&
    blockers(scenario, item).length === 0
  );
}
export function transition(
  scenario: Scenario,
  item: WorkflowCase,
  action: CaseAction,
  role: Role,
  organizationId: string,
): WorkflowCase {
  if (role !== "operator")
    throw new Error("Switch to the simulated operator role to change a case.");
  if (item.organizationId !== organizationId || item.scenarioId !== scenario.id)
    throw new Error("Case scope mismatch.");
  const next = { ...item, history: [...item.history] };
  let description = "";
  switch (action.type) {
    case "prepare":
      if (item.status !== "new")
        throw new Error("This case has already been prepared.");
      next.output = scenario.output;
      next.status = "review";
      description = "Prepared from recorded example";
      break;
    case "resolve":
      if (
        !scenario.resolution ||
        item.resolved ||
        !["review", "waiting"].includes(item.status)
      )
        throw new Error("No recorded confirmation is available.");
      next.resolved = true;
      next.output = scenario.resolution.output;
      next.status = "review";
      next.revision += 1;
      description = `Loaded synthetic source: ${scenario.resolution.source.title}`;
      break;
    case "request":
      if (item.status !== "review" || !blockers(scenario, item).length)
        throw new Error("No clarification is needed.");
      next.status = "waiting";
      description = "Clarification request drafted locally; nothing sent";
      break;
    case "edit":
      if (
        item.status === "closed" ||
        item.status === "new" ||
        item.status === "rejected" ||
        item.status === "waiting"
      )
        throw new Error("This case is not editable in its current state.");
      if (item.output === action.output) return item;
      if (item.status === "approved") next.revision += 1;
      next.output = action.output;
      next.status = "review";
      description = "Draft edited; approval required";
      break;
    case "approve":
      if (!canApprove(scenario, item, role))
        throw new Error(
          "Resolve blocking checks and review a non-empty draft before approval.",
        );
      next.status = "approved";
      description = "Approved by simulated operator; nothing sent";
      break;
    case "close":
      if (scenario.module !== "medical" || item.status !== "approved")
        throw new Error(
          "Review and approve the reception response before closing.",
        );
      next.status = "closed";
      description =
        "Reception request closed locally with the approved response";
      break;
    case "reject":
      if (item.status !== "review")
        throw new Error("Only a case under review can be rejected.");
      next.status = "rejected";
      description = "Draft rejected by simulated operator";
      break;
    case "reopen":
      if (item.status !== "rejected")
        throw new Error("Only a rejected case can be reopened.");
      next.status = "review";
      next.revision += 1;
      description = "Case reopened for review; previous decisions retained";
      break;
  }
  next.history.push({
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    action: description,
    revision: next.revision,
  });
  return next;
}

export interface CaseRepository {
  read(organizationId: string, scenarioId: string): WorkflowCase;
  write(item: WorkflowCase): void;
}
// In-memory demo adapter. No customer data or pseudo-authentication is persisted.
export function createLocalRepository(): CaseRepository {
  const cases = new Map<string, WorkflowCase>();
  const key = (organizationId: string, scenarioId: string) =>
    JSON.stringify([organizationId, scenarioId]);
  return {
    read: (organizationId, scenarioId) =>
      structuredClone(
        cases.get(key(organizationId, scenarioId)) ??
          newCase(organizationId, scenarioId),
      ),
    write: (item) => {
      cases.set(
        key(item.organizationId, item.scenarioId),
        structuredClone(item),
      );
    },
  };
}
