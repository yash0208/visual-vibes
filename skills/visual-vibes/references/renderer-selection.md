# Renderer Selection

One authoritative source per diagram. Never maintain two independent editable
sources — a `.drawio` may be a *derivative* of a `.mmd`, but the manifest names
the authoritative one.

## Use Mermaid when (default)
- Diagram lives naturally in Markdown / needs to be diffable in git.
- Flowchart, sequence, state, class, ERD, timeline, dependency graph, or a
  moderately sized architecture view.
- Automatic layout is sufficient; fast regeneration matters more than pixel placement.

## Use draw.io when
- Native editable enterprise output / precise positioning required.
- Detailed cloud, network, or Kubernetes topology.
- Official provider or technology icons needed.
- BPMN, UML libraries, or custom boundaries required.
- Multi-page or presentation-quality layout.
- User explicitly asks for `.drawio`.

## Use Structurizr when
- Several C4 views must stay mutually consistent from one long-lived model.
- Model consistency matters more than free-form styling, and the tooling is available.

## PlantUML
Optional fallback for detailed UML only when Mermaid/draw.io are inadequate.

## `auto` resolution
1. If `--renderer` is set, honor it.
2. Else: standard diagram type + Markdown target → Mermaid.
3. Cloud/network/K8s deployment with official icons requested → draw.io *if a
   draw.io integration is detected*, else Mermaid with generic semantic shapes
   and a note that icons were unavailable.
4. Multiple consistent C4 views + Structurizr available → Structurizr.
5. Interactive/explorable/website diagram requested → the React canvas
   (`--renderer react`). This is additive, not part of `auto` — emit it only on
   explicit request. See [react-canvas.md](react-canvas.md).

## React canvas (`--renderer react`)
A standalone Vite + React + React Flow app that renders the canonical model as
an interactive canvas (typed nodes, animated edges, dagre layout, filters,
flow highlighting, click-for-evidence). It is a *view* of the model — never a
substitute for the diffable Mermaid source. Scaffold with
`scripts/scaffold_react_canvas.py`; full contract in
[react-canvas.md](react-canvas.md). Privacy note: the model ships to the browser
verbatim, so scan for secrets before emitting and keep it local for confidential
repos.

## draw.io integration
Capability-detect. Different integrations (App MCP server, local stdio MCP tool
server, Claude Code plugin) expose different tools — **use the exact tool names
the environment reports; never invent them.** For confidential repos default to
the local/plugin/desktop path; never send diagrams to a hosted endpoint without
explicit consent. If shape search exists, search for each provider/service symbol
and record the chosen library + shape id in the diagram manifest. Produce
well-formed XML (stable cell IDs, orthogonal connectors, no dangling edges),
validate with `validate_drawio.py`, then open via the detected integration.
Use ELK for full relayout **or** libavoid for connector-only rerouting — not both.
