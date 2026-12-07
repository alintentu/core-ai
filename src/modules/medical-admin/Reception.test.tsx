import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../../app/App";
beforeEach(() => {
  window.history.replaceState(null, "", "#/medical");
});
afterEach(cleanup);
describe("Romanian reception workspace", () => {
  it("reviews, edits, approves and closes a tariff and availability enquiry", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.lang).toBe("ro");
    expect(screen.getByText("180 lei")).toBeDefined();
    const feeFact = screen.getByText("180 lei").parentElement!;
    expect(within(feeFact).getByRole("list").textContent).toContain(
      "Tarifar aprobat · v3.0",
    );
    await user.click(screen.getByText("Consultă sursele administrative"));
    expect(
      screen.getByText("Tarifar aprobat · v3.0", {
        selector: "article strong",
      }),
    ).toBeDefined();
    await user.click(
      screen.getByRole("button", { name: "Confirm tariful și documentele" }),
    );
    await user.click(screen.getByRole("button", { name: "16:15" }));
    const answer = screen.getByRole("textbox", {
      name: "Răspuns editabil",
    }) as HTMLTextAreaElement;
    expect(answer.value).toMatch(/180 lei.*act de identitate.*16:15/);
    await user.type(answer, " Mulțumim.");
    await user.click(
      screen.getByRole("button", { name: "Aprobă răspunsul și intervalul" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Închide solicitarea" }),
    );
    expect(
      screen.queryByRole("textbox", { name: "Răspuns editabil" }),
    ).toBeNull();
    await user.click(
      screen.getByRole("button", { name: "Copiază răspunsul aprobat" }),
    );
    expect(await navigator.clipboard.readText()).toContain("Mulțumim.");
  });
  it("clears copy feedback when a new answer revision is approved", async () => {
    const user = userEvent.setup();
    render(<App />);
    const click = (name: string) =>
      user.click(screen.getByRole("button", { name }));
    await click("Confirm tariful și documentele");
    await click("16:15");
    await click("Aprobă răspunsul și intervalul");
    await click("Copiază răspunsul aprobat");
    expect(screen.getByRole("status").textContent).toContain("Răspuns copiat");
    await click("Revizuiește");
    await user.type(
      screen.getByRole("textbox", { name: "Răspuns editabil" }),
      " Revizuit.",
    );
    await click("Aprobă răspunsul și intervalul");
    expect(screen.getByRole("status").textContent).toBe("");
    await click("Copiază răspunsul aprobat");
    expect(await navigator.clipboard.readText()).toContain("Revizuit.");
  });
  it("discards pending replacement when the operator switches to observer", async () => {
    const user = userEvent.setup();
    render(<App />);
    const click = (name: string) =>
      user.click(screen.getByRole("button", { name }));
    await click("Confirm tariful și documentele");
    await click("16:15");
    await user.type(
      screen.getByRole("textbox", { name: "Răspuns editabil" }),
      " Păstrat.",
    );
    await click("16:45");
    expect(
      screen.getByRole("button", { name: "Schimbă intervalul" }),
    ).toBeDefined();
    for (const role of ["viewer", "operator"]) {
      await user.selectOptions(screen.getByLabelText("Rol simulat"), role);
      expect(
        screen.queryByRole("button", { name: "Schimbă intervalul" }),
      ).toBeNull();
      expect(
        screen
          .getByRole("button", { name: "16:15" })
          .getAttribute("aria-pressed"),
      ).toBe("true");
    }
    expect(
      (
        screen.getByRole("textbox", {
          name: "Răspuns editabil",
        }) as HTMLTextAreaElement
      ).value,
    ).toContain("Păstrat.");
  });
  it("preserves drafts across clinics and prevents an observer from acting", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /REC-022/ }));
    const q = screen.getByRole("textbox", {
      name: /Întrebare pentru administrator/,
    });
    await user.type(q, " Test.");
    await user.selectOptions(
      screen.getByLabelText("Clinică simulată"),
      "clinic-b",
    );
    await user.click(screen.getByRole("button", { name: /REC-022/ }));
    expect(
      (
        screen.getByRole("textbox", {
          name: /Întrebare pentru administrator/,
        }) as HTMLTextAreaElement
      ).value,
    ).not.toContain("Test.");
    await user.selectOptions(
      screen.getByLabelText("Clinică simulată"),
      "clinic-a",
    );
    await user.click(screen.getByRole("button", { name: /REC-022/ }));
    expect(
      (
        screen.getByRole("textbox", {
          name: /Întrebare pentru administrator/,
        }) as HTMLTextAreaElement
      ).value,
    ).toContain("Test.");
    await user.selectOptions(screen.getByLabelText("Rol simulat"), "viewer");
    expect(
      (
        screen.getByRole("button", {
          name: "Înregistrează clarificarea local",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });
  it("keeps the active case accessible after loading the reply from the waiting queue", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /REC-022/ }));
    await user.click(
      screen.getByRole("button", { name: "Înregistrează clarificarea local" }),
    );
    const filters = screen.getByRole("group", {
      name: "Filtrează solicitările",
    });
    await user.click(
      within(filters).getByRole("button", { name: /În așteptare/ }),
    );
    await user.click(
      screen.getByRole("button", { name: "Încarcă răspunsul simulat" }),
    );
    expect(screen.getByText("Administrator · răspuns simulat")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Confirm tariful și documentele" }),
    ).toBeDefined();
  });
});
