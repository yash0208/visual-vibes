import { Handle, Position, type NodeProps } from "reactflow";
import type { ArchNodeData } from "../lib/transform";
import { confidenceStyle, kindColor, palette, roleAccent, type NodeKind } from "../lib/theme";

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
  const { element, kind, criticalPath, role } = data;
  const shape = shapeFor(kind);
  const conf = confidenceStyle(element.confidence);
  const borderColor = shape.border;
  const accentColor = roleAccent[role] ?? palette.accent;

  return (
    <div
      style={{
        position: "relative",
        minWidth: criticalPath ? 165 : 150,
        maxWidth: 220,
        padding: "10px 12px",
        paddingLeft: criticalPath ? 16 : 12,
        paddingTop: shape.cylinder ? 16 : shape.doubleTop ? 13 : 10,
        borderRadius: shape.borderRadius,
        background: shape.bg,
        border: `1.5px ${conf.dashed ? "dashed" : "solid"} ${borderColor}`,
        borderTop: shape.doubleTop ? `4px double ${borderColor}` : undefined,
        boxShadow: selected
          ? `0 0 0 2px ${borderColor}, 0 8px 20px rgba(15,23,42,0.15)`
          : criticalPath
          ? `0 2px 8px rgba(15,23,42,0.12), 0 0 0 1px ${accentColor}22`
          : "0 1px 4px rgba(15,23,42,0.08)",
        color: palette.text,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        transition: "box-shadow 120ms ease",
        overflow: "hidden",
      }}
    >
      {/* Critical-path left accent bar */}
      {criticalPath && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: 3,
            borderRadius: `${shape.borderRadius}px 0 0 ${shape.borderRadius}px`,
            background: accentColor,
          }}
        />
      )}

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

      {/* Design rationale — surfaces WHY this unit exists */}
      {element.designRationale && (
        <div
          style={{
            fontSize: 10,
            color: palette.textMuted,
            marginTop: 4,
            fontStyle: "italic",
            lineHeight: 1.35,
            borderTop: `1px solid ${palette.gridDot}`,
            paddingTop: 4,
          }}
        >
          {element.designRationale}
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
