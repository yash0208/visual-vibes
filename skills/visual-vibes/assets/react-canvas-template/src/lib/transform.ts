import type { Edge, Node } from "reactflow";
import { MarkerType } from "reactflow";
import type { ArchitectureModel, ModelElement, ModelRelationship } from "./model";
import { confidenceStyle, kindColor, normalizeKind, palette } from "./theme";

export interface ArchNodeData {
  element: ModelElement;
  kind: ReturnType<typeof normalizeKind>;
}

export interface ArchEdgeData {
  relationship: ModelRelationship;
}

// Map the canonical model to React Flow nodes + edges. Positions are filled in
// later by the dagre layout pass.
export function modelToGraph(model: ArchitectureModel): {
  nodes: Node<ArchNodeData>[];
  edges: Edge<ArchEdgeData>[];
} {
  const elements = model.elements ?? [];
  const rels = model.relationships ?? [];
  const elementIds = new Set(elements.map((e) => e.id));

  const nodes: Node<ArchNodeData>[] = elements.map((el) => {
    const kind = normalizeKind(el.kind);
    return {
      id: el.id,
      type: "arch",
      position: { x: 0, y: 0 },
      data: { element: el, kind },
      // parentBoundary could drive React Flow subflows; kept flat here for
      // reliable dagre layout, boundary shown via node styling/legend instead.
    };
  });

  const edges: Edge<ArchEdgeData>[] = rels
    .filter((r) => elementIds.has(r.sourceId) && elementIds.has(r.destId))
    .map((r) => {
      const conf = confidenceStyle(r.confidence);
      const isAsync = !!r.async;
      const color = isAsync ? palette.async : conf.dashed ? conf.color : palette.border;
      const label = [r.description, r.protocol && `(${r.protocol})`]
        .filter(Boolean)
        .join(" ");
      return {
        id: r.id,
        source: r.sourceId,
        target: r.destId,
        type: "smoothstep",
        animated: isAsync,
        label: label || undefined,
        labelStyle: { fill: palette.text, fontSize: 11 },
        labelBgStyle: { fill: palette.canvas, fillOpacity: 0.9 },
        labelBgPadding: [4, 2] as [number, number],
        style: {
          stroke: color,
          strokeWidth: 1.6,
          strokeDasharray: conf.dashed ? "5 4" : undefined,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color },
        data: { relationship: r },
      };
    });

  return { nodes, edges };
}

// Node border color helper reused by the custom node component.
export { kindColor };
