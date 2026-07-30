# Visual Language

One coherent, restrained, professional style across all diagrams.

## Typography
- Widely available sans-serif system font.
- Clear hierarchy: title > section label > node title > metadata.
- No text too small to read comfortably at normal viewing size.

## Palette (custom / internal shapes only — never recolor vendor icons)
| Role | Hex |
|------|-----|
| Primary navy | `#1E3A5F` |
| Accent blue | `#2563EB` |
| Canvas | `#FFFFFF` |
| Subtle surface | `#F8FAFC` |
| External / neutral | `#F3F4F6` |
| Border | `#94A3B8` |
| Text | `#111827` |
| Data / storage | `#0F766E` |
| Async / event | `#6D28D9` |
| Security / warning | `#B45309` |
| Risk / error | `#B91C1C` |

## Semantic shapes
- Person/actor → actor shape.
- External system → neutral grey boundary.
- Internal system → primary bordered boundary.
- Application/service → rounded rectangle.
- Process/function → rectangle.
- Database → cylinder.
- Queue/topic/event bus → queue/event symbol.
- Cache → dedicated cache shape or clearly labeled datastore.
- Trust boundary → emphasized dashed boundary.
- Proposed component → blue dashed border.
- Inferred component/relationship → dashed border/line **plus** `Inferred` label.
- Deprecated → muted style **plus** explicit label.
- Risk → warning marker **plus** text (never color alone).

## Layout
- 8px spacing rhythm where the renderer allows.
- Consistent internal padding; align sibling nodes.
- Left→right for request/data movement; top→bottom for decomposition.
- Group by system / bounded context / deployment boundary / trust zone.
- Minimize edge crossings; prefer orthogonal connectors; keep labels off intersections.
- Label direction + purpose; distinguish sync vs async.
- No decorative gradients, heavy shadows, or 3D. Keep whitespace. One question per diagram.

## Accessibility
- Never encode meaning by color alone — pair with text, line style, icon, or pattern.
- Readable contrast; meaningful labels; legend when custom semantics used.
- Must remain understandable in grayscale.

## Mermaid mapping
Use a single `assets/mermaid-config.json`. Apply the palette via `classDef` and a
shared `class` scheme, e.g.:

```
classDef internal fill:#F8FAFC,stroke:#1E3A5F,color:#111827;
classDef external fill:#F3F4F6,stroke:#94A3B8,color:#111827,stroke-dasharray:0;
classDef data fill:#E6FFFA,stroke:#0F766E,color:#111827;
classDef async fill:#F5F3FF,stroke:#6D28D9,color:#111827;
classDef proposed fill:#EFF6FF,stroke:#2563EB,color:#111827,stroke-dasharray:4 3;
classDef inferred stroke-dasharray:4 3,stroke:#94A3B8;
classDef risk fill:#FEF2F2,stroke:#B91C1C,color:#111827;
```

**Mermaid label gotcha:** parentheses, `(`/`)`, and some punctuation inside edge/node
labels break the parser. Avoid `(Inferred)` in a label — use `- Inferred`, or wrap the
whole label in quotes: `id -->|"lookup (inferred)"| other`. `validate_mermaid.mjs`'s
fallback won't catch this, but `mmdc` render will — so always render when `mmdc` is present.
