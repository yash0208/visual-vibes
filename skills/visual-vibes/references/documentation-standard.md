# Documentation Standard

arc42-inspired, trimmed to the size of the system. Omit or explicitly mark
non-applicable sections. Don't pad with generic advice.

## Full package sections
1. Executive summary
2. Purpose & business context
3. Scope & non-goals
4. Stakeholders & concerns
5. Architecture drivers
6. Functional requirements summary
7. Measurable quality requirements
8. Constraints
9. System context
10. Solution strategy
11. Logical architecture
12. Runtime scenarios
13. Data architecture
14. Integration architecture
15. Deployment & infrastructure
16. Security & privacy
17. Reliability & resilience
18. Performance, scalability & capacity
19. Observability & operations
20. Delivery & release architecture
21. Cross-cutting concepts
22. Architecture decisions (ADRs)
23. Risks & technical debt
24. Assumptions & unresolved questions
25. Glossary
26. Traceability & generation metadata

## HLD emphasis
Purpose; business/technical scope; context + external actors; major systems &
containers; principal tech choices; major data flows; external integrations;
deployment topology; security/trust boundaries; availability & failure domains;
scalability strategy; performance/capacity assumptions; operational model; key
decisions; risks/constraints/trade-offs; migration/rollout when relevant.

**HLD diagrams:** system landscape, C4 context, C4 container, major runtime
sequence, high-level data flow, deployment topology, trust-zone/threat-model DFD,
CI/CD overview, as-is vs to-be transition.

## LLD emphasis
Component/module responsibilities; interfaces & contracts; APIs/events/schemas;
class/package structure where useful; detailed sequences; state transitions;
validation rules; algorithms/pseudocode when material; transactions & consistency;
concurrency; idempotency; caching; error handling; retry/timeout/circuit-breaker;
authn/authz enforcement points; data models & migrations; config; feature flags;
logging/metrics/tracing; deployment config; test strategy; requirement/evidence traceability.

**LLD diagrams:** C4 component, UML component/package, class, ERD, sequence for
critical use cases, state machine, detailed activity, event/topic map, auth flow,
failure/compensation flow.

## Distinguish clearly, always
`verified` vs `corroborated` vs `inferred` vs `proposed` vs `unknown`. Keep as-is
and to-be separate. Never label a proposed decision as accepted.
