# Low-Level Design — {{COMPONENT_OR_SERVICE}}

> State: {{as-is | to-be}} · Commit: `{{COMMIT}}` · Generated: {{DATE}}
> Parent: [HLD](../hld.md) · Model: `../evidence/architecture-model.json`

## 1. Responsibilities & boundaries
{{What this component owns; what it explicitly does not.}}

## 2. Internal structure
{{C4 component / UML component or package diagram.}}
![Components](../diagrams/rendered/svg/{{name}}-components.svg)

## 3. Interfaces & contracts
| Interface | Kind | Direction | Contract / schema | Evidence |
|-----------|------|-----------|-------------------|----------|
| … | REST / gRPC / event / CLI | in / out | … | `path:line` |

## 4. Key sequences
{{Detailed sequence diagrams for critical use cases.}}
![Sequence](../diagrams/rendered/svg/{{name}}-sequence.svg)

## 5. State transitions
{{State machine where a lifecycle exists.}}

## 6. Data model
{{ERD + entities, ownership, migrations.}}
![ERD](../diagrams/rendered/svg/{{name}}-erd.svg)

## 7. Cross-cutting behavior
- Validation rules: …
- Transactions & consistency: …
- Concurrency & idempotency: …
- Caching: …
- Error handling / retry / timeout / circuit breaker: …
- AuthN/AuthZ enforcement points: …
- Config & feature flags: …
- Logging / metrics / tracing: …

## 8. Deployment configuration
{{How this component is packaged and deployed.}}

## 9. Test strategy
{{Unit / integration / contract tests; coverage of critical paths.}}

## 10. Traceability
{{Map each interface/behavior to evidence IDs. Mark inferred/proposed clearly.}}
