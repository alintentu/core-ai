import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AutoGrowTextarea } from "./AutoGrowTextarea";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AutoGrowTextarea width changes", () => {
  it("remeasures unchanged text when the field narrows without looping on height changes", () => {
    let notify: (() => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    render(
      <AutoGrowTextarea
        aria-label="Draft"
        value="Unchanged long draft"
        readOnly
      />,
    );
    const field = screen.getByRole("textbox", { name: "Draft" });
    let width = 400;
    let contentHeight = 160;
    Object.defineProperties(field, {
      clientWidth: { get: () => width },
      scrollHeight: { get: () => contentHeight },
    });
    notify!();
    expect(field.style.height).toBe("160px");
    width = 200;
    contentHeight = 320;
    notify!();
    expect(field.style.height).toBe("320px");
    contentHeight = 999;
    notify!();
    expect(field.style.height).toBe("320px");
    cleanup();
    expect(disconnect).toHaveBeenCalled();
  });
  it("falls back to window resize when ResizeObserver is unavailable", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    render(<AutoGrowTextarea aria-label="Draft" value="Same text" readOnly />);
    const field = screen.getByRole("textbox", { name: "Draft" });
    Object.defineProperties(field, {
      clientWidth: { get: () => 240 },
      scrollHeight: { get: () => 260 },
    });
    window.dispatchEvent(new Event("resize"));
    expect(field.style.height).toBe("260px");
  });
});
