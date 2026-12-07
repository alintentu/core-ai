import { useEffect, useRef, type TextareaHTMLAttributes } from "react";

export function AutoGrowTextarea(
  props: TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const element = field.current;
    if (!element) return;
    function measure() {
      element!.style.height = "auto";
      const borders = element!.offsetHeight - element!.clientHeight;
      element!.style.height = `${Math.max(element!.scrollHeight + borders, 120)}px`;
    }
    let previousWidth = element.clientWidth;
    function checkWidth() {
      const width = element!.clientWidth;
      if (width === previousWidth) return;
      previousWidth = width;
      measure();
    }
    measure();
    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(checkWidth)
        : null;
    observer?.observe(element);
    // Also supports browsers without ResizeObserver and orientation changes.
    window.addEventListener("resize", checkWidth);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", checkWidth);
    };
  }, [props.value]);
  return (
    <textarea
      {...props}
      className={`autogrow-textarea ${props.className ?? ""}`}
      ref={field}
    />
  );
}
