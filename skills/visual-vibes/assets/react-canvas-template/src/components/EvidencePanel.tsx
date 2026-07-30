import type { ArchitectureModel, Evidence, ModelElement, ModelRelationship } from "../lib/model";
import { palette } from "../lib/theme";

interface Props {
  model: ArchitectureModel;
  selected:
    | { type: "element"; data: ModelElement }
    | { type: "relationship"; data: ModelRelationship }
    | null;
  onClose: () => void;
}

function evidenceFor(model: ArchitectureModel, ids?: string[]): Evidence[] {
  if (!ids?.length || !model.evidence) return [];
  const byId = new Map(model.evidence.map((e) => [e.id, e]));
  return ids.map((id) => byId.get(id)).filter(Boolean) as Evidence[];
}

const row = (label: string, value?: React.ReactNode) =>
  value ? (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 10, textTransform: "uppercase", color: palette.textMuted, letterSpacing: 0.5 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: palette.text }}>{value}</div>
    </div>
  ) : null;

export default function EvidencePanel({ model, selected, onClose }: Props) {
  if (!selected) return null;

  const evidence =
    selected.type === "element"
      ? evidenceFor(model, selected.data.evidenceIds)
      : evidenceFor(model, selected.data.evidenceIds);

  return (
    <aside
      style={{
        position: "absolute",
        top: 12,
        right: 12,
        width: 320,
        maxHeight: "calc(100% - 24px)",
        overflowY: "auto",
        background: palette.surface,
        border: `1px solid ${palette.border}`,
        borderRadius: 12,
        padding: 16,
        color: palette.text,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        boxShadow: "0 4px 16px rgba(15,23,42,0.10)",
        zIndex: 10,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>
          {selected.type === "element" ? selected.data.name : "Relationship"}
        </h3>
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            color: palette.textMuted,
            fontSize: 18,
            cursor: "pointer",
            lineHeight: 1,
          }}
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <div style={{ height: 1, background: palette.border, margin: "10px 0" }} />

      {selected.type === "element" ? (
        <>
          {row("Kind", selected.data.kind)}
          {row("Role", selected.data.role)}
          {row("Layer", selected.data.layer)}
          {row("Flow order", selected.data.flowOrder != null ? `step ${selected.data.flowOrder}` : undefined)}
          {row("Critical path", selected.data.criticalPath ? "yes" : undefined)}
          {row("Design rationale", selected.data.designRationale)}
          {row("HLD group", selected.data.hldGroup)}
          {row("Technology", selected.data.technology)}
          {row("Description", selected.data.description)}
          {row("Owner / context", selected.data.owner)}
          {row("Trust zone", selected.data.trustZone)}
          {row("Data classification", selected.data.dataClassification)}
          {row("Lifecycle", selected.data.lifecycle)}
          {row("Confidence", selected.data.confidence ?? "verified")}
          {selected.data.responsibilities?.length
            ? row(
                "Responsibilities",
                <ul style={{ margin: "4px 0", paddingLeft: 18 }}>
                  {selected.data.responsibilities.map((r, i) => (
                    <li key={i} style={{ fontSize: 12 }}>
                      {r}
                    </li>
                  ))}
                </ul>
              )
            : null}
        </>
      ) : (
        <>
          {row("Description", selected.data.description)}
          {row("Protocol", selected.data.protocol)}
          {row("Port", selected.data.port != null ? String(selected.data.port) : undefined)}
          {row("Sync / async", selected.data.async ? "asynchronous" : "synchronous")}
          {row("Payload", selected.data.payload)}
          {row("AuthN", selected.data.authn)}
          {row("AuthZ", selected.data.authz)}
          {row("Encryption", selected.data.encryption)}
          {row("Confidence", selected.data.confidence ?? "verified")}
        </>
      )}

      {evidence.length > 0 && (
        <>
          <div style={{ height: 1, background: palette.border, margin: "10px 0" }} />
          <div style={{ fontSize: 10, textTransform: "uppercase", color: palette.textMuted, letterSpacing: 0.5, marginBottom: 6 }}>
            Evidence
          </div>
          {evidence.map((e) => (
            <div key={e.id} style={{ marginBottom: 8, fontSize: 12 }}>
              <code style={{ color: palette.data, fontSize: 11 }}>
                {e.path}
                {e.lines ? `:${e.lines}` : e.symbol ? `#${e.symbol}` : ""}
              </code>
              {e.claim && <div style={{ color: palette.textMuted, marginTop: 2 }}>{e.claim}</div>}
            </div>
          ))}
        </>
      )}
    </aside>
  );
}
