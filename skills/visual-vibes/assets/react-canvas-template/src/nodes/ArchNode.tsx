import { Handle, Position, type NodeProps } from "reactflow";
import type { ArchNodeData } from "../lib/transform";
import { confidenceStyle, kindColor, palette, type NodeKind } from "../lib/theme";

interface Shape {
  borderRadius: number;
  bg: string;
  border: string;
  tag: string;
  cylinder?: boolean;
  chevron?: boolean;
  doubleTop?: boolean;
  actor?: boolean;
}

// Semantic look per kind — distinguished by SHAPE + label, never color alone,
// so the diagram stays readable in grayscale.
function shapeFor(kind: NodeKind): Shape {
  const c = kindColor(kind);
  switch (kind) {
    case "database":
    case "storage":
      return { borderRadius: 14, bg: palette.dataFill, border: palette.data, tag: "Datastore", cylinder: true };
    case "queue":
      return { borderRadius: 8, bg: palette.asyncFill, border: palette.async, tag: "Queue / Event", chevron: true };
    case "cache":
      return { borderRadius: 10, bg: palette.asyncFill, border: palette.async, tag: "Cache", doubleTop: true };
    case "external":
      return { borderRadius: 8, bg: palette.external, border: palette.border, tag: "External" };
    case "actor":
      return { borderRadius: 10, bg: palette.surface, border: palette.border, tag: "Person", actor: true };
    case "system":
      return { borderRadius: 10, bg: palette.surface, border: palette.navy, tag: "System" };
    case "boundary":
      return { borderRadius: 10, bg: palette.surface, border: palette.navy, tag: "Boundary" };
    case "component":
      return { borderRadius: 6, bg: palette.canvas, border: c, tag: "Component" };
    default:
      return { borderRadius: 12, bg: palette.canvas, border: c, tag: "Service" };
  }
}

export default function ArchNode({ data, selected }: NodeProps<ArchNodeData>) {
  const { element, kind } = data;
  const shape = shapeFor(kind);
  const conf = confidenceStyle(element.confidence);
  const borderColor = shape.border;

  return (
    <div
      style={{
        position: "relative",
        minWidth: 150,
        maxWidth: 220,
        padding: "10px 12px",
        paddingTop: shape.cylinder ? 16 : shape.doubleTop ? 13 : 10,
        borderRadius: shape.borderRadius,
        background: shape.bg,
        border: `1.5px ${conf.dashed ? "dashed" : "solid"} ${borderColor}`,
        borderTop: shape.doubleTop ? `4px double ${borderColor}` : undefined,
        boxShadow: selected
          ? `0 0 0 2px ${borderColor}, 0 8px 20px rgba(15,23,42,0.15)`
          : "0 1px 4px rgba(15,23,42,0.08)",
        color: palette.text,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        transition: "box-shadow 120ms ease",
      }}
    >
      {/* cylinder cap for datastores */}
      {shape.cylinder && (
        <div
          style={{
            position: "absolute",
            top: -1,
            left: -1,
            right: -1,
            height: 10,
            borderRadius: "50% / 100%",
            borderTopLeftRadius: shape.borderRadius,
            borderTopRightRadius: shape.borderRadius,
            background: shape.bg,
            borderBottom: `1px solid ${borderColor}`,
          }}
        />
      )}
      {/* stacked chevrons for queues */}
      {shape.chevron && (
        <div
          style={{
            position: "absolute",
            top: 8,
            right: 6,
            color: borderColor,
            fontSize: 10,
            lineHeight: 1,
            letterSpacing: -1,
          }}
        >
          »»
        </div>
      )}

      <Handle type="target" position={Position.Left} style={{ background: borderColor }} />

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {shape.actor && (
          <span
            aria-hidden
            style={{
              display: "inline-block",
              width: 10,
              height: 14,
              borderRadius: "50% 50% 40% 40%",
              border: `1.5px solid ${borderColor}`,
              borderTop: `4px solid ${borderColor}`,
              flex: "0 0 auto",
            }}
          />
        )}
        <span style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.2 }}>{element.name}</span>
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
          gap: 6,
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
          {shape.tag}
        </span>
        <span
          title={`confidence: ${element.confidence ?? "verified"}`}
          style={{
            fontSize: 9,
            padding: "1px 5px",
            borderRadius: 6,
            background: palette.canvas,
            color: conf.color,
            border: `1px solid ${conf.color}`,
          }}
        >
          {conf.badge}
        </span>
      </div>

      <Handle type="source" position={Position.Right} style={{ background: borderColor }} />
    </div>
  );
}
