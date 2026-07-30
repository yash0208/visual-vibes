import dagre from "@dagrejs/dagre";
import { Position, type Edge, type Node } from "reactflow";
import type { ModelElement } from "./model";
import { LAYER_ORDER } from "./theme";

export const LEAF_W = 190;
export const LEAF_H = 84;

// Auto-layout nodes with dagre. When nodes carry element data with flowOrder,
// nodes at the same flowOrder share a dagre rank so they align visually.
// When layer is present, a post-pass nudges nodes toward their layer band.
export function layout(
  nodes: Node[],
  edges: Edge[],
  direction: "LR" | "TB" = "LR"
): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 60, ranksep: 90, marginx: 24, marginy: 24 });

  nodes.forEach((n) => g.setNode(n.id, { width: n.width ?? LEAF_W, height: n.height ?? LEAF_H }));
  edges.forEach((e) => g.setEdge(e.source, e.target));

  // flowOrder rank constraints: group nodes with the same flowOrder onto the
  // same dagre rank so the primary journey reads left→right in order.
  const rankGroups = new Map<number, string[]>();
  for (const n of nodes) {
    const el = (n.data as { element?: ModelElement })?.element;
    if (el?.flowOrder != null) {
      const fo = el.flowOrder;
      if (!rankGroups.has(fo)) rankGroups.set(fo, []);
      rankGroups.get(fo)!.push(n.id);
    }
  }
  // Add virtual rank-alignment edges between siblings in the same flowOrder group.
  // dagre doesn't expose rank constraints directly, so we use minLen=0 weight=0
  // virtual edges between nodes in the same group to pull them to the same rank.
  let vId = 0;
  for (const [, ids] of rankGroups) {
    for (let i = 1; i < ids.length; i++) {
      g.setEdge(ids[0], ids[i], { weight: 0, minlen: 0, id: `__vr${vId++}` });
    }
  }

  dagre.layout(g);

  const placed = nodes.map((n) => {
    const p = g.node(n.id);
    return {
      ...n,
      position: { x: p.x - (n.width ?? LEAF_W) / 2, y: p.y - (n.height ?? LEAF_H) / 2 },
      sourcePosition: direction === "LR" ? Position.Right : Position.Bottom,
      targetPosition: direction === "LR" ? Position.Left : Position.Top,
    } as Node;
  });

  // Layer band nudge: in TB mode, shift nodes toward their layer's Y band.
  // This is a soft nudge (50% pull toward band center) so it doesn't break
  // the dagre topology — it just makes layers visually cleaner.
  if (direction === "TB") {
    const layerCount = LAYER_ORDER.length;
    // Compute canvas height from placed nodes
    const maxY = Math.max(...placed.map((n) => n.position.y + (n.height ?? LEAF_H)));
    const bandH = (maxY + 60) / layerCount;

    return placed.map((n) => {
      const el = (n.data as { element?: ModelElement })?.element;
      if (!el?.layer) return n;
      const idx = LAYER_ORDER.indexOf(el.layer);
      if (idx === -1) return n;
      const bandCenterY = idx * bandH + bandH / 2;
      const nudged = n.position.y + (bandCenterY - n.position.y) * 0.5;
      return { ...n, position: { ...n.position, y: nudged } };
    });
  }

  return placed;
}
