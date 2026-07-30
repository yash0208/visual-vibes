# Review Rubric

Self-check generated output against this before reporting done. In `review` mode,
apply it to the target repo's existing artifacts.

## Grounding
- [ ] % of elements with evidence stated explicitly.
- [ ] % of relationships with evidence stated explicitly.
- [ ] Inferred / unknown elements listed, not hidden.
- [ ] No invented components, protocols, datastores, cloud services, or controls.

## Correctness
- [ ] Relationship endpoints exist in the model.
- [ ] Protocols/ports only stated when verified.
- [ ] Deployment mappings reference existing elements.
- [ ] Security controls claimed only when verified.

## Structure & separation
- [ ] HLD and LLD are separate and correctly scoped.
- [ ] As-is and to-be never mixed without labels.
- [ ] Proposed decisions never labeled accepted.
- [ ] Diagram selection fits the question/audience (no giant catch-all diagram).

## Rendering & validation
- [ ] Every `.mmd` parses (`validate_mermaid.mjs`).
- [ ] Every `.mmd` renders when `mmdc` present (`render_mermaid.sh`).
- [ ] Every `.drawio` is well-formed + semantically valid (`validate_drawio.py`).
- [ ] Local links valid (`check_links.py`).
- [ ] Model validates (`validate_model.py`).
- [ ] Cross-artifact consistency passes (`check_consistency.py`).

## Visual QA
- [ ] Rendered and inspected for overlap, clipped text, illegible labels,
      disconnected edges, excessive crossings, inconsistent shapes/colors,
      oversized empty canvas, legend/title/metadata placement, grayscale legibility.
- [ ] If inspection unavailable: say "render passed, visual inspection not
      available" — do **not** claim a visual QA pass.

## Privacy
- [ ] No real secret in any generated artifact.
- [ ] Suspicious content warned about without printing the secret.

## Honesty
- [ ] Limitations stated.
- [ ] Unknowns / assumptions surfaced and actionable.
- [ ] No claim of work done that wasn't (no placeholders passed off as complete).

## Review-mode findings
Rank by impact × confidence, each with evidence references. Look for:
contradictions between code/IaC/docs/diagrams; missing views; coupling & unclear
ownership; undocumented external deps; security/operational gaps; stale provider
icons or service names; inconsistent terminology. Don't auto-rewrite accepted ADRs.
