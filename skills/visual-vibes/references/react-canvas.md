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
    App.tsx             # loads model.json, wires ReactFlow + panels
    index.css           # dark theme, reactflow style import
    lib/
      model.ts          # TS types mirroring architecture-model.schema.json
      theme.ts          # palette + kind/confidence visual mapping
      transform.ts      # model -> React Flow nodes/edges
      layout.ts         # dagre auto-layout (LR/TB)
    nodes/ArchNode.tsx  # custom typed node (glyph, tech, confidence badge)
    components/
      Filters.tsx       # layer/kind/confidence/trust-zone + flow highlight
      EvidencePanel.tsx # click-through evidence for element/relationship
```

## Feature set

- **Typed styled nodes** — each element renders by `kind` (database/queue/cache/
  storage/external/actor/system/service/component) with its own glyph and accent
  color; cylinders for datastores. A confidence badge (✓, ✓✓, inferred,
  proposed, ?) sits on every node; inferred/proposed get a dashed border.
- **Animated edges** — async relationships animate and use the async color;
  inferred/proposed edges are dashed. Labels show description + protocol.
- **Auto-layout** — dagre computes positions (no hand-placement). The Filters
  panel toggles horizontal (LR) vs vertical (TB) rank direction.
- **Minimap + controls + dotted background** — standard React Flow navigation,
  dark-themed to match the palette.
- **Filters** — multi-select by kind, confidence, and trust zone; an
  as-is / to-be state toggle keyed off element `lifecycle` (proposed/planned →
  to-be). Filtered-out nodes and their dangling edges disappear and the graph
  re-lays-out.
- **Flow highlighting** — if the model has `scenarios`, each becomes a
  clickable highlight that emphasizes the relationships/nodes on that path and
  dims the rest.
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

`App.tsx` re-derives visible nodes/edges whenever filters or direction change,
re-runs layout, and applies opacity for scenario highlighting.

## Model fields the canvas reads

Required: `elements[].{id,name,kind}`, `relationships[].{id,sourceId,destId}`.
Optional but used: element `technology, confidence, trustZone, dataClassification,
lifecycle, responsibilities, owner, description, evidenceIds`; relationship
`description, protocol, port, async, payload, authn, authz, encryption,
confidence, evidenceIds`; top-level `evidence[]`, `scenarios[]`, `metadata.repo`.
Unknown fields are ignored, so the canvas tolerates model growth.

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
