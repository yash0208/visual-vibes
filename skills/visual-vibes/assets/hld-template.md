# High-Level Design — {{SYSTEM_NAME}}

> State: {{as-is | to-be}} · Commit: `{{COMMIT}}` · Generated: {{DATE}} · Model: `evidence/architecture-model.json`
> Confidence legend: **V**erified · **C**orroborated · *Inferred* · _Proposed_ · ?Unknown

## 1. Executive summary
{{2–4 sentences: what the system does, for whom, and the shape of the architecture.}}

## 2. Purpose & business context
{{Why the system exists; the business capability it serves.}}

## 3. Scope & non-goals
- In scope: …
- Out of scope / non-goals: …

## 4. Stakeholders & concerns
| Stakeholder | Primary concern |
|-------------|-----------------|
| … | … |

## 5. Architecture drivers & quality requirements
{{Measurable quality scenarios: availability, latency, throughput, security, cost.}}

## 6. Constraints
{{Technical, organizational, regulatory constraints — with evidence.}}

## 7. System context
{{C4 context diagram: system boundary, people, external systems.}}
![System Context](diagrams/rendered/svg/context.svg)

## 8. Solution strategy
{{Key strategic decisions and patterns that shape the architecture.}}

## 9. Container / logical architecture
{{C4 container diagram: apps, services, datastores, major runtime units.}}
![Containers](diagrams/rendered/svg/containers.svg)

## 10. Major runtime scenarios
{{One or two key sequences.}}
![Key sequence](diagrams/rendered/svg/sequence-primary.svg)

## 11. Data architecture (high level)
{{Major data stores, flows, ownership, classification.}}

## 12. Integration architecture
{{External integrations, APIs, events.}}

## 13. Deployment & infrastructure
{{Deployment topology; environments; regions; scaling.}}
![Deployment](diagrams/rendered/svg/deployment.svg)

## 14. Security & trust boundaries
{{Trust zones, authn/authz boundaries, sensitive flows. Link to threat model.}}

## 15. Reliability, performance & operations
{{Availability targets, failure domains, scalability strategy, operational model.}}

## 16. Key architecture decisions
{{Link to ADRs. Never mark proposed decisions as accepted.}}

## 17. Risks, constraints & trade-offs
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| … | … | … | … |

## 18. Migration / rollout (if relevant)
{{As-is → transition → to-be.}}

## 19. Assumptions & unresolved questions
{{From model.unknowns — actionable, with recommended owners.}}

## 20. Traceability
Grounding: elements {{X}}% · relationships {{Y}}% · unknowns {{N}}. See `evidence/evidence-ledger.md`.
