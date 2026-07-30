---
name: visual-vibes
description: Analyze any repository (or a proposed system) and create, update, and
  explain evidence-backed architecture diagrams and docs. Use for creating or
  updating C4, UML, ERD, DFD, sequence, state, deployment, CI/CD, and security
  diagrams; generating HLD/LLD/ADRs; answering questions about how a codebase is
  structured; and producing animated diagram READMEs. Triggers on requests like
  "diagram this repo", "how is X wired up", "update the architecture diagram",
  "map the data flow", or "explain the system design".
argument-hint: "[full|diagram|update|explain|hld|lld|review|drift|proposal] [scope] [--type <diagram>] [--renderer auto|mermaid|drawio] [--state as-is|to-be]"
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

Flags: `--type <diagram-type>`, `--renderer auto|mermaid|drawio`, `--state as-is|to-be|both`, `--depth executive|architecture|engineering`, `--base <rev>` (drift), `--out <dir>`.

Defaults: mode `full`, scope = repo root, state `as-is`, renderer `auto`, output = editable source + rendered SVG. **Never modify application source code** unless explicitly asked. When something is ambiguous, pick a safe default and record it as an assumption — don't block.

## Workflow

Create a TodoWrite item per phase, then work through them.

1. **Discover.** Follow `references/codebase-discovery.md`. Establish repo identity (root, branch, `git rev-parse HEAD`, dirty?). Prefer `git ls-files`. Use `scripts/repo_inventory.py <root>` for a fast bounded inventory. Skip generated/vendored/binary paths.
2. **Read intent.** READMEs, existing `docs/`, ADRs, API specs, IaC. Treat as evidence but verify against code.
3. **Build the canonical model.** Fill in the schema at `assets/architecture-model.schema.json` (see `references/canonical-model.md`). Every element/relationship gets stable IDs, evidence IDs, and a confidence value (`verified` / `corroborated` / `inferred` / `proposed` / `unknown`). Validate: `python3 scripts/validate_model.py <model.json>`.
4. **Select diagrams.** Pick views by the *question they answer* (see `references/diagram-catalog.md`). Prefer several focused diagrams over one giant one. Each diagram needs: ID, title, purpose, audience, scope, state, legend, commit stamp, source file, rendered output.
5. **Choose renderer.** `references/renderer-selection.md`. Mermaid = default, diffable, GitHub-native. draw.io = polished/editable/official icons/precise layout (capability-detect the MCP or plugin; do **not** invent tool names). One authoritative source per diagram.
6. **Render + validate.** `node scripts/validate_mermaid.mjs <file.mmd>` then `bash scripts/render_mermaid.sh <src-dir> <out-dir>`. For draw.io XML, `python3 scripts/validate_drawio.py <file>`. Never claim visual inspection you didn't do — if you can't view the render, say "render passed, visual inspection not available."
7. **Write docs.** HLD (`assets/hld-template.md`), LLD (`assets/lld-template.md`), ADRs (`assets/adr-template.md`), following `references/documentation-standard.md` (arc42-inspired, trimmed to system size).
8. **Cross-check.** `python3 scripts/check_consistency.py <docs-dir>` (every diagram node maps to a model element; names/tech agree across artifacts; as-is and to-be never mixed unlabeled). `python3 scripts/check_links.py <docs-dir>`.
9. **Report grounding.** State % of elements/relationships with evidence, and list unknowns/assumptions. Don't bury low coverage under a success message.

For `explain` mode: skip the full package. Do steps 1–3 lightly (only the slice needed to answer), give a grounded answer with `file:line` citations, and include one inline Mermaid diagram if it clarifies.

For `update` mode: reload the existing model in the target `docs/architecture/`, re-run discovery, diff, and regenerate only affected diagrams/sections.

## Visual language & icons

Apply one coherent style — see `references/visual-language.md` (palette, semantic shapes, layout, accessibility) and `references/icon-policy.md` (official provider icons only for real managed services, name beside icon, never distort, neutral shapes for internal components). Meaning is never conveyed by color alone; diagrams must read in grayscale.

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
