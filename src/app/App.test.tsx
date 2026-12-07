import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  cleanup,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";

beforeEach(() => {
  window.location.hash = "#/medical";
});
afterEach(cleanup);

describe("local workbench", () => {
  it("searches the example wording visible on case cards", async () => {
    const user = userEvent.setup();
    render(<App />);
    const search = screen.getByRole("searchbox", { name: "Search cases" });
    await user.type(search, "incomplete");
    expect(screen.getByRole("button", { name: /ADM-002/ })).toBeDefined();
    expect(screen.queryByRole("button", { name: /ADM-001/ })).toBeNull();
    await user.clear(search);
    await user.type(search, "supported");
    expect(screen.getByRole("button", { name: /ADM-001/ })).toBeDefined();
    expect(screen.queryByRole("button", { name: /ADM-002/ })).toBeNull();
  });
  it("offers a real editable clarification message and copies it without sending", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /ADM-003/ }));
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(
      screen.getByRole("button", { name: "Draft clarification request" }),
    );
    const composer = screen.getByRole("region", {
      name: "Clarification request draft",
    });
    expect(composer.textContent).toContain("Clinic administrator (demo role)");
    const question = within(composer).getByRole("textbox", {
      name: "Clarification request message",
    });
    expect((question as HTMLTextAreaElement).value).toContain("Saturday");
    await user.type(question, " Please confirm the effective version.");
    await user.click(
      within(composer).getByRole("button", { name: "Copy request" }),
    );
    expect(await navigator.clipboard.readText()).toContain(
      "To: Clinic administrator",
    );
    expect(await navigator.clipboard.readText()).toContain("effective version");
    expect(composer.textContent).toContain("Nothing has been sent");
    expect(screen.queryByRole("button", { name: "Approve draft" })).toBeNull();
  });
  it("keeps evidence before final approval and reads full output before explicit editing", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    const evidence = screen.getByRole("article", {
      name: "Selected source document",
    });
    const approval = screen.getByRole("button", { name: "Approve draft" });
    expect(
      evidence.compareDocumentPosition(approval) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.queryByRole("textbox", { name: "Proposed output draft" }),
    ).toBeNull();
    expect(
      screen.getByRole("region", { name: "Proposed output draft" }).textContent,
    ).toContain("Source: Reception handbook");
    await user.click(screen.getByRole("button", { name: "Edit draft" }));
    expect(
      screen.getByRole("textbox", { name: "Proposed output draft" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Cancel editing" }));
    expect(screen.getByRole("button", { name: "Approve draft" })).toBeDefined();
  });
  it("reopens one rejected case while preserving other approvals", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(screen.getByRole("button", { name: "Approve draft" }));
    await user.click(screen.getByRole("button", { name: /ADM-002/ }));
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(screen.getByRole("button", { name: "Reject draft" }));
    await user.click(screen.getByRole("button", { name: "Reopen case" }));
    expect(screen.getByText(/REVISION 2/)).toBeDefined();
    expect(screen.queryByRole("button", { name: "Approve draft" })).toBeNull();
    await user.click(screen.getByRole("button", { name: /ADM-001/ }));
    expect(
      screen.getByRole("button", { name: "Download approved draft" }),
    ).toBeDefined();
  });
  it("searches the operational queue and clears search and status filters", async () => {
    const user = userEvent.setup();
    render(<App />);
    const search = screen.getByRole("searchbox", { name: "Search cases" });
    await user.type(search, "ADM-003");
    expect(screen.queryByRole("button", { name: /ADM-001/ })).toBeNull();
    expect(screen.getByRole("button", { name: /ADM-003/ })).toBeDefined();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Filter by case status" }),
      "approved",
    );
    expect(screen.getByText("No matching cases")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "View all cases" }));
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: /ADM-001/ })).toBeDefined();
  });
  it("lets the reviewer compare sources and selects a newly loaded confirmation", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /ADM-003/ }));
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Source document" }),
      "note",
    );
    expect(
      screen.getByRole("heading", { name: "Approved schedule circular" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(
      screen.getByRole("button", {
        name: "Load simulated schedule confirmation",
      }),
    );
    expect(
      (
        screen.getByRole("combobox", {
          name: "Source document",
        }) as HTMLSelectElement
      ).value,
    ).toBe("hours-confirmation");
    expect(
      screen.getByRole("heading", { name: "Approved desk schedule" }),
    ).toBeDefined();
  });
  it("keeps the active case visible when a transition removes it from a filter", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /ADM-002/ }));
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(
      screen.getByRole("button", { name: "Draft clarification request" }),
    );
    await user.click(
      screen.getByRole("button", { name: /Waiting for reply 1/ }),
    );
    await user.click(
      screen.getByRole("button", {
        name: "Load simulated contact confirmation",
      }),
    );
    expect(
      screen.getByRole("region", { name: "Selected case" }).textContent,
    ).toContain("ADM-002");
    await user.click(screen.getByRole("button", { name: "Approve draft" }));
    await user.click(
      screen.getByRole("button", { name: /Approved locally 1/ }),
    );
    await user.click(screen.getByRole("button", { name: "Edit draft" }));
    const output = screen.getByRole("textbox", {
      name: "Proposed output draft",
    });
    await user.type(output, " Reviewed.");
    await user.click(screen.getByRole("button", { name: "Save revision" }));
    expect(
      screen.getByRole("region", { name: "Selected case" }).textContent,
    ).toContain("ADM-002");
    expect(screen.getByRole("button", { name: "Approve draft" })).toBeDefined();
  });
  it("preserves pending edits for the original case and keeps the skip link out of routing", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(screen.getByRole("button", { name: "Edit draft" }));
    await user.type(
      screen.getByRole("textbox", { name: "Proposed output draft" }),
      " PENDING_EDIT",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Demo organization" }),
      "clinic-b",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Demo organization" }),
      "clinic-a",
    );
    expect(
      (
        screen.getByRole("textbox", {
          name: "Proposed output draft",
        }) as HTMLTextAreaElement
      ).value,
    ).toContain("PENDING_EDIT");
    await user.click(screen.getByRole("link", { name: "Distribution" }));
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Order workbench" }),
      ).toBeDefined(),
    );
    await user.click(screen.getByRole("link", { name: "Skip to workspace" }));
    expect(window.location.hash).toBe("#/distribution");
    expect(document.activeElement).toBe(screen.getByRole("main"));
  });
  it("returns keyboard focus when the mobile navigation closes", async () => {
    const user = userEvent.setup();
    render(<App />);
    const trigger = screen.getByRole("button", { name: "Open navigation" });
    await user.click(trigger);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close navigation" }),
    );
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("prepares, approves and requires a fresh revision after editing", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(screen.getByRole("button", { name: "Approve draft" }));
    expect(
      screen.getByRole("button", { name: "Download approved draft" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Edit draft" }));
    const output = screen.getByRole("textbox", {
      name: "Proposed output draft",
    });
    await user.clear(output);
    await user.type(output, "A revised local response.");
    expect(
      screen.queryByRole("button", { name: "Download approved draft" }),
    ).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save revision" }));
    expect(screen.getByRole("button", { name: "Approve draft" })).toBeDefined();
    expect(screen.getByText(/REVISION 2/)).toBeDefined();
  });
  it("does not expose approval for a conflict until a confirmation source is loaded", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /ADM-003/ }));
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    expect(screen.queryByRole("button", { name: "Approve draft" })).toBeNull();
    await user.click(
      screen.getByRole("button", { name: "Draft clarification request" }),
    );
    expect(
      (
        screen.getByRole("button", {
          name: "Confirmation requested locally",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    await user.click(
      screen.getByRole("button", {
        name: "Load simulated schedule confirmation",
      }),
    );
    expect(
      screen.getByRole("heading", { name: "Approved desk schedule" }),
    ).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Approve draft" }));
    expect(
      screen.getByRole("button", { name: "Download approved draft" }),
    ).toBeDefined();
  });
  it("keeps unsaved and approved work out of another organization or case", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(screen.getByRole("button", { name: "Edit draft" }));
    await user.type(
      screen.getByRole("textbox", { name: "Proposed output draft" }),
      " UNSAVED_MARKER",
    );
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Demo organization" }),
      "clinic-b",
    );
    expect(
      screen.queryByRole("textbox", { name: "Proposed output draft" }),
    ).toBeNull();
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    expect(
      screen.getByRole("region", { name: "Proposed output draft" }).textContent,
    ).not.toContain("UNSAVED_MARKER");
    await user.click(screen.getByRole("button", { name: /ADM-002/ }));
    expect(
      screen.queryByRole("textbox", { name: "Proposed output draft" }),
    ).toBeNull();
  });
  it("viewer cannot prepare a case and the empty approved queue remains actionable", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Simulated role" }),
      "viewer",
    );
    expect(
      (
        screen.getByRole("button", {
          name: "Prepare response",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    await user.click(screen.getByRole("button", { name: /Approved locally/ }));
    expect(screen.getByText("No approvals yet")).toBeDefined();
    await user.click(screen.getByRole("button", { name: "View all cases" }));
    expect(screen.getByRole("button", { name: /ADM-001/ })).toBeDefined();
  });
  it("closes a reviewed reception request and retains its approved response", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(screen.getByRole("button", { name: "Approve draft" }));
    await user.click(
      screen.getByRole("button", { name: "Close reception request" }),
    );
    expect(
      screen.getByRole("region", { name: "Selected case" }).textContent,
    ).toContain("Closed locally");
    expect(
      screen.getByRole("button", { name: "Download approved draft" }),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: "Edit draft" })).toBeNull();
  });
  it("moves keyboard focus between review sections without changing modules", async () => {
    const user = userEvent.setup();
    render(<App />);
    const navigation = screen.getByRole("navigation", {
      name: "Case sections",
    });
    for (const section of ["Evidence", "Output", "Request"]) {
      await user.click(
        within(navigation).getByRole("button", { name: section }),
      );
      expect(document.activeElement?.id).toBe("case-" + section.toLowerCase());
    }
  });
  it("reset requires confirmation and clears all organizations", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(
      screen.getByRole("button", { name: "Reset all demo cases" }),
    );
    let dialog = screen.getByRole("dialog");
    expect(document.querySelector(".main-shell")?.hasAttribute("inert")).toBe(
      true,
    );
    expect(document.activeElement).toBe(
      within(dialog).getByRole("button", { name: "Keep my work" }),
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Keep my work" }),
    );
    expect(
      screen.getByRole("region", { name: "Proposed output draft" }),
    ).toBeDefined();
    await user.click(
      screen.getByRole("button", { name: "Reset all demo cases" }),
    );
    dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "Reset demo" }),
    );
    expect(
      screen.getByRole("button", { name: "Prepare response" }),
    ).toBeDefined();
  });
});
