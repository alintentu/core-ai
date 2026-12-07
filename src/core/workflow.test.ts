import { describe, expect, it } from "vitest";
import { scenarios } from "../scenarios/catalog";
import {
  blockers,
  canApprove,
  createLocalRepository,
  newCase,
  transition,
  type CaseAction,
} from "./workflow";

const clean = scenarios.find((scenario) => scenario.id === "med-tariff")!;
const conflict = scenarios.find((scenario) => scenario.id === "med-hours")!;
const prepare = (scenario = clean) =>
  transition(
    scenario,
    newCase("clinic-a", scenario.id),
    { type: "prepare" },
    "operator",
    "clinic-a",
  );

describe("human review boundary", () => {
  it("restricts closure to reviewed reception work and preserves the approved revision", () => {
    const run = (item: ReturnType<typeof prepare>, type: CaseAction) =>
      transition(clean, item, type, "operator", "clinic-a");
    const prepared = prepare();
    expect(() => run(prepared, { type: "close" })).toThrow();
    const approved = run(prepared, { type: "approve" });
    expect(() =>
      transition(clean, approved, { type: "close" }, "viewer", "clinic-a"),
    ).toThrow();
    const closed = run(approved, { type: "close" });
    expect(closed.output).toBe(approved.output);
    expect(closed.history.at(-1)?.action).toContain("closed");
    expect(() => run(closed, { type: "edit", output: "changed" })).toThrow();
  });
  it("does not approve an unprepared or empty draft", () => {
    expect(() =>
      transition(
        clean,
        newCase("clinic-a", clean.id),
        { type: "approve" },
        "operator",
        "clinic-a",
      ),
    ).toThrow();
    const empty = transition(
      clean,
      prepare(),
      { type: "edit", output: "  " },
      "operator",
      "clinic-a",
    );
    expect(canApprove(clean, empty, "operator")).toBe(false);
  });
  it("requires a documented synthetic resolution for conflicting sources", () => {
    const prepared = prepare(conflict);
    expect(blockers(conflict, prepared)).toHaveLength(1);
    expect(() =>
      transition(
        conflict,
        prepared,
        { type: "approve" },
        "operator",
        "clinic-a",
      ),
    ).toThrow();
    const requested = transition(
      conflict,
      prepared,
      { type: "request" },
      "operator",
      "clinic-a",
    );
    expect(requested.status).toBe("waiting");
    expect(canApprove(conflict, requested, "operator")).toBe(false);
    const resolved = transition(
      conflict,
      requested,
      { type: "resolve" },
      "operator",
      "clinic-a",
    );
    expect(resolved.resolved).toBe(true);
    expect(resolved.output).toContain("supersedes both");
    expect(canApprove(conflict, resolved, "operator")).toBe(true);
    expect(
      transition(
        conflict,
        resolved,
        { type: "approve" },
        "operator",
        "clinic-a",
      ).status,
    ).toBe("approved");
  });
  it("an edit cannot clear an unresolved blocking check", () => {
    const edited = transition(
      conflict,
      prepare(conflict),
      { type: "edit", output: "An unsupported answer." },
      "operator",
      "clinic-a",
    );
    expect(canApprove(conflict, edited, "operator")).toBe(false);
  });
  it("editing approved output creates a revision and preserves the approval event", () => {
    const approved = transition(
      clean,
      prepare(),
      { type: "approve" },
      "operator",
      "clinic-a",
    );
    const edited = transition(
      clean,
      approved,
      { type: "edit", output: "Revised synthetic draft." },
      "operator",
      "clinic-a",
    );
    expect(edited.status).toBe("review");
    expect(edited.revision).toBe(2);
    expect(
      edited.history.some((event) => event.action.startsWith("Approved")),
    ).toBe(true);
    expect(approved.output).not.toEqual(edited.output);
    expect(approved.history).toHaveLength(2);
  });
  it("rejects every viewer mutation and mismatched organization/scenario", () => {
    const actions: CaseAction[] = [
      "prepare",
      "resolve",
      "request",
      "approve",
      "reject",
      "reopen",
    ].map((type) => ({ type }) as CaseAction);
    actions.push({ type: "edit", output: "changed" });
    for (const action of actions)
      expect(() =>
        transition(clean, prepare(), action, "viewer", "clinic-a"),
      ).toThrow();
    expect(() =>
      transition(clean, prepare(), { type: "approve" }, "operator", "clinic-b"),
    ).toThrow("scope");
    expect(() =>
      transition(
        conflict,
        prepare(),
        { type: "approve" },
        "operator",
        "clinic-a",
      ),
    ).toThrow("scope");
  });
  it("a rejected draft cannot be edited or approved", () => {
    const rejected = transition(
      clean,
      prepare(),
      { type: "reject" },
      "operator",
      "clinic-a",
    );
    expect(() =>
      transition(
        clean,
        rejected,
        { type: "edit", output: "revive" },
        "operator",
        "clinic-a",
      ),
    ).toThrow();
    expect(canApprove(clean, rejected, "operator")).toBe(false);
  });
  it("reopens only the rejected case with a new revision and retained history", () => {
    const repository = createLocalRepository();
    const other = transition(
      clean,
      prepare(),
      { type: "approve" },
      "operator",
      "clinic-a",
    );
    repository.write(other);
    const rejected = transition(
      conflict,
      prepare(conflict),
      { type: "reject" },
      "operator",
      "clinic-a",
    );
    const reopened = transition(
      conflict,
      rejected,
      { type: "reopen" },
      "operator",
      "clinic-a",
    );
    repository.write(reopened);
    expect(reopened.status).toBe("review");
    expect(reopened.revision).toBe(2);
    expect(reopened.history).toHaveLength(rejected.history.length + 1);
    expect(reopened.history.at(-1)?.action).toContain("reopened");
    expect(canApprove(conflict, reopened, "operator")).toBe(false);
    expect(repository.read("clinic-a", clean.id)).toEqual(other);
    expect(() =>
      transition(clean, other, { type: "reopen" }, "operator", "clinic-a"),
    ).toThrow();
  });
});

describe("synthetic repository isolation", () => {
  it("isolates identical scenario IDs by organization and returns independent snapshots", () => {
    const repository = createLocalRepository();
    const first = prepare();
    repository.write(first);
    first.output = "mutated outside repository";
    expect(repository.read("clinic-a", clean.id).output).not.toBe(first.output);
    expect(repository.read("clinic-b", clean.id).status).toBe("new");
    const read = repository.read("clinic-a", clean.id);
    read.history.length = 0;
    expect(repository.read("clinic-a", clean.id).history).toHaveLength(1);
    expect(repository.read("clinic-a", conflict.id).status).toBe("new");
  });
  it.each(scenarios.map((scenario) => [scenario.id, scenario] as const))(
    "completes recorded scenario %s only through valid transitions",
    (_id, scenario) => {
      let item = prepare(scenario);
      if (blockers(scenario, item).length) {
        expect(scenario.resolution).toBeDefined();
        expect(canApprove(scenario, item, "operator")).toBe(false);
        item = transition(
          scenario,
          item,
          { type: "resolve" },
          "operator",
          "clinic-a",
        );
      }
      item = transition(
        scenario,
        item,
        { type: "approve" },
        "operator",
        "clinic-a",
      );
      expect(item.status).toBe("approved");
      expect(item.output.trim().length).toBeGreaterThan(0);
    },
  );
});
