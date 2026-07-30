---
name: visual-vibes
description: Analyze any repository (or a proposed system) and create, update, and
  explain evidence-backed architecture diagrams and docs. Use for creating or
  updating C4, UML, ERD, DFD, sequence, state, deployment, CI/CD, and security
  diagrams; generating HLD/LLD/ADRs; answering questions about how a codebase is
  structured; and producing animated diagram READMEs. Triggers on requests like
  "diagram this repo", "how is X wired up", "update the architecture diagram",
  "map the data flow", or "explain the system design".
argument-hint: "[full|diagram|update|explain|hld|lld|review|drift|proposal] [scope] [--type <diagram>] [--renderer auto|mermaid|drawio|react] [--state as-is|to-be]"
---

# Visual Vibes

Turn a codebase (or a set of requirements) into **evidence-backed** diagrams,
architecture docs, and clear answers. The core idea: build one canonical model
grounded in real files, then render diagrams as *views* of that model — never
invent components, and never let two diagrams disagree.

## The one rule that matters

**Evidence before visualization.** Every element, relationship, protocol,
datastore, and boundary you draw must trace to a real file/line, or be explicitly
marked `inferred`, `proposed`, or `unknown`. Uncertainty is shown (dashed lines +
label), never hidden.

## Modes

Parse `$ARGUMENTS`. First token = mode (default `full` when a repo is given,
`explain` when a question is asked).

| Mode | What it does |
|------|--------------|
| `full` | Full package: model → HLD + LLD + diagrams + review, under `docs/architecture/`. |
| `diagram` | One or a few diagrams of a given type/scope. |
| `update` | Re-derive the model, regenerate only diagrams affected by changes. |
| `explain` | Answer a question about the repo, grounded in evidence, with an inline diagram if it helps. |
| `hld` / `lld` | Just the high-level or low-level design doc + its diagrams. |
| `review` | Compare code vs docs vs diagrams; report contradictions, gaps, risks. |
| `drift` | Diff a base git revision vs current; report architecture changes. |
| `proposal` | No code yet — treat requirements as evidence, mark elements `proposed`. |

Flags: `--type <diagram-type>`, `--renderer auto|mermaid|drawio|react`, `--state as-is|to-be|both`, `--depth executive|architecture|engineering`, `--base <rev>` (drift), `--out <dir>`.

Defaults: mode `full`, scope = repo root, state `as-is`, renderer `auto`, output = editable source + rendered SVG. **Never modify application source code** unless explicitly asked. When something is ambiguous, pick a safe default and record it as an assumption — don't block.

## Workflow

Create a TodoWrite item per phase, then work through them.

1. **Discover.** Follow `references/codebase-discovery.md`. Establish repo identity (root, branch, `git rev-parse HEAD`, dirty?). Prefer `git ls-files`. Use `scripts/repo_inventory.py <root>` for a fast bounded inventory. Skip generated/vendored/binary paths.
2. **Read intent.** READMEs, existing `docs/`, ADRs, API specs, IaC. Treat as evidence but verify against code.
3. **Environment Scan → Component Registry.** Before any thinking about the system,
   read the actual environment files and record every finding in a **Component Registry**
   block. This step is **mandatory** — do not proceed to step 4 without completing it.
   Do not rely on training-data memory about what stack "usually" looks like.

   Read whichever of these exist:

   | Category | Files to read |
   |----------|--------------|
   | Dependency manifests | `package.json`, `requirements.txt`, `go.mod`, `Cargo.toml`, `pyproject.toml`, `pom.xml`, `build.gradle` |
   | Infrastructure | `docker-compose*.yml`, `Dockerfile*`, `*.tf`, `k8s/`, `helm/`, `infra/` |
   | Config / env | `.env.example`, `.env.sample`, `.env.test`, `config/`, `src/config.*` |
   | Entry points | `main.*`, `index.*`, `app.*`, `server.*`, `cmd/` |
   | Service dirs | `services/`, `packages/`, `apps/`, `modules/` |
   | API contracts | `openapi.yaml`, `schema.graphql`, `*.proto` |

   After reading each file, append a `[source: <file>]` block to the registry:

   ```
   COMPONENT REGISTRY
   ==================
   [source: package.json]
     framework: Next.js 14 (app router)
     runtime: Node.js
     key deps: Prisma (ORM), Redis (cache), BullMQ (queue), Stripe (payments)

   [source: docker-compose.yml]
     services: postgres:15, redis:7, app (port 3000), worker (no port)
     volumes: postgres_data, redis_data

   [source: .env.example]
     external: STRIPE_SECRET_KEY, SENDGRID_API_KEY, CLERK_SECRET_KEY
     infra: DATABASE_URL, REDIS_URL

   [source: src/app/api/]
     routes: /api/orders, /api/products, /api/webhooks/stripe

   [source: src/workers/]
     workers: email-worker.ts, fulfillment-worker.ts

   COMPONENT REGISTRY COMPLETE — N components found, M invented (target: 0 invented)
   ```

   The final line is a grounding assertion you **must** write before proceeding.
   **Hard rule:** No `ModelElement` may be added whose source cannot be traced to a
   registry entry. Elements not found in any file must be `confidence: "inferred"`
   with the assumption stated in `designRationale`.

4. **Build the canonical model.** With the Component Registry complete, run the mandatory
   **5-step mental model framework** — every step operates on the registry, not on memory:

   **Step 1 — System story (one paragraph)**
   Write the primary user journey in plain English. Name only actors and flows found
   in the registry. Name the trigger, the critical path, and the terminal state.
   This paragraph is the contract — every element you draw must play a role in it.

   **Step 2 — HLD decomposition (5–8 capabilities)**
   Name 5–8 high-level capabilities by *what they do*, not *what they are*
   (e.g. "Order Capture" not "API Gateway"). Each capability must map to ≥1 registry
   entry. For each, assign:
   - `role`: `entry | gateway | processor | datastore | notifier | scheduler | external`
   - `layer`: `presentation | logic | data | infra | external`
   - `flowOrder`: integer (1 = first in the primary journey)
   - `criticalPath: true/false`
   - `designRationale`: one sentence — *why does this capability exist as a separate unit,
     based on what was read* (not inferred from patterns)?

   **Step 3 — Critical path annotation**
   Mark which capabilities are on the critical path (`criticalPath: true`).
   Trace the path through registry-verified components only.
   These become the primary left→right spine of the diagram. Supporting capabilities
   hang off the spine. Aim for 3–6 critical-path nodes maximum — if more, the
   "critical path" isn't really critical.

   **Step 4 — LLD explosion (only when mode is `full` or `lld`)**
   Explode each HLD capability into its implementation elements. Every LLD element
   carries `hldGroup: <parent-capability-id>` and cites its registry source file as
   `evidenceIds`. The LLD must tell the same story as the HLD at finer resolution.
   If an LLD element can't be explained by the Step 1 system story, it shouldn't exist.

   **Step 5 — Scale coherence check**
   Ask: does the HLD read as a 5-sentence story? Does the LLD tell the same story
   with more detail? Also verify every HLD capability has a registry source — if not,
   downgrade that capability's confidence to `inferred`. If coherent, emit the model.
   If not, revise Step 2 until it does.

   Then fill in the schema at `assets/architecture-model.schema.json`. Every element/
   relationship gets stable IDs, evidence IDs, and a confidence value (`verified` /
   `corroborated` / `inferred` / `proposed` / `unknown`). Validate:
   `python3 scripts/validate_model.py <model.json>`.
5. **Select diagrams.** Pick views by the *question they answer* (see `references/diagram-catalog.md`). Prefer several focused diagrams over one giant one. Each diagram needs: ID, title, purpose, audience, scope, state, legend, commit stamp, source file, rendered output.
6. **Choose renderer.** `references/renderer-selection.md`. Mermaid = default, diffable, GitHub-native. draw.io = polished/editable/official icons/precise layout (capability-detect the MCP or plugin; do **not** invent tool names). One authoritative source per diagram.
7. **Render + validate.** `node scripts/validate_mermaid.mjs <file.mmd>` then `bash scripts/render_mermaid.sh <src-dir> <out-dir>`. For draw.io XML, `python3 scripts/validate_drawio.py <file>`. Never claim visual inspection you didn't do — if you can't view the render, say "render passed, visual inspection not available."
8. **Write docs.** HLD (`assets/hld-template.md`), LLD (`assets/lld-template.md`), ADRs (`assets/adr-template.md`), following `references/documentation-standard.md` (arc42-inspired, trimmed to system size).
9. **Cross-check.** `python3 scripts/check_consistency.py <docs-dir>` (every diagram node maps to a model element; names/tech agree across artifacts; as-is and to-be never mixed unlabeled). `python3 scripts/check_links.py <docs-dir>`.
10. **Report grounding.** State % of elements/relationships with evidence, and list unknowns/assumptions. Don't bury low coverage under a success message.

For `explain` mode: skip the full package. Do steps 1–3 lightly (only the slice needed to answer), give a grounded answer with `file:line` citations, and include one inline Mermaid diagram if it clarifies.

For `update` mode: reload the existing model in the target `docs/architecture/`, re-run discovery, diff, and regenerate only affected diagrams/sections.

## Visual language & icons

Apply one coherent style — see `references/visual-language.md` (palette, semantic shapes, layout, accessibility) and `references/icon-policy.md` (official provider icons only for real managed services, name beside icon, never distort, neutral shapes for internal components). Meaning is never conveyed by color alone; diagrams must read in grayscale.

## Interactive React canvas (`--renderer react`)

When the user wants an **interactive/explorable/website** diagram — or passes
`--renderer react` — emit a standalone Vite + React + TypeScript app that renders
the canonical model as a [React Flow](https://reactflow.dev) canvas. See
`references/react-canvas.md` for the full contract. This is *additive*: Mermaid
stays the default for diffable in-repo diagrams; the canvas is a richer view of
the same model, not a replacement.

Emit it by running:

```
python3 scripts/scaffold_react_canvas.py --model <docs/architecture/evidence/architecture-model.json> \
  [--out docs/architecture/react-canvas] [--keep-app] [--force]
```

This copies the bundled `assets/react-canvas-template/` into the repo and writes
the model to `public/model.json`. On re-runs, pass `--keep-app` so only
`model.json` is refreshed (keeps any local app tweaks and avoids reinstalling
deps). The canvas gives: typed styled nodes, animated async edges, dagre
auto-layout (LR/TB), minimap + controls, filters (kind/confidence/trust-zone +
as-is/to-be), scenario flow highlighting, and a click-through evidence panel.
The model is the single source of truth — the app never mutates it.

To run: `cd docs/architecture/react-canvas && npm install && npm run dev`
(build with `npm run build` → static `dist/`, deployable to GitHub Pages).

## Working inside a pull request

When the skill runs and the repo already has a `docs/architecture/` (or the user
is on a feature branch / mentions a PR), **ask whether to create a new diagram
set or update the existing one in a PR**, then follow
`references/pr-integration.md`: work on a branch, regenerate only what changed
(model + affected diagrams; `--keep-app` for the canvas), keep diffs small and
reviewable, and open/update the PR with a short summary of the architecture
delta. Never modify application source. Offer to add the GitHub Pages workflow
(`.github/workflows/deploy-canvas.yml`) so the canvas deploys on push — the user
enables Pages → "GitHub Actions" once.

## Security & privacy

Never read or reproduce secrets. Never place credentials, tokens, keys, `.env`
values, or customer data in generated output. When auth/sensitive data/external
interfaces exist, produce a threat-model DFD (trust boundaries, entry points,
enforcement points) per `references/security-and-privacy.md`. Only claim a
control exists if verified. For confidential repos, default to local draw.io
integration — never send diagrams to a hosted endpoint without explicit consent.

## Output contract

Full mode writes under `docs/architecture/`: `README.md`, `hld.md`, `lld/`,
`adr/`, `diagrams/{sources,rendered,manifests}/`, `evidence/{architecture-model.json,evidence-ledger.md}`,
`review/`, `generation-manifest.yaml`. Generate only relevant files; keep the
structure. See `references/examples.md` for worked invocations and
`references/review-rubric.md` for self-checking quality.

## Quick self-check before finishing

Run `python3 scripts/doctor.py` to report renderer capabilities. Confirm: model
validates, every `.mmd` parses (and renders if `mmdc` present), every diagram
node maps to a model element, no real secret leaked, verified/inferred/proposed/unknown
clearly distinguished, and limitations stated honestly.
