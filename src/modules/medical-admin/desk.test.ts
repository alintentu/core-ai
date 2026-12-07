import { describe, expect, it } from "vitest";
import { createDesk, type DeskAction } from "./desk";
import { requests, teams } from "./examples.ro";
const [standard, conflict, late] = requests;
function session() {
  const desk = createDesk();
  const apply = (id: string, a: DeskAction) =>
    desk.apply("clinic-a", id, a, "operator");
  const read = (id: string) => desk.read("clinic-a", id);
  return { desk, apply, read };
}
describe("synthetic front desk", () => {
  it("validates the service, requested time and availability again at approval", () => {
    const { desk, apply, read } = session();
    for (const e of [standard, late]) apply(e.id, { type: "verify" });
    for (const value of ["d1", "c1", "bogus"])
      expect(() => apply(late.id, { type: "slot", value })).toThrow();
    for (const e of [standard, late])
      apply(e.id, { type: "slot", value: "d2" });
    apply(standard.id, { type: "approve" });
    expect(() => apply(late.id, { type: "approve" })).toThrow(/disponibil/);
    expect(read(late.id).stage).toBe("review");
    expect(
      desk.options("clinic-b", late).find((s) => s.id === "d2")?.available,
    ).toBe(true);
    apply(standard.id, { type: "revise" });
    apply(late.id, { type: "approve" });
    apply(late.id, { type: "close" });
    expect(() => apply(standard.id, { type: "approve" })).toThrow();
    expect(() => apply(late.id, { type: "answer", value: "edit" })).toThrow();
    expect(read(late.id).history.at(-1)?.text).toContain("închis");
  });
  it("keeps an unresolved handover assigned, documented and waiting across shifts", () => {
    const { apply, read } = session();
    for (const type of ["verify", "approve", "close", "reply"] as const)
      expect(() => apply(conflict.id, { type })).toThrow();
    apply(conflict.id, { type: "ask" });
    expect(() => apply(conflict.id, { type: "handover" })).toThrow();
    apply(conflict.id, {
      type: "note",
      value: "Verifică răspunsul administratorului.",
    });
    apply(conflict.id, { type: "recipient", value: "invalid" });
    expect(() => apply(conflict.id, { type: "handover" })).toThrow();
    apply(conflict.id, { type: "recipient", value: teams[1] });
    apply(conflict.id, { type: "handover" });
    expect(read(conflict.id)).toMatchObject({
      stage: "handover",
      previousStage: "waiting",
      owner: teams[1],
      resolved: false,
    });
    expect(() => apply(conflict.id, { type: "close" })).toThrow();
    apply(conflict.id, { type: "resume" });
    expect(read(conflict.id).stage).toBe("waiting");
    apply(conflict.id, { type: "reply" });
    apply(conflict.id, { type: "verify" });
    apply(conflict.id, { type: "slot", value: "c1" });
    expect(read(conflict.id).answer).toContain("ghișeu");
    expect(
      read(conflict.id)
        .history.map((h) => h.text)
        .join(" "),
    ).toContain("Verifică răspunsul");
  });
  it("protects the approved slot during handover and isolates edits and viewer access", () => {
    const { desk, apply, read } = session();
    apply(standard.id, { type: "verify" });
    apply(standard.id, { type: "slot", value: "d3" });
    apply(standard.id, { type: "answer", value: " " });
    expect(() => apply(standard.id, { type: "approve" })).toThrow();
    apply(standard.id, { type: "answer", value: "Răspuns revizuit." });
    expect(desk.read("clinic-b", standard.id).answer).toBe("");
    expect(() =>
      desk.apply("clinic-a", standard.id, { type: "approve" }, "viewer"),
    ).toThrow();
    apply(standard.id, { type: "approve" });
    apply(standard.id, { type: "note", value: "Continuă cu textul aprobat." });
    apply(standard.id, { type: "recipient", value: teams[1] });
    apply(standard.id, { type: "handover" });
    expect(
      desk.options("clinic-a", late).find((s) => s.id === "d3")?.available,
    ).toBe(false);
    apply(standard.id, { type: "resume" });
    apply(standard.id, { type: "close" });
    expect(read(standard.id).answer).toBe("Răspuns revizuit.");
  });
});
