import dagre from "@dagrejs/dagre";
import type { Edge, Node } from "reactflow";

// Auto-layout nodes with dagre. Returns nodes with computed x/y positions.
export function layout(
  nodes: Node[],
  edges: Edge[],
  direction: "LR" | "TB" = "LR"
): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 60, ranksep: 90, marginx: 24, marginy: 24 });

  const W = 190;
  const H = 76;
  nodes.forEach((n) => g.setNode(n.id, { width: n.width ?? W, height: n.height ?? H }));
  edges.forEach((e) => g.setEdge(e.source, e.target));

  dagre.layout(g);

  return nodes.map((n) => {
    const p = g.node(n.id);
    return {
      ...n,
      position: { x: p.x - (n.width ?? W) / 2, y: p.y - (n.height ?? H) / 2 },
      // React Flow needs source/target handle positions consistent with rankdir
      sourcePosition: direction === "LR" ? "right" : "bottom",
      targetPosition: direction === "LR" ? "left" : "top",
    } as Node;
  });
}
