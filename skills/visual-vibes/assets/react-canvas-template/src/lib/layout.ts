import dagre from "@dagrejs/dagre";
import { Position, type Edge, type Node } from "reactflow";

export const LEAF_W = 190;
export const LEAF_H = 84;

// Auto-layout nodes with dagre. Returns nodes with computed x/y positions.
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

  dagre.layout(g);

  return nodes.map((n) => {
    const p = g.node(n.id);
    return {
      ...n,
      position: { x: p.x - (n.width ?? LEAF_W) / 2, y: p.y - (n.height ?? LEAF_H) / 2 },
      // React Flow needs source/target handle positions consistent with rankdir
      sourcePosition: direction === "LR" ? Position.Right : Position.Bottom,
      targetPosition: direction === "LR" ? Position.Left : Position.Top,
    } as Node;
  });
}
