/** Shared demo contracts. Browser checks are not production authorization. */
export interface EvidenceSource {
  id: string;
  title: string;
  version: string;
  text: string;
}

export interface Finding {
  ruleId: string;
  policyVersion: string;
  severity: "info" | "warning" | "error";
  blocking: boolean;
  fields: string[];
  sourceIds: string[];
  explanation: string;
  nextAction: string;
}

export interface Rule<T> {
  id: string;
  evaluate(input: Readonly<T>): Finding[];
}

export function evaluateRules<T>(
  input: T,
  rules: readonly Rule<T>[],
): Finding[] {
  return rules.flatMap((rule) => {
    const findings = rule.evaluate(structuredClone(input));
    for (const finding of findings) {
      if (
        finding.ruleId !== rule.id ||
        !finding.policyVersion.trim() ||
        !finding.explanation.trim() ||
        !finding.nextAction.trim()
      ) {
        throw new Error(
          "A finding must identify its rule, policy and next action.",
        );
      }
    }
    return structuredClone(findings);
  });
}

export function assertApprovable(
  findings: readonly Finding[],
  draft: string,
  reviewedRevision: number,
  currentRevision: number,
): void {
  if (
    !Number.isInteger(currentRevision) ||
    currentRevision < 1 ||
    reviewedRevision !== currentRevision
  ) {
    throw new Error("Review must match the current revision.");
  }
  if (!draft.trim() || findings.some((finding) => finding.blocking)) {
    throw new Error(
      "A non-empty draft and resolved blocking findings are required.",
    );
  }
}

/** Local synthetic state only; caller scopes do not establish tenant membership. */
export function createLocalStore<T>() {
  const records = new Map<string, T>();
  const key = (scope: string, id: string) => JSON.stringify([scope, id]);
  return {
    read(scope: string, id: string): T | undefined {
      const value = records.get(key(scope, id));
      return value === undefined ? undefined : structuredClone(value);
    },
    write(scope: string, id: string, value: T): void {
      records.set(key(scope, id), structuredClone(value));
    },
  };
}
