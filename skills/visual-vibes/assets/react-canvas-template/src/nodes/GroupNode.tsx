import type { NodeProps } from "reactflow";
import { palette } from "../lib/theme";

export interface GroupNodeData {
  label: string;
  kind: "system" | "trust";
  memberCount?: number;
}

// A boundary box drawn behind its member nodes. "system" = a solid navy-bordered
// system/parent boundary; "trust" = an emphasized dashed amber trust zone.
export default function GroupNode({ data }: NodeProps<GroupNodeData>) {
  const isTrust = data.kind === "trust";
  const borderColor = isTrust ? palette.warning : palette.navy;
  const label = isTrust ? `TRUST ZONE · ${data.label}` : data.label;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: 12,
        border: `${isTrust ? 2 : 1.5}px ${isTrust ? "dashed" : "solid"} ${borderColor}`,
        background: isTrust ? "rgba(180,83,9,0.04)" : palette.surface,
        boxSizing: "border-box",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          margin: 8,
          padding: "3px 8px",
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 0.4,
          textTransform: isTrust ? "uppercase" : "none",
          color: isTrust ? palette.warning : "#FFFFFF",
          background: isTrust ? "rgba(180,83,9,0.10)" : palette.navy,
          border: isTrust ? `1px solid ${palette.warning}` : "none",
        }}
      >
        {label}
        {data.memberCount != null && (
          <span style={{ opacity: 0.75, fontWeight: 500 }}>· {data.memberCount}</span>
        )}
      </div>
    </div>
  );
}
