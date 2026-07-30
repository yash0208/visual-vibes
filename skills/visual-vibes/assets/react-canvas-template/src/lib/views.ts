import type { ArchitectureModel, ModelElement } from "./model";
import { normalizeKind } from "./theme";
import type { GroupSpec } from "./groupLayout";

export type ViewId = "context" | "container" | "dataflow" | "trust";

export interface ViewDef {
  id: ViewId;
  label: string;
  description: string;
  defaultDirection: "LR" | "TB";
  includeElement: (el: ModelElement, model: ArchitectureModel) => boolean;
  // Which boundary box a visible element belongs to (null = ungrouped).
  groupOf: (
    el: ModelElement,
    model: ArchitectureModel
  ) => { key: string; label: string; kind: "system" | "trust" } | null;
  // Optional per-edge emphasis for the view (relationship id -> weight).
  edgeEmphasis?: (
    rel: { id: string; sourceId: string; destId: string },
    model: ArchitectureModel
  ) => "emphasize" | "dim" | "normal";
}

const DATASTORE = new Set(["database", "queue", "cache", "storage"]);

function isDatastore(el: ModelElement): boolean {
  return DATASTORE.has(normalizeKind(el.kind));
}

// Turn a raw key ("internal-platform", "dmz") into a readable label.
export function humanizeKey(key: string): string {
  const acronyms = new Set(["dmz", "api", "db", "vpc", "waf"]);
  return key
    .split(/[-_\s]+/)
    .map((w) => (acronyms.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

export const VIEWS: ViewDef[] = [
  {
    id: "context",
    label: "Context",
    description: "System boundary: people and external systems around the platform.",
    defaultDirection: "LR",
    includeElement: (el) => el.c4Level === "context",
    groupOf: () => null,
  },
  {
    id: "container",
    label: "Container",
    description: "Apps, services, datastores — grouped inside their parent system.",
    defaultDirection: "TB",
    includeElement: (el) =>
      el.c4Level === "container" || el.c4Level === "component" || !el.c4Level,
    groupOf: (el) => {
      const key = el.parentBoundary ?? el.trustZone ?? "system";
      return { key, label: humanizeKey(key), kind: "system" };
    },
  },
  {
    id: "dataflow",
    label: "Data flow",
    description: "Datastores and the flows into and out of them, across trust zones.",
    defaultDirection: "LR",
    includeElement: (el, model) => {
      if (isDatastore(el)) return true;
      // include anything with an edge to/from a datastore
      const stores = new Set(
        (model.elements ?? []).filter(isDatastore).map((e) => e.id)
      );
      return (model.relationships ?? []).some(
        (r) =>
          (r.sourceId === el.id && stores.has(r.destId)) ||
          (r.destId === el.id && stores.has(r.sourceId))
      );
    },
    groupOf: (el) => {
      const key = el.trustZone ?? "untrusted";
      return { key, label: humanizeKey(key), kind: "trust" };
    },
    edgeEmphasis: (rel, model) => {
      const byId = new Map((model.elements ?? []).map((e) => [e.id, e]));
      const s = byId.get(rel.sourceId);
      const d = byId.get(rel.destId);
      const touchesStore = (s && isDatastore(s)) || (d && isDatastore(d));
      return touchesStore ? "emphasize" : "dim";
    },
  },
  {
    id: "trust",
    label: "Trust zones",
    description: "Everything grouped by trust zone — the deployment / security view.",
    defaultDirection: "TB",
    includeElement: () => true,
    groupOf: (el) => {
      const key = el.trustZone ?? "untrusted";
      return { key, label: humanizeKey(key), kind: "trust" };
    },
  },
];

export function getView(id: ViewId): ViewDef {
  return VIEWS.find((v) => v.id === id) ?? VIEWS[1];
}

// Build the group specs for a view given the elements that are actually visible.
export function computeGroups(
  view: ViewDef,
  visible: ModelElement[],
  model: ArchitectureModel
): GroupSpec[] {
  const map = new Map<string, GroupSpec>();
  for (const el of visible) {
    const g = view.groupOf(el, model);
    if (!g) continue;
    if (!map.has(g.key)) {
      map.set(g.key, { key: g.key, label: g.label, kind: g.kind, memberIds: [] });
    }
    map.get(g.key)!.memberIds.push(el.id);
  }
  // Drop singleton "system" fallback groups that would just wrap one lone node
  // in a box for no reason; keep trust zones always (they carry meaning).
  return Array.from(map.values()).filter(
    (g) => g.kind === "trust" || g.memberIds.length > 1
  );
}
