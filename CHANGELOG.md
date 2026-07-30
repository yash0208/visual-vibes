# Changelog

All notable changes to visual-vibes are documented here.
Format loosely follows Keep a Changelog; versions follow SemVer.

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
