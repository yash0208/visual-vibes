# React Flow interactive canvas

The canvas is a standalone **Vite + React + TypeScript** app that renders the
canonical architecture model (`architecture-model.json`) as an interactive
[React Flow](https://reactflow.dev) diagram. It is a *view* of the model — the
model stays the single source of truth. Nothing about the canvas mutates the
model; it fetches `model.json` at runtime and draws it.

## When to emit it

Emit the canvas when the user asks for an interactive/explorable/website
diagram, or runs the skill with `--renderer react` (see SKILL.md). Mermaid and
draw.io stay the default for diffable, in-repo diagrams; the canvas is additive.

## What gets generated

The scaffold script copies `assets/react-canvas-template/` into
`docs/architecture/react-canvas/` and writes the repo's canonical model to
`public/model.json`. Layout:

```
docs/architecture/react-canvas/
  index.html
  package.json          # vite + react + reactflow + @dagrejs/dagre
  vite.config.ts        # base "./" so it works on any Pages subpath
  tsconfig.json / tsconfig.node.json
  public/model.json     # the repo's canonical architecture model (data)
  src/
    main.tsx            # React root
    App.tsx             # loads model.json, wires ReactFlow + views + panels
    index.css           # light theme, reactflow style import
    lib/
      model.ts          # TS types mirroring architecture-model.schema.json
      theme.ts          # light palette + kind/confidence visual mapping
      transform.ts      # model -> React Flow nodes/edges
      layout.ts         # dagre auto-layout primitive (LR/TB)
      groupLayout.ts    # nested boundary layout (per-group + outer pass)
      views.ts          # C4 view definitions (context/container/dataflow/trust)
    nodes/
      ArchNode.tsx      # custom typed node (semantic shape, tech, confidence)
      GroupNode.tsx     # boundary box (system / trust-zone)
    components/
      Filters.tsx       # layer/kind/confidence/trust-zone + flow highlight
      EvidencePanel.tsx # click-through evidence for element/relationship
      ViewSwitcher.tsx  # top-center C4 view segmented control
      Legend.tsx        # collapsible shape/edge/boundary key
```

## Feature set

- **Switchable C4 views** — a top-center segmented control switches between
  **Context** (people + external systems, no boxes), **Container** (apps/services/
  datastores nested inside their parent-system boundary — the default), **Data
  flow** (datastores and the edges touching them emphasized, everything else
  dimmed, grouped by trust zone), and **Trust zones** (everything grouped into
  dashed trust-zone boxes). Each view sets its own default layout direction;
  manual LR/TB still overrides afterward.
- **Nested boundary groups** — elements are drawn inside boundary boxes:
  solid navy **system** boxes (parent-system / `parentBoundary`) and dashed amber
  **trust-zone** boxes. dagre has no compound layout, so `groupLayout.ts` runs it
  once per group to size each box, then again on the outer graph of boxes +
  ungrouped leaves; members become React Flow child nodes.
- **Semantic typed nodes** — each element renders by `kind`, distinguished by
  **shape** (grayscale-safe), not color alone: stick-figure actor, cylinder
  datastore, chevron queue, double-top cache, neutral-grey external, navy system,
  rounded service. A confidence badge (✓, ✓✓, inferred, proposed, ?) sits on
  every node; inferred/proposed/unknown get a dashed border.
- **Animated edges** — async relationships animate and use the async color;
  inferred/proposed edges are dashed. Labels show description + protocol.
- **Light theme** — canvas, panels, minimap, and controls follow the light
  palette from visual-language.md (white canvas, dark text) — no white-on-white.
- **Legend** — a collapsible bottom-left card keying every shape, confidence
  level, edge style, and boundary type; each color is paired with a shape or
  line-style so it reads in grayscale.
- **Minimap + controls + dotted background** — standard React Flow navigation,
  light-themed with a visible mask over white.
- **Filters** — multi-select by kind, confidence, and trust zone; an
  as-is / to-be state toggle keyed off element `lifecycle` (proposed/planned →
  to-be). Filters intersect with the active view; filtered-out nodes and their
  dangling edges disappear and the graph re-lays-out.
- **Flow highlighting** — if the model has `scenarios`, each becomes a
  clickable highlight that emphasizes the relationships/nodes on that path and
  dims the rest (boundary boxes stay lit).
- **Click for evidence** — clicking a node or edge opens a side panel with its
  full attributes plus the linked `evidence[]` entries (path:lines / #symbol and
  the claim). This is what makes the diagram *auditable* rather than decorative.

## How the transform works

`modelToGraph(model)` (src/lib/transform.ts):
- elements → nodes of type `arch`, carrying `{ element, kind }` where `kind` is
  `normalizeKind(el.kind)`.
- relationships → `smoothstep` edges, filtered to those whose source and dest
  both exist. `animated` when `async`, dashed when confidence is inferred/
  proposed, arrow marker on the destination, label = description + `(protocol)`.

`layout(nodes, edges, direction)` (src/lib/layout.ts) runs dagre and returns
nodes with `position` + handle sides consistent with the rank direction.
`layoutGrouped(...)` (src/lib/groupLayout.ts) wraps it to produce nested
boundary boxes when the active view groups elements.

`views.ts` defines the C4 views (which elements each includes, how it groups
them, and per-edge emphasis). `App.tsx` re-derives visible nodes/edges whenever
the view, filters, or direction change — intersecting view membership with the
manual filters — re-runs the (grouped) layout, and applies opacity for scenario
highlighting.

## Model fields the canvas reads

Required: `elements[].{id,name,kind}`, `relationships[].{id,sourceId,destId}`.
Optional but used: element `technology, confidence, trustZone, parentBoundary,
dataClassification, lifecycle, responsibilities, owner, description, evidenceIds,
c4Level, role, layer, flowOrder, criticalPath, designRationale, hldGroup`;
relationship `description, protocol, port, async, payload, authn, authz,
encryption, confidence, evidenceIds`; top-level `evidence[]`, `scenarios[]`,
`metadata.repo`. `c4Level` drives which view an element appears
in; `parentBoundary`/`trustZone` drive the boundary boxes. Unknown fields are
ignored, so the canvas tolerates model growth.

### Semantic fields for system-grade diagrams

| Field | Type | Effect on canvas |
|-------|------|-----------------|
| `role` | `entry\|gateway\|processor\|datastore\|notifier\|scheduler\|external` | Drives the accent bar color on critical-path nodes |
| `layer` | `presentation\|logic\|data\|infra\|external` | Drives swim-lane band placement and Y-nudge in TB layout |
| `flowOrder` | `number` | Aligns same-order nodes to the same dagre rank (left→right journey) |
| `criticalPath` | `boolean` | Adds left accent bar, stronger glow; non-critical nodes dim to 0.7 opacity |
| `designRationale` | `string` | Displays as italic sub-line on the node; visible in evidence panel |
| `hldGroup` | `string` | Links an LLD element back to its HLD parent capability id |

These fields are optional. Diagrams without them render exactly as before.

## Running locally

```
cd docs/architecture/react-canvas
npm install
npm run dev      # http://localhost:5178
npm run build    # -> dist/ (static, deployable to GitHub Pages)
```

`base: "./"` in vite.config means the built `dist/` works whether served from a
domain root or a `/repo/` Pages subpath — no config edits needed.

## Deployment

`.github/workflows/deploy-canvas.yml` (added at repo root by the skill on
request) builds the canvas and publishes `dist/` to GitHub Pages on push. The
user must enable Pages → "GitHub Actions" once in repo settings. See
[pr-integration.md](pr-integration.md) for the create/update-in-PR behavior.

## Keeping it in sync

The canvas is regenerated by re-running the skill (it overwrites
`public/model.json` and, unless `--keep-app`, the `src/` files). Because the app
code is a static template, regeneration normally touches only `model.json` — so
diffs stay small and reviewable in a PR.

## Privacy

Same rules as every other renderer (see security-and-privacy.md): the model that
lands in `public/model.json` must never contain secrets, credentials, tokens, or
customer data. The canvas ships the model to the browser as-is, so a leaked
value in the model becomes a leaked value on the deployed site. Scan before
emitting; for confidential repos, prefer keeping the canvas local (don't enable
Pages) and never commit `model.json` with sensitive content.
