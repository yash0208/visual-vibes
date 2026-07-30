# Changelog

All notable changes to visual-vibes are documented here.
Format loosely follows Keep a Changelog; versions follow SemVer.

## [1.2.0] - 2026-07-30
### Changed
- **React Flow canvas reworked to look like a real architecture diagram.**
  - **Switchable C4 views**: Context, Container (default), Data flow, and Trust
    zones — a top-center segmented control; each view sets its own default layout
    direction and combines the diagram types the skill produces into one canvas.
  - **Nested boundary groups**: elements now render inside drawn boundary boxes
    (solid navy system / `parentBoundary` boxes, dashed amber trust-zone boxes)
    via a new two-pass dagre group layout (`src/lib/groupLayout.ts`), since dagre
    has no native compound layout.
  - **Light theme** matching `references/visual-language.md` (white canvas, dark
    text) — fixes the previous white-on-white contrast bug.
  - **Semantic node shapes** distinguished by shape, not color alone
    (grayscale-safe): stick-figure actor, cylinder datastore, chevron queue,
    double-top cache, neutral external, navy system, rounded service.
  - **Legend** (collapsible, bottom-left) keying shapes, confidence, edge styles,
    and boundary types.
- New canvas files: `src/lib/groupLayout.ts`, `src/lib/views.ts`,
  `src/nodes/GroupNode.tsx`, `src/components/ViewSwitcher.tsx`,
  `src/components/Legend.tsx`. Sample `public/model.json` gained `parentBoundary`
  on the internal services so the Container view shows real nesting.

## [1.1.0] - 2026-07-30
### Added
- **Interactive React Flow canvas** (`--renderer react`): a standalone
  Vite + React + TypeScript app that renders the canonical model as an
  explorable diagram — typed styled nodes, animated async edges, dagre
  auto-layout (LR/TB), minimap + controls, filters (kind/confidence/trust-zone +
  as-is/to-be), scenario flow highlighting, and a click-through evidence panel.
- `scripts/scaffold_react_canvas.py` — copies the bundled canvas template into a
  repo and wires in `public/model.json`; `--keep-app` for small-diff re-runs,
  `--with-pages` to install the deploy workflow.
- `assets/react-canvas-template/` — the canvas app source (builds clean under
  `tsc -b && vite build`).
- `assets/deploy-canvas.workflow.yml` — GitHub Pages deploy workflow (builds the
  canvas, publishes `dist/` on push; path-filtered so code PRs don't trigger it).
- `references/react-canvas.md` and `references/pr-integration.md` — canvas
  contract and the create/update-in-PR behavior.
- Canvas scaffold smoke test in the test suite.

## [1.0.0] - 2026-07-30
### Added
- Initial release of the `visual-vibes` Claude Agent Skill.
- Modes: `full`, `diagram`, `update`, `explain`, `hld`, `lld`, `review`, `drift`, `proposal`.
- Evidence-backed canonical architecture model + JSON Schema.
- Reference docs: discovery, canonical model, diagram catalog, renderer selection,
  visual language, icon policy, documentation standard, security & privacy,
  review rubric, examples.
- Templates: HLD, LLD, ADR, evidence ledger, generation manifest, diagram manifest, mermaid config.
- Scripts: `repo_inventory.py`, `validate_model.py`, `validate_mermaid.mjs`,
  `render_mermaid.sh`, `validate_drawio.py`, `check_consistency.py`,
  `check_links.py`, `doctor.py`.
- Sub-agents: `repository-cartographer`, `architecture-reviewer`.
- Plugin manifest, personal/project install + uninstall scripts.
- Test suite + fixtures + eval cases.
- Animated SVG README.
- Optional draw.io MCP integration (capability-detected); Mermaid works with no MCP.
