import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import type { Source } from "../core/workflow";

interface SourceViewerProps {
  sources: Source[];
  initialSourceId: string;
}

export function SourceViewer({ sources, initialSourceId }: SourceViewerProps) {
  const [selectedId, setSelectedId] = useState(initialSourceId);
  const selected =
    sources.find((source) => source.id === selectedId) ?? sources[0];
  if (!selected)
    return <p className="empty-history">No source documents are available.</p>;

  return (
    <div className="source-viewer">
      <label className="source-picker">
        <span>Source document</span>
        <span className="source-choice">
          <span aria-hidden="true">{selected.title}</span>
          <ChevronDown size={16} aria-hidden="true" />
          <select
            aria-label="Source document"
            value={selected.id}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {sources.map((source, index) => (
              <option key={source.id} value={source.id}>
                {index + 1}. {source.title}
              </option>
            ))}
          </select>
        </span>
      </label>
      <article className="source-paper" aria-label="Selected source document">
        <div className="paper-label">
          <FileText size={17} />
          <span>ADMINISTRATIVE SOURCE</span>
        </div>
        <h3>{selected.title}</h3>
        <span className="source-version">VERSION {selected.version}</span>
        <div className="paper-rule" />
        <p>{selected.text}</p>
        <footer>Synthetic text excerpt · Not a live document</footer>
      </article>
      {sources.length > 1 && (
        <p className="source-hint">
          Use the source selector to compare all {sources.length} documents
          before making a decision.
        </p>
      )}
    </div>
  );
}
