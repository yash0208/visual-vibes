import type { Edge, Node } from "reactflow";
import { LEAF_H, LEAF_W, layout } from "./layout";
import type { ArchNodeData } from "./transform";
import type { GroupNodeData } from "../nodes/GroupNode";

// A group the caller wants drawn as a boundary box around some leaves.
export interface GroupSpec {
  key: string;
  label: string;
  kind: "system" | "trust";
  memberIds: string[];
}

const PAD = 24; // inner padding inside a group box
const HEADER_H = 34; // reserved space at the top of a group box for its label

// Lay out leaves nested inside boundary group boxes. dagre has no native
// compound layout, so we run it twice: once per group (to place members and
// measure the group's inner size), then once on the "outer" graph whose nodes
// are the group boxes plus any ungrouped leaves.
//
// React Flow renders children relative to their parent, so member positions are
// stored relative to the group box (offset by PAD / HEADER_H). Group nodes must
// appear before their children in the returned array.
export function layoutGrouped(
  leafNodes: Node<ArchNodeData>[],
  edges: Edge[],
  groups: GroupSpec[],
  direction: "LR" | "TB" = "LR"
): Node[] {
  const leafById = new Map(leafNodes.map((n) => [n.id, n]));
  const groupOfLeaf = new Map<string, string>(); // leafId -> groupKey
  for (const g of groups) {
    for (const id of g.memberIds) if (leafById.has(id)) groupOfLeaf.set(id, g.key);
  }

  // --- 3a. Inner layout per group -----------------------------------------
  interface Inner {
    spec: GroupSpec;
    innerW: number;
    innerH: number;
    // member id -> local position (top-left) inside the content area
    local: Map<string, { x: number; y: number }>;
  }
  const inners: Inner[] = [];

  for (const g of groups) {
    const members = g.memberIds
      .map((id) => leafById.get(id))
      .filter((n): n is Node<ArchNodeData> => !!n);
    if (!members.length) continue;

    const intraEdges = edges.filter(
      (e) => groupOfLeaf.get(e.source) === g.key && groupOfLeaf.get(e.target) === g.key
    );
    const placed = layout(
      members.map((m) => ({ ...m, width: LEAF_W, height: LEAF_H })),
      intraEdges,
      direction
    );

    // Normalize so the min corner sits at (0,0), then measure the extent.
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of placed) {
      minX = Math.min(minX, p.position.x);
      minY = Math.min(minY, p.position.y);
      maxX = Math.max(maxX, p.position.x + LEAF_W);
      maxY = Math.max(maxY, p.position.y + LEAF_H);
    }
    const local = new Map<string, { x: number; y: number }>();
    for (const p of placed) {
      local.set(p.id, { x: p.position.x - minX, y: p.position.y - minY });
    }
    inners.push({ spec: g, innerW: maxX - minX, innerH: maxY - minY, local });
  }

  const innerByKey = new Map(inners.map((i) => [i.spec.key, i]));

  // --- 3b. Outer layout: group boxes + ungrouped leaves --------------------
  const outerNodes: Node[] = [];
  for (const i of inners) {
    outerNodes.push({
      id: "group:" + i.spec.key,
      position: { x: 0, y: 0 },
      data: {},
      width: i.innerW + PAD * 2,
      height: i.innerH + HEADER_H + PAD,
    } as Node);
  }
  const ungrouped = leafNodes.filter((n) => !groupOfLeaf.has(n.id));
  for (const n of ungrouped) {
    outerNodes.push({ ...n, width: LEAF_W, height: LEAF_H });
  }

  // Remap every edge endpoint that lands inside a group to that group's box.
  const remap = (id: string) => {
    const k = groupOfLeaf.get(id);
    return k && innerByKey.has(k) ? "group:" + k : id;
  };
  const outerEdges: Edge[] = [];
  const seen = new Set<string>();
  for (const e of edges) {
    const s = remap(e.source);
    const t = remap(e.target);
    if (s === t) continue; // collapsed intra-group edge
    const key = s + "->" + t;
    if (seen.has(key)) continue;
    seen.add(key);
    outerEdges.push({ id: "outer:" + key, source: s, target: t } as Edge);
  }

  const placedOuter = layout(outerNodes, outerEdges, direction);
  const outerPos = new Map(placedOuter.map((n) => [n.id, n.position]));

  // --- 3c. Compose final nodes (parents first) -----------------------------
  const groupNodes: Node<GroupNodeData>[] = inners.map((i) => ({
    id: "group:" + i.spec.key,
    type: "group",
    position: outerPos.get("group:" + i.spec.key) ?? { x: 0, y: 0 },
    data: { label: i.spec.label, kind: i.spec.kind, memberCount: i.spec.memberIds.length },
    style: { width: i.innerW + PAD * 2, height: i.innerH + HEADER_H + PAD },
    selectable: false,
    draggable: false,
    zIndex: 0,
  }));

  const childNodes: Node<ArchNodeData>[] = [];
  for (const i of inners) {
    for (const [id, loc] of i.local) {
      const base = leafById.get(id)!;
      childNodes.push({
        ...base,
        position: { x: loc.x + PAD, y: loc.y + HEADER_H },
        parentNode: "group:" + i.spec.key,
        extent: "parent",
        zIndex: 1,
      });
    }
  }

  const ungroupedNodes: Node<ArchNodeData>[] = ungrouped.map((n) => ({
    ...n,
    position: outerPos.get(n.id) ?? { x: 0, y: 0 },
    zIndex: 1,
  }));

  // Parents must precede children in the array for React Flow.
  return [...groupNodes, ...childNodes, ...ungroupedNodes];
}
