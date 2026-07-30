# Examples

Worked invocations. `/visual-vibes` is the skill; the first token is the mode.

## Full package (existing repo, as-is)
```
/visual-vibes full . --state as-is --renderer auto
```
→ Discovers repo, builds canonical model, writes `docs/architecture/` with HLD,
LLD, C4 + sequence + deployment diagrams, evidence ledger, review. Reports
grounding coverage.

## One diagram
```
/visual-vibes diagram --type sequence "checkout payment authorization"
/visual-vibes diagram --type erd services/catalog
/visual-vibes diagram --type deployment . --renderer drawio
```

## Update after code changes
```
/visual-vibes update .
```
→ Reloads existing model, re-discovers, regenerates only affected diagrams/sections.

## Explain (answer a question, grounded)
```
/visual-vibes explain "how does auth flow from the gateway to the user service?"
```
→ Answers with `file:line` citations + one inline Mermaid sequence diagram.

## HLD / LLD only
```
/visual-vibes hld services/payments --renderer both
/visual-vibes lld packages/authorization
```

## Review (code vs docs vs diagrams)
```
/visual-vibes review . --against-code
```

## Drift (base vs current)
```
/visual-vibes drift . --base main
```

## Proposal (no code yet)
```
/visual-vibes proposal requirements/platform-brief.md --state to-be
```
→ Requirements = evidence; elements marked `proposed`; alternatives + proposed ADRs.

## Minimal inline Mermaid example (with visual language applied)
```mermaid
flowchart LR
  user([User]):::external
  api[API Gateway]:::internal
  svc[Orders Service]:::internal
  db[(Orders DB)]:::data
  bus{{Event Bus}}:::async
  user -->|HTTPS| api
  api -->|REST| svc
  svc -->|SQL| db
  svc -.->|OrderPlaced event| bus
  classDef internal fill:#F8FAFC,stroke:#1E3A5F,color:#111827;
  classDef external fill:#F3F4F6,stroke:#94A3B8,color:#111827;
  classDef data fill:#E6FFFA,stroke:#0F766E,color:#111827;
  classDef async fill:#F5F3FF,stroke:#6D28D9,color:#111827;
```
