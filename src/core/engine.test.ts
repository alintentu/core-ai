import { describe, expect, it } from "vitest";
import {
  assertApprovable,
  createLocalStore,
  evaluateRules,
  type Finding,
} from "./engine.js";

const missing: Finding = {
  ruleId: "required-reference",
  policyVersion: "synthetic-v1",
  severity: "error",
  blocking: true,
  fields: ["reference"],
  sourceIds: [],
  explanation: "Required reference is absent.",
  nextAction: "Request the missing reference.",
};

describe("shared evaluation and review contracts", () => {
  it("re-evaluates corrected facts without a global resolution flag", () => {
    const rules = [
      {
        id: missing.ruleId,
        evaluate: (input: { reference?: string }) =>
          input.reference ? [] : [missing],
      },
    ];
    expect(evaluateRules({}, rules)).toEqual([missing]);
    expect(evaluateRules({ reference: "synthetic-reference" }, rules)).toEqual(
      [],
    );
  });
  it("rejects inconsistent findings and isolates rule mutations", () => {
    expect(() =>
      evaluateRules({}, [{ id: "other", evaluate: () => [missing] }]),
    ).toThrow();
    const input = { state: { count: 1 } };
    evaluateRules(input, [
      {
        id: "isolated",
        evaluate: (value) => {
          value.state.count = 2;
          return [];
        },
      },
    ]);
    expect(input.state.count).toBe(1);
  });
  it("blocks missing evidence, empty output and stale review", () => {
    expect(() => assertApprovable([missing], "Draft", 1, 1)).toThrow();
    expect(() => assertApprovable([], " ", 1, 1)).toThrow();
    expect(() => assertApprovable([], "Draft", 1, 2)).toThrow();
    expect(() => assertApprovable([], "Draft", 2, 2)).not.toThrow();
  });
  it("keeps local scopes and returned values independent", () => {
    const store = createLocalStore<{ values: string[] }>();
    const record = { values: ["original"] };
    store.write("organization-a", "case-a", record);
    record.values.push("external mutation");
    store.read("organization-a", "case-a")!.values.push("read mutation");
    expect(store.read("organization-a", "case-a")!.values).toEqual([
      "original",
    ]);
    expect(store.read("organization-b", "case-a")).toBeUndefined();
    expect(store.read("organization-a", "case-b")).toBeUndefined();
  });
});
