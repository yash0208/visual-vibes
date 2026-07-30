// Visual Vibes palette + per-kind visual mapping. Mirrors
// references/visual-language.md (light theme) so the canvas matches
// Mermaid/draw.io output.

export const palette = {
  navy: "#1E3A5F",
  accent: "#2563EB",
  canvas: "#FFFFFF",
  surface: "#F8FAFC",
  external: "#F3F4F6",
  border: "#94A3B8",
  text: "#111827",
  textMuted: "#475569",
  data: "#0F766E",
  async: "#6D28D9",
  warning: "#B45309",
  risk: "#B91C1C",
  proposed: "#2563EB",
  // Fills for semantic node backgrounds on the white canvas.
  dataFill: "#E6FFFA",
  asyncFill: "#F5F3FF",
  proposedFill: "#EFF6FF",
  riskFill: "#FEF2F2",
  gridDot: "#E2E8F0",
};

export type NodeKind =
  | "system"
  | "container"
  | "component"
  | "service"
  | "database"
  | "queue"
  | "cache"
  | "storage"
  | "external"
  | "actor"
  | "boundary";

export function normalizeKind(kind: string): NodeKind {
  const k = (kind || "").toLowerCase();
  if (/(database|db|datastore|sql|postgres|mysql|mongo)/.test(k)) return "database";
  if (/(queue|topic|bus|event|kafka|sqs|pubsub|stream)/.test(k)) return "queue";
  if (/(cache|redis|memcache)/.test(k)) return "cache";
  if (/(bucket|blob|object|storage|s3)/.test(k)) return "storage";
  if (/(external|third|vendor|saas)/.test(k)) return "external";
  if (/(actor|user|person|customer)/.test(k)) return "actor";
  if (/(boundary|zone|system|context)/.test(k)) return k.includes("system") ? "system" : "boundary";
  if (/(component|module|package)/.test(k)) return "component";
  return "service";
}

// Accent color used for a node's border/glow by kind.
export function kindColor(kind: NodeKind): string {
  switch (kind) {
    case "database":
    case "storage":
      return palette.data;
    case "queue":
      return palette.async;
    case "cache":
      return palette.async;
    case "external":
    case "actor":
      return palette.border;
    case "system":
    case "boundary":
      return palette.navy;
    default:
      return palette.accent;
  }
}

export function confidenceStyle(confidence?: string): {
  dashed: boolean;
  badge: string;
  color: string;
} {
  switch (confidence) {
    case "inferred":
      return { dashed: true, badge: "inferred", color: palette.warning };
    case "proposed":
      return { dashed: true, badge: "proposed", color: palette.proposed };
    case "unknown":
      return { dashed: true, badge: "?", color: palette.risk };
    case "corroborated":
      return { dashed: false, badge: "✓✓", color: palette.data };
    case "verified":
    default:
      return { dashed: false, badge: "✓", color: palette.data };
  }
}
