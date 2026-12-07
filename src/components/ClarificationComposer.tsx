import { useState } from "react";
import { Copy, MessageSquare } from "lucide-react";
import { AutoGrowTextarea } from "./AutoGrowTextarea";

interface Props {
  recipient: string;
  message: string;
  readOnly: boolean;
  onChange(message: string): void;
}

export function ClarificationComposer({
  recipient,
  message,
  readOnly,
  onChange,
}: Props) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(`To: ${recipient}\n\n${message}`);
      setFeedback("Clarification copied. Nothing has been sent.");
    } catch {
      setFeedback("Clipboard unavailable. Select and copy the message below.");
    }
  }
  return (
    <section
      className="clarification-composer"
      aria-label="Clarification request draft"
    >
      <h4>
        <MessageSquare size={17} />
        Clarification request draft
      </h4>
      <p className="clarification-recipient">
        <span>To</span>
        <strong>{recipient}</strong>
      </p>
      <label htmlFor="clarification-message">Question to confirm</label>
      <AutoGrowTextarea
        id="clarification-message"
        aria-label="Clarification request message"
        value={message}
        readOnly={readOnly}
        onChange={(event) => {
          onChange(event.target.value);
          setFeedback("");
        }}
      />
      <button
        className="button secondary"
        onClick={copy}
        disabled={!message.trim()}
      >
        <Copy size={16} />
        Copy request
      </button>
      <p className="clarification-local-note">
        Local draft only. No email or message has been sent.
      </p>
      <div role="status" aria-live="polite">
        {feedback}
      </div>
    </section>
  );
}
