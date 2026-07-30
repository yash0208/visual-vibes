<div align="center">

<img src=".github/assets/banner.svg" alt="Visual Vibes — evidence-backed architecture diagrams for any repo" width="100%">

<br/>

<a href="https://github.com/yash0208/visual-vibes/stargazers"><img src="https://img.shields.io/github/stars/yash0208/visual-vibes?style=for-the-badge&color=2563EB&labelColor=0B1220&logo=github" alt="Stars"></a>
<img src="https://img.shields.io/badge/Claude-Agent%20Skill-5EEAD4?style=for-the-badge&labelColor=0B1220" alt="Claude Agent Skill">
<img src="https://img.shields.io/badge/Renderers-Mermaid%20%2B%20draw.io-8B5CF6?style=for-the-badge&labelColor=0B1220" alt="Renderers">
<img src="https://img.shields.io/badge/License-MIT-14B8A6?style=for-the-badge&labelColor=0B1220" alt="MIT License">

<br/><br/>

<a href="https://git.io/typing-svg"><img src="https://readme-typing-svg.demolab.com?font=SFMono-Regular&weight=600&size=22&duration=2600&pause=900&color=60A5FA&center=true&vCenter=true&width=760&lines=Point+it+at+any+repo.+Get+grounded+diagrams.;C4+%C2%B7+UML+%C2%B7+ERD+%C2%B7+DFD+%C2%B7+sequence+%C2%B7+deployment+%C2%B7+security;Every+box+traces+to+a+real+file.+Nothing+invented.;Create+%E2%80%A2+Update+%E2%80%A2+Explain+%E2%80%A2+Review+%E2%80%A2+Drift" alt="Typing SVG"></a>

</div>

---

## What is Visual Vibes?

**Visual Vibes** is a portable [Claude](https://claude.com/claude-code) Agent Skill that turns any codebase — or a set of requirements — into **evidence-backed** architecture diagrams and documentation, and answers questions about how a system is wired.

The core idea: build **one canonical model** grounded in real files, then render diagrams as *views* of that model. So your container diagram never disagrees with your sequence diagram, and every box on the canvas traces back to a `file:line` — or is explicitly marked *inferred*, *proposed*, or *unknown*.

```mermaid
flowchart LR
  repo[Codebase / requirements]:::in --> map[Repository evidence map]:::step
  map --> model[(Canonical architecture model)]:::data
  model --> docs[HLD · LLD · ADRs]:::step
  model --> views[C4 · UML · ERD · DFD · deploy · security]:::step
  docs --> render[Mermaid / draw.io renderers]:::step
  views --> render
  render --> qa{Syntax · semantic · visual · traceability checks}:::gate
  qa --> out[Diagrams + docs you can trust]:::out
  classDef in fill:#F3F4F6,stroke:#94A3B8,color:#111827;
  classDef step fill:#F8FAFC,stroke:#1E3A5F,color:#111827;
  classDef data fill:#E6FFFA,stroke:#0F766E,color:#111827;
  classDef gate fill:#FEF3C7,stroke:#B45309,color:#111827;
  classDef out fill:#EFF6FF,stroke:#2563EB,color:#111827;
```

> **Why it's different:** most "text-to-diagram" tools generate each diagram independently, so views drift apart and hallucinate services. Visual Vibes compiles from a single grounded model — diagrams are consistent by construction, and uncertainty is shown, never hidden.

---

## Features

| | |
|---|---|
| **Grounded** | Every element/relationship traces to code, config, IaC, API defs, or requirements — or is flagged inferred / proposed / unknown. |
| **One model, many views** | C4 (context/container/component), UML, class, ERD, DFD, sequence, state, deployment, network, Kubernetes, CI/CD, observability, threat model, migration. |
| **Docs too** | arc42-inspired HLD & LLD, ADRs, evidence ledger, architecture review, drift report. |
| **Two renderers** | Mermaid by default (diffable, GitHub-native); draw.io when you need polished/editable output and official cloud icons. One source of truth per diagram. |
| **Interactive canvas** | `--renderer react` emits a standalone Vite + React + [React Flow](https://reactflow.dev) app: typed styled nodes with critical-path accent bars, flow-order-aware dagre layout, layer swim-lane bands, design rationale on every node, scenario flow highlighting, click-for-evidence panel. Deploys to GitHub Pages. |
| **Honest** | Reports grounding %, lists unknowns, never claims a visual inspection it didn't do, never leaks secrets. |
| **System-grade diagrams** | Before drawing, Claude completes a 5-step mental model: system story → HLD decomposition (role + layer + flowOrder + criticalPath + designRationale) → critical-path spine → LLD explosion → scale coherence check. Result: diagrams with flow traceability, visible design rationale, and HLD/LLD zoom coherence. |
| **Portable** | Works as a personal skill, project skill, or Claude Code plugin. No hosted service required. |

---

## Modes

```text
/visual-vibes <mode> <scope> [--type <diagram>] [--renderer auto|mermaid|drawio|react] [--state as-is|to-be]
```

| Mode | Does |
|------|------|
| `full` | Full package: model → HLD + LLD + diagrams + review under `docs/architecture/`. |
| `diagram` | One or a few diagrams of a given type/scope. |
| `update` | Re-derive the model, regenerate only diagrams affected by changes. |
| `explain` | Answer a question about the repo, grounded, with an inline diagram if it helps. |
| `hld` / `lld` | Just the high- or low-level design doc + its diagrams. |
| `review` | Compare code vs docs vs diagrams; report contradictions, gaps, risks. |
| `drift` | Diff a base git revision vs current; report architecture changes. |
| `proposal` | No code yet — treat requirements as evidence, mark elements `proposed`. |

---

## Install

Clone, then run the installer for personal or project scope.

```bash
git clone https://github.com/yash0208/visual-vibes.git
cd visual-vibes

# Personal (all your projects): ~/.claude/skills/visual-vibes
./install.sh

# Project (this repo only): <project>/.claude/skills/visual-vibes
./install.sh --project /path/to/your/project
```

Verify capabilities:

```bash
python3 ~/.claude/skills/visual-vibes/scripts/doctor.py
```

Then, in Claude Code:

```text
/visual-vibes full . --renderer auto
```

### Optional: Mermaid rendering to SVG

```bash
npm install -g @mermaid-js/mermaid-cli   # provides `mmdc`
```

Mermaid **validation** works without it; **rendering to SVG/PNG/PDF** needs `mmdc`.

### Optional: draw.io (polished/editable diagrams + official icons)

```bash
# MCP server (any Claude client)
claude mcp add drawio -- npx -y @drawio/mcp

# or the Claude Code plugin
/plugin marketplace add jgraph/drawio-mcp
/plugin install drawio@drawio
```

Copy `.mcp.json.example` → `.mcp.json` to wire it into a project. For confidential repos, use the local MCP / plugin / draw.io Desktop path — diagrams stay on your machine.

### Optional: use as a plugin

The repo ships a `.claude-plugin/plugin.json`, so you can add it as a local plugin marketplace and install `visual-vibes` that way instead of copying files.

### Interactive React canvas + GitHub Pages

Want an explorable diagram instead of a static image? `--renderer react` emits a
standalone [React Flow](https://reactflow.dev) app that renders the **same
canonical model** as an interactive canvas:

- typed styled nodes (databases as cylinders, queues, caches, actors, externals…) with confidence badges
- animated edges for async flows; dashed for inferred/proposed
- **dagre auto-layout** (horizontal/vertical), minimap, zoom/pan controls
- **filters** by kind, confidence, and trust zone, plus an as-is / to-be toggle
- **scenario flow highlighting** — click a flow to spotlight its path
- **click any node or edge** to open an evidence panel with the backing `file:line`

```bash
# the skill scaffolds it for you; or run the script directly:
python3 skills/visual-vibes/scripts/scaffold_react_canvas.py \
  --model docs/architecture/evidence/architecture-model.json \
  --out docs/architecture/react-canvas --with-pages .

cd docs/architecture/react-canvas
npm install && npm run dev      # http://localhost:5178
npm run build                   # -> dist/ (static, deployable)
```

Pass `--with-pages` (as above) to drop in `.github/workflows/deploy-canvas.yml`;
enable **Settings → Pages → Source: GitHub Actions** once and every push
redeploys the canvas to `https://<you>.github.io/<repo>/`. On re-runs use
`--keep-app` so only the model data changes — small, reviewable diffs in a PR.

---

## Examples

```text
# Full architecture package for the current repo, as-is
/visual-vibes full . --state as-is --renderer auto

# A single deployment diagram with official cloud icons
/visual-vibes diagram --type deployment . --renderer drawio

# Just answer a question, grounded in the code
/visual-vibes explain "how does auth flow from the gateway to the user service?"

# What changed architecturally since main?
/visual-vibes drift . --base main

# An interactive, deployable canvas of the whole system
/visual-vibes diagram . --renderer react
```

### Sample output — a container view

```mermaid
flowchart LR
  user([User]):::external
  gw[API Gateway<br/>nginx]:::internal
  orders[Orders Service<br/>FastAPI]:::internal
  users[Users Service<br/>FastAPI]:::internal
  db[(Orders DB<br/>PostgreSQL)]:::data
  user -->|HTTPS| gw
  gw -->|REST| orders
  gw -->|REST| users
  orders -->|SQL| db
  orders -.->|lookup user - Inferred| users
  classDef internal fill:#F8FAFC,stroke:#1E3A5F,color:#111827;
  classDef external fill:#F3F4F6,stroke:#94A3B8,color:#111827;
  classDef data fill:#E6FFFA,stroke:#0F766E,color:#111827;
```

The dashed edge is an **inferred** relationship — Visual Vibes never presents a guess as a fact.

---

## Output structure

```text
docs/architecture/
├── README.md                 index, legend, regeneration instructions
├── hld.md                    high-level design
├── lld/                      per-service / bounded-context low-level design
├── adr/                      architecture decision records (+ proposed/)
├── diagrams/
│   ├── sources/{mermaid,drawio,structurizr}/   authoritative editable source
│   ├── rendered/{svg,png,pdf}/                  rendered artifacts
│   └── manifests/                               per-diagram metadata
├── evidence/
│   ├── architecture-model.json    the canonical model
│   └── evidence-ledger.md         every fact → file:line
├── review/                   architecture review, risks, assumptions, unknowns
└── generation-manifest.yaml  how the package was produced + validation results
```

---

## How it stays honest

- **Evidence before visualization** — nothing is drawn without a source or an explicit uncertainty marker.
- **Confidence levels** — `verified` · `corroborated` · *inferred* · _proposed_ · ?unknown, shown in diagrams and docs.
- **Deterministic validation** — model schema, Mermaid parse + render, draw.io structure, link checks, cross-artifact consistency, and a secret scan (which warns **without printing** the secret).
- **No false claims** — if a render can't be visually inspected, it says so instead of pretending.

Run the checks yourself:

```bash
cd visual-vibes && bash tests/run_tests.sh
```

---

## Repository layout

```text
visual-vibes/
├── skills/visual-vibes/       the portable skill (SKILL.md + references + assets + scripts)
├── agents/                    repository-cartographer, architecture-reviewer
├── evals/                     eval cases, trigger cases, rubric
├── tests/                     unit tests + fixtures
├── .claude-plugin/plugin.json plugin wrapper
├── install.sh / uninstall.sh
└── .github/assets/banner.svg  the animated header above
```

---

## Limitations

- draw.io features (official icons, precise layout) require the draw.io MCP or plugin; without them, Visual Vibes falls back to Mermaid with generic semantic shapes.
- Mermaid → SVG/PNG/PDF rendering requires `mmdc`.
- The interactive React canvas requires Node.js + `npm install` in the scaffolded dir; the GitHub Pages deploy requires enabling Pages (Source: GitHub Actions) once.
- Structurizr multi-view generation requires the Structurizr CLI/MCP.
- Discovery quality depends on the repo — sparse or unconventional projects yield more `inferred`/`unknown` markers (by design).
- Visual Vibes reads code and config to build evidence; it does **not** modify your application source unless you explicitly ask.

---

## License

[MIT](LICENSE) © [yash0208](https://github.com/yash0208)

<div align="center"><sub>Built as a Claude Agent Skill · diagrams you can actually trust</sub></div>
