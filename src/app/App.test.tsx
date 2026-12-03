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
  it("keeps the active case visible when a transition removes it from a filter", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: /Need clarification/ }),
    );
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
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
    await user.click(
      screen.getByRole("link", { name: "Distribution" }),
    );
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
      (
        screen.getByRole("textbox", {
          name: "Proposed output draft",
        }) as HTMLTextAreaElement
      ).value,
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
  it("reset requires confirmation and clears all organizations", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Prepare response" }));
    await user.click(
      screen.getByRole("button", { name: "Reset all demo cases" }),
    );
    let dialog = screen.getByRole("dialog");
    expect(document.activeElement).toBe(
      within(dialog).getByRole("button", { name: "Keep my work" }),
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Keep my work" }),
    );
    expect(
      screen.getByRole("textbox", { name: "Proposed output draft" }),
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
