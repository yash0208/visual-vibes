import { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from "reactflow";
import "reactflow/dist/style.css";

import ArchNode from "./nodes/ArchNode";
import EvidencePanel from "./components/EvidencePanel";
import Filters, { type FilterState } from "./components/Filters";
import { layout } from "./lib/layout";
import type { ArchitectureModel, ModelElement, ModelRelationship } from "./lib/model";
import { palette } from "./lib/theme";
import { modelToGraph, type ArchEdgeData, type ArchNodeData } from "./lib/transform";

const nodeTypes = { arch: ArchNode };

type Selected =
  | { type: "element"; data: ModelElement }
  | { type: "relationship"; data: ModelRelationship }
  | null;

const emptyFilters: FilterState = {
  kinds: new Set(),
  confidences: new Set(),
  trustZones: new Set(),
  state: "all",
  scenarioId: null,
};

// Element lifecycle → as-is/to-be bucket.
function stateOf(el: ModelElement): "as-is" | "to-be" {
  return el.lifecycle === "proposed" || el.lifecycle === "planned" ? "to-be" : "as-is";
}

function relIdsForScenario(model: ArchitectureModel, scenarioId: string | null): Set<string> {
  if (!scenarioId) return new Set();
  const sc = (model.scenarios ?? []).find((s) => s.id === scenarioId);
  if (!sc) return new Set();
  const ids = new Set<string>();
  for (const step of sc.interactions ?? []) {
    if (step.relationshipId) ids.add(step.relationshipId);
    else if (step.sourceId && step.destId) {
      const match = (model.relationships ?? []).find(
        (r) => r.sourceId === step.sourceId && r.destId === step.destId
      );
      if (match) ids.add(match.id);
    }
  }
  return ids;
}

function Canvas({ model }: { model: ArchitectureModel }) {
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [direction, setDirection] = useState<"LR" | "TB">("LR");
  const [selected, setSelected] = useState<Selected>(null);

  const base = useMemo(() => modelToGraph(model), [model]);
  const [nodes, setNodes, onNodesChange] = useNodesState<ArchNodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<ArchEdgeData>([]);

  const scenarioRels = useMemo(
    () => relIdsForScenario(model, filters.scenarioId),
    [model, filters.scenarioId]
  );

  // Element passes the active filters?
  const passesFilter = useCallback(
    (el: ModelElement): boolean => {
      if (filters.kinds.size && !filters.kinds.has(el.kind)) return false;
      if (filters.confidences.size && !filters.confidences.has(el.confidence ?? "verified"))
        return false;
      if (filters.trustZones.size && !(el.trustZone && filters.trustZones.has(el.trustZone)))
        return false;
      if (filters.state !== "all" && stateOf(el) !== filters.state) return false;
      return true;
    },
    [filters]
  );

  useEffect(() => {
    const visibleIds = new Set(
      (model.elements ?? []).filter(passesFilter).map((e) => e.id)
    );

    const fNodes: Node<ArchNodeData>[] = base.nodes
      .filter((n) => visibleIds.has(n.id))
      .map((n) => ({ ...n }));

    const highlightActive = scenarioRels.size > 0;
    const fEdges: Edge<ArchEdgeData>[] = base.edges
      .filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target))
      .map((e) => {
        const inScenario = scenarioRels.has(e.id);
        const dimmed = highlightActive && !inScenario;
        return {
          ...e,
          animated: inScenario ? true : e.animated,
          style: {
            ...e.style,
            opacity: dimmed ? 0.15 : 1,
            strokeWidth: inScenario ? 2.6 : (e.style?.strokeWidth as number) ?? 1.6,
            stroke: inScenario ? palette.async : e.style?.stroke,
          },
        };
      });

    // Dim nodes not touched by the highlighted scenario.
    let laidOut = layout(fNodes, fEdges, direction);
    if (highlightActive) {
      const touched = new Set<string>();
      fEdges.forEach((e) => {
        if (scenarioRels.has(e.id)) {
          touched.add(e.source);
          touched.add(e.target);
        }
      });
      laidOut = laidOut.map((n) => ({
        ...n,
        style: { ...n.style, opacity: touched.has(n.id) ? 1 : 0.25 },
      }));
    }

    setNodes(laidOut);
    setEdges(fEdges);
  }, [base, passesFilter, direction, scenarioRels, model, setNodes, setEdges]);

  const onNodeClick = useCallback(
    (_: unknown, node: Node<ArchNodeData>) => {
      setSelected({ type: "element", data: node.data.element });
    },
    []
  );

  const onEdgeClick = useCallback(
    (_: unknown, edge: Edge<ArchEdgeData>) => {
      if (edge.data?.relationship)
        setSelected({ type: "relationship", data: edge.data.relationship });
    },
    []
  );

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={() => setSelected(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color={palette.navy} />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={() => palette.accent}
          maskColor="rgba(11,18,32,0.7)"
          style={{ background: palette.surface, border: `1px solid ${palette.navy}` }}
        />
      </ReactFlow>

      <Filters
        model={model}
        filters={filters}
        onChange={setFilters}
        direction={direction}
        onDirectionChange={setDirection}
      />
      <EvidencePanel model={model} selected={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export default function App() {
  const [model, setModel] = useState<ArchitectureModel | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}model.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`model.json: ${r.status}`);
        return r.json();
      })
      .then((m: ArchitectureModel) => setModel(m))
      .catch((e) => setError(String(e)));
  }, []);

  if (error)
    return (
      <div style={{ padding: 32, color: palette.risk, fontFamily: "monospace" }}>
        Failed to load model.json — {error}
      </div>
    );
  if (!model)
    return (
      <div style={{ padding: 32, color: palette.textMuted, fontFamily: "monospace" }}>
        Loading architecture model…
      </div>
    );

  return (
    <ReactFlowProvider>
      <Canvas model={model} />
    </ReactFlowProvider>
  );
}
