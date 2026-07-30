# PR integration

The skill can run as a one-shot generator, but architecture artifacts live
longest when they evolve *with the code* through pull requests. This reference
defines how visual-vibes behaves when it runs against a repo that already has
diagrams, or when the user is working on a branch / mentions a PR.

## When to ask

At the start of a run, detect whether this is a fresh generation or an update:

- `docs/architecture/` (or the target `--out`) already exists, **or**
- the current branch is not the default branch, **or**
- the user's request mentions a PR, review, or "update the diagram".

If any of these hold, **ask the user** (one question, offer both):

> This repo already has architecture docs. Do you want me to **create a new
> diagram set** or **update the existing one in a PR**?

Options:
1. **Update in a PR (recommended when docs exist)** — branch, regenerate only
   what changed, open/update a PR.
2. **Create fresh** — regenerate the full set (may produce a large diff).

Respect an explicit choice in `$ARGUMENTS` (e.g. the user already said "update")
and skip the question.

## Update-in-PR workflow

1. **Branch.** If not already on a feature branch, create one:
   `git checkout -b docs/architecture-update`. Never commit generated docs
   straight to the default branch.
2. **Re-derive the model.** Reload the existing
   `docs/architecture/evidence/architecture-model.json`, re-run discovery, and
   diff. Preserve stable element/relationship IDs so diagrams stay comparable.
3. **Regenerate only what changed.** Update the model, then re-render only the
   affected Mermaid/draw.io diagrams. For the React canvas, run the scaffold
   with `--keep-app` so only `public/model.json` changes — this keeps the diff
   to the data file and avoids touching app code.
4. **Validate.** `validate_model.py`, `validate_mermaid.mjs`,
   `check_consistency.py`, `check_links.py` — same gates as a full run.
5. **Commit narrowly.** Stage only the architecture files you changed
   (`git add docs/architecture/...`). Never `git add -A`. Never stage
   `node_modules/`, `dist/`, or `.env`.
6. **Open/update the PR.** Use `gh pr create` (or `gh pr edit` if one exists)
   with a short summary of the **architecture delta**: what elements/
   relationships were added/removed/reclassified, and which diagrams changed.
   Include the confidence/grounding summary. Do not push or open a PR without
   the user's go-ahead — confirm first.

## What NOT to do

- **Never modify application source** to make a diagram look tidier. The model
  reflects the code; the code is not edited to fit the model.
- **Never force-push or amend** published commits unless the user asks.
- **Never commit secrets.** Scan the model before it lands in `public/model.json`
  — it ships to the browser verbatim on a deployed canvas.
- **Don't produce a giant diff.** Prefer `--keep-app` and per-diagram
  regeneration over rewriting the whole `docs/architecture/` tree on an update.

## GitHub Pages deploy

Offer to add `.github/workflows/deploy-canvas.yml` (builds the React canvas and
publishes `dist/` to Pages on push to the default branch). The user must enable
it once: repo **Settings → Pages → Source: GitHub Actions**. On confidential
repos, do **not** enable Pages — keep the canvas local. After the first deploy,
the canvas is available at `https://<user>.github.io/<repo>/`.

The workflow only rebuilds when files under the canvas dir change (path filter),
so ordinary code PRs don't trigger a rebuild. When a PR updates the model, the
merged change redeploys the canvas automatically.
