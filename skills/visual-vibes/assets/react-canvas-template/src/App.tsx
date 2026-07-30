import { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
} from "reactflow";
import "reactflow/dist/style.css";

import ArchNode from "./nodes/ArchNode";
import GroupNode from "./nodes/GroupNode";
import EvidencePanel from "./components/EvidencePanel";
import Filters, { type FilterState } from "./components/Filters";
import ViewSwitcher from "./components/ViewSwitcher";
import Legend from "./components/Legend";
import SwimLaneBands from "./components/SwimLaneBands";
import { layout } from "./lib/layout";
import { layoutGrouped } from "./lib/groupLayout";
import { computeGroups, getView, type ViewId } from "./lib/views";
import type { ArchitectureModel, ModelElement, ModelRelationship } from "./lib/model";
import { palette } from "./lib/theme";
import { modelToGraph, type ArchEdgeData, type ArchNodeData } from "./lib/transform";

const nodeTypes = { arch: ArchNode, group: GroupNode };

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

const isGroup = (n: Node): boolean => n.type === "group";

function Canvas({ model }: { model: ArchitectureModel }) {
  const [viewId, setViewId] = useState<ViewId>("container");
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [direction, setDirection] = useState<"LR" | "TB">(getView("container").defaultDirection);
  const [selected, setSelected] = useState<Selected>(null);

  const [canvasSize, setCanvasSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handler = () => setCanvasSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const base = useMemo(() => modelToGraph(model), [model]);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<ArchEdgeData>([]);
  const { fitView } = useReactFlow();

  const view = useMemo(() => getView(viewId), [viewId]);
  const elementById = useMemo(
    () => new Map((model.elements ?? []).map((e) => [e.id, e])),
    [model]
  );

  const scenarioRels = useMemo(
    () => relIdsForScenario(model, filters.scenarioId),
    [model, filters.scenarioId]
  );

  // Element passes the active manual filters?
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

  // Switching view resets layout direction to the view's default (manual LR/TB
  // toggles afterward still win).
  const onViewChange = useCallback((id: ViewId) => {
    setViewId(id);
    setDirection(getView(id).defaultDirection);
  }, []);

  useEffect(() => {
    // Visible = (view membership) ∩ (manual filters).
    const visibleElements = (model.elements ?? []).filter(
      (el) => view.includeElement(el, model) && passesFilter(el)
    );
    const visibleIds = new Set(visibleElements.map((e) => e.id));

    const leafNodes: Node<ArchNodeData>[] = base.nodes
      .filter((n) => visibleIds.has(n.id))
      .map((n) => ({ ...n }));

    const highlightActive = scenarioRels.size > 0;
    const fEdges: Edge<ArchEdgeData>[] = base.edges
      .filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target))
      .map((e) => {
        const inScenario = scenarioRels.has(e.id);
        const emphasis = view.edgeEmphasis
          ? view.edgeEmphasis(
              { id: e.id, sourceId: e.source, destId: e.target },
              model
            )
          : "normal";
        // scenario highlight (if active) takes priority over view emphasis
        const dimmed = highlightActive ? !inScenario : emphasis === "dim";
        const strong = highlightActive ? inScenario : emphasis === "emphasize";
        return {
          ...e,
          animated: inScenario ? true : e.animated,
          style: {
            ...e.style,
            opacity: dimmed ? 0.18 : 1,
            strokeWidth: strong ? 2.6 : (e.style?.strokeWidth as number) ?? 1.6,
            stroke: inScenario ? palette.async : e.style?.stroke,
          },
        };
      });

    // Grouped layout when the view defines boundary boxes; flat otherwise.
    const groups = computeGroups(view, visibleElements, model);
    let laidOut: Node[] = groups.length
      ? layoutGrouped(leafNodes, fEdges, groups, direction)
      : layout(leafNodes, fEdges, direction);

    // Dim leaf nodes (never the boundary boxes) not touched by the scenario.
    if (highlightActive) {
      const touched = new Set<string>();
      fEdges.forEach((e) => {
        if (scenarioRels.has(e.id)) {
          touched.add(e.source);
          touched.add(e.target);
        }
      });
      laidOut = laidOut.map((n) =>
        isGroup(n)
          ? n
          : { ...n, style: { ...n.style, opacity: touched.has(n.id) ? 1 : 0.25 } }
      );
    }

    // Dim non-critical-path nodes when any critical-path nodes exist,
    // so the primary journey spine reads first.
    if (!highlightActive) {
      const hasCritical = laidOut.some(
        (n) => !isGroup(n) && (n.data as { criticalPath?: boolean })?.criticalPath
      );
      if (hasCritical) {
        laidOut = laidOut.map((n) =>
          isGroup(n) || (n.data as { criticalPath?: boolean })?.criticalPath
            ? n
            : { ...n, style: { ...n.style, opacity: 0.7 } }
        );
      }
    }

    setNodes(laidOut);
    setEdges(fEdges);
    // refit after the view/layout changes
    requestAnimationFrame(() => fitView({ padding: 0.2, duration: 300 }));
  }, [base, view, passesFilter, direction, scenarioRels, model, setNodes, setEdges, fitView]);

  const onNodeClick = useCallback(
    (_: unknown, node: Node) => {
      if (isGroup(node)) return; // boundary boxes aren't inspectable
      const el = elementById.get(node.id);
      if (el) setSelected({ type: "element", data: el });
    },
    [elementById]
  );

  const onEdgeClick = useCallback((_: unknown, edge: Edge<ArchEdgeData>) => {
    if (edge.data?.relationship)
      setSelected({ type: "relationship", data: edge.data.relationship });
  }, []);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <SwimLaneBands
        nodes={nodes}
        direction={direction}
        canvasWidth={canvasSize.width}
        canvasHeight={canvasSize.height}
      />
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
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color={palette.gridDot} />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n) => (n.type === "group" ? palette.border : palette.accent)}
          maskColor="rgba(148,163,184,0.25)"
          style={{ background: palette.canvas, border: `1px solid ${palette.border}` }}
        />
      </ReactFlow>

      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 5,
        }}
      >
        <ViewSwitcher value={viewId} onChange={onViewChange} />
      </div>

      <div style={{ position: "absolute", bottom: 16, left: 16, zIndex: 5 }}>
        <Legend />
      </div>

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
