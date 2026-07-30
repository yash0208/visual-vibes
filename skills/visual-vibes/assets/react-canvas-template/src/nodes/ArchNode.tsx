import { Handle, Position, type NodeProps } from "reactflow";
import type { ArchNodeData } from "../lib/transform";
import { confidenceStyle, kindColor, palette } from "../lib/theme";

const kindGlyph: Record<string, string> = {
  database: "🛢",
  storage: "🗄",
  queue: "✉",
  cache: "⚡",
  external: "🌐",
  actor: "👤",
  system: "▣",
  boundary: "▢",
  component: "◈",
  service: "▸",
};

export default function ArchNode({ data, selected }: NodeProps<ArchNodeData>) {
  const { element, kind } = data;
  const color = kindColor(kind);
  const conf = confidenceStyle(element.confidence);
  const isCylinder = kind === "database" || kind === "storage";

  return (
    <div
      style={{
        minWidth: 150,
        maxWidth: 220,
        padding: "10px 12px",
        borderRadius: isCylinder ? 14 : 10,
        background: palette.surface,
        border: `1.5px ${conf.dashed ? "dashed" : "solid"} ${color}`,
        boxShadow: selected
          ? `0 0 0 2px ${color}, 0 8px 24px rgba(0,0,0,0.5)`
          : "0 2px 10px rgba(0,0,0,0.35)",
        color: palette.text,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        transition: "box-shadow 120ms ease",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: color }} />
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 13 }}>{kindGlyph[kind] ?? "▸"}</span>
        <span style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>
          {element.name}
        </span>
      </div>
      {element.technology && (
        <div style={{ fontSize: 11, color: palette.textMuted, marginTop: 3 }}>
          {element.technology}
        </div>
      )}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 6,
        }}
      >
        <span
          style={{
            fontSize: 9,
            textTransform: "uppercase",
            letterSpacing: 0.5,
            color: palette.textMuted,
          }}
        >
          {kind}
        </span>
        <span
          title={`confidence: ${element.confidence ?? "verified"}`}
          style={{
            fontSize: 9,
            padding: "1px 5px",
            borderRadius: 6,
            background: "rgba(255,255,255,0.06)",
            color: conf.color,
            border: `1px solid ${conf.color}`,
          }}
        >
          {conf.badge}
        </span>
      </div>
      <Handle type="source" position={Position.Right} style={{ background: color }} />
    </div>
  );
}
