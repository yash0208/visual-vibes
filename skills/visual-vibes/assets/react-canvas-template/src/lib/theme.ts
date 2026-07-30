// Visual Vibes palette + per-kind visual mapping. Mirrors
// references/visual-language.md (light theme) so the canvas matches
// Mermaid/draw.io output.

import type { ArchLayer } from "./model";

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
  swimLaneBorder: "rgba(148,163,184,0.18)",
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

// Role → accent bar color (left-edge stripe on critical-path nodes)
export const roleAccent: Record<string, string> = {
  entry: palette.accent,         // blue — front door
  gateway: palette.navy,         // navy — routing/auth layer
  processor: palette.accent,     // blue — core logic
  datastore: palette.data,       // teal — persistence
  notifier: palette.async,       // purple — async/events
  scheduler: palette.warning,    // amber — time-driven
  external: palette.border,      // grey — outside the system
};

// Layer → swim-lane background tint (very subtle wash, not a box)
export const layerBand: Record<string, { bg: string; label: string }> = {
  presentation: { bg: "rgba(37,99,235,0.04)", label: "Presentation" },
  logic:        { bg: "rgba(30,58,95,0.04)",  label: "Logic" },
  data:         { bg: "rgba(15,118,110,0.05)", label: "Data" },
  infra:        { bg: "rgba(180,83,9,0.04)",   label: "Infra" },
  external:     { bg: "rgba(148,163,184,0.06)", label: "External" },
};

// Ordered layers top→bottom for TB layout, left→right for LR layout
export const LAYER_ORDER: ArchLayer[] = [
  "presentation",
  "logic",
  "data",
  "infra",
  "external",
];
