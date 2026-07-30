import type { ArchitectureModel } from "../lib/model";
import { palette } from "../lib/theme";

export interface FilterState {
  kinds: Set<string>;
  confidences: Set<string>;
  trustZones: Set<string>;
  state: "all" | "as-is" | "to-be";
  scenarioId: string | null;
}

interface Props {
  model: ArchitectureModel;
  filters: FilterState;
  onChange: (next: FilterState) => void;
  direction: "LR" | "TB";
  onDirectionChange: (d: "LR" | "TB") => void;
}

const chip = (active: boolean, color: string): React.CSSProperties => ({
  fontSize: 11,
  padding: "3px 8px",
  borderRadius: 6,
  cursor: "pointer",
  userSelect: "none",
  border: `1px solid ${active ? color : palette.border}`,
  background: active ? `${color}22` : palette.canvas,
  color: active ? palette.text : palette.textMuted,
  transition: "all 100ms ease",
});

function toggle(set: Set<string>, value: string): Set<string> {
  const next = new Set(set);
  next.has(value) ? next.delete(value) : next.add(value);
  return next;
}

const sectionLabel: React.CSSProperties = {
  fontSize: 10,
  textTransform: "uppercase",
  letterSpacing: 0.5,
  color: palette.textMuted,
  margin: "10px 0 5px",
};

export default function Filters({
  model,
  filters,
  onChange,
  direction,
  onDirectionChange,
}: Props) {
  const kinds = Array.from(new Set((model.elements ?? []).map((e) => e.kind))).sort();
  const confidences = Array.from(
    new Set((model.elements ?? []).map((e) => e.confidence ?? "verified"))
  ).sort();
  const trustZones = Array.from(
    new Set(
      (model.elements ?? [])
        .map((e) => e.trustZone)
        .filter((z): z is string => !!z)
    )
  ).sort();
  const scenarios = model.scenarios ?? [];

  return (
    <aside
      style={{
        position: "absolute",
        top: 12,
        left: 12,
        width: 230,
        maxHeight: "calc(100% - 24px)",
        overflowY: "auto",
        background: palette.surface,
        border: `1px solid ${palette.border}`,
        borderRadius: 12,
        padding: 14,
        color: palette.text,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        boxShadow: "0 4px 16px rgba(15,23,42,0.10)",
        zIndex: 9,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>Filters</div>
      <div style={{ fontSize: 11, color: palette.textMuted }}>
        {model.metadata?.repo ?? "architecture"}
      </div>

      <div style={sectionLabel}>Layout</div>
      <div style={{ display: "flex", gap: 6 }}>
        <span
          style={chip(direction === "LR", palette.accent)}
          onClick={() => onDirectionChange("LR")}
        >
          Horizontal
        </span>
        <span
          style={chip(direction === "TB", palette.accent)}
          onClick={() => onDirectionChange("TB")}
        >
          Vertical
        </span>
      </div>

      <div style={sectionLabel}>State</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {(["all", "as-is", "to-be"] as const).map((s) => (
          <span
            key={s}
            style={chip(filters.state === s, palette.proposed)}
            onClick={() => onChange({ ...filters, state: s })}
          >
            {s}
          </span>
        ))}
      </div>

      <div style={sectionLabel}>Kind</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {kinds.map((k) => (
          <span
            key={k}
            style={chip(filters.kinds.has(k), palette.accent)}
            onClick={() => onChange({ ...filters, kinds: toggle(filters.kinds, k) })}
          >
            {k}
          </span>
        ))}
      </div>

      <div style={sectionLabel}>Confidence</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {confidences.map((c) => (
          <span
            key={c}
            style={chip(filters.confidences.has(c), palette.warning)}
            onClick={() =>
              onChange({ ...filters, confidences: toggle(filters.confidences, c) })
            }
          >
            {c}
          </span>
        ))}
      </div>

      {trustZones.length > 0 && (
        <>
          <div style={sectionLabel}>Trust zone</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {trustZones.map((z) => (
              <span
                key={z}
                style={chip(filters.trustZones.has(z), palette.data)}
                onClick={() =>
                  onChange({ ...filters, trustZones: toggle(filters.trustZones, z) })
                }
              >
                {z}
              </span>
            ))}
          </div>
        </>
      )}

      {scenarios.length > 0 && (
        <>
          <div style={sectionLabel}>Flow highlight</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span
              style={chip(filters.scenarioId === null, palette.async)}
              onClick={() => onChange({ ...filters, scenarioId: null })}
            >
              none
            </span>
            {scenarios.map((s) => (
              <span
                key={s.id}
                style={chip(filters.scenarioId === s.id, palette.async)}
                onClick={() => onChange({ ...filters, scenarioId: s.id })}
              >
                {s.name}
              </span>
            ))}
          </div>
        </>
      )}

      {(filters.kinds.size ||
        filters.confidences.size ||
        filters.trustZones.size ||
        filters.state !== "all" ||
        filters.scenarioId) && (
        <div
          style={{ ...chip(false, palette.risk), marginTop: 12, textAlign: "center" }}
          onClick={() =>
            onChange({
              kinds: new Set(),
              confidences: new Set(),
              trustZones: new Set(),
              state: "all",
              scenarioId: null,
            })
          }
        >
          Reset all
        </div>
      )}
    </aside>
  );
}
