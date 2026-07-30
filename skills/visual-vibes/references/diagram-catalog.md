# Diagram Catalog

Choose diagrams by the **question they answer** for a **defined audience**.
Prefer several focused diagrams over one overloaded one.

| Type | Answers | Mermaid | draw.io |
|------|---------|---------|---------|
| C4 landscape | Org-wide system relationships | `flowchart`/`C4Context` | ✓ |
| C4 context | System boundary, people, external systems | `C4Context` | ✓ |
| C4 container | Apps, services, DBs, major runtime units | `C4Container` / `flowchart` | ✓ |
| C4 component | Internal structure of one container | `C4Component` / `flowchart` | ✓ |
| Code / package / class | Implementation structure (only where useful) | `classDiagram` | ✓ |
| Sequence | Ordered interactions for a concrete scenario | `sequenceDiagram` | ✓ |
| Activity / swimlane | Ownership + branching process flow | `flowchart` | ✓ (BPMN) |
| State machine | Lifecycle + valid transitions | `stateDiagram-v2` | ✓ |
| ERD | Persistent entities + relationships | `erDiagram` | ✓ |
| Data flow (DFD) | Data movement, processes, stores, trust boundaries | `flowchart` | ✓ |
| Data lineage | Source → transform → consumer | `flowchart` | ✓ |
| Deployment | Software → runtime infrastructure | `flowchart` | ✓ (cloud icons) |
| Network | Subnets, ingress/egress, routing, trust zones | `flowchart` | ✓ |
| Kubernetes | Clusters, namespaces, workloads, services, ingress | `flowchart` | ✓ (K8s icons) |
| CI/CD | Source → validate → artifacts → envs → release | `flowchart` | ✓ |
| Observability | Telemetry producers → collectors → storage → alerting | `flowchart` | ✓ |
| Threat model | Trust boundaries, attack surface, sensitive flows, controls | `flowchart` | ✓ |
| Migration | Current → transition → target | `flowchart` / `timeline` | ✓ |

## Every diagram must carry
- Diagram ID, clear title, purpose, intended audience, scope.
- Architecture state: `as-is` or `to-be` (never mix unlabeled).
- Legend when notation isn't self-evident.
- Repo commit / model version stamp.
- Editable source file + rendered output.
- Link to related documentation.
- Confidence markers for inferred/proposed content.

## Anti-patterns
- One giant "whole system" diagram. Split by concern.
- Class diagram for every class. Only where structure communicates something.
- Icon-only nodes with no label.
- Meaning conveyed by color alone.
