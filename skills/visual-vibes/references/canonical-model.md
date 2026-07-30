# Canonical Architecture Model

One source of truth. Every diagram is a *view* of this model; every element and
relationship carries stable IDs, evidence, and confidence. Validate with
`scripts/validate_model.py` against `assets/architecture-model.schema.json`.

## Confidence values
- `verified` — directly proven by authoritative code/config/schema/IaC.
- `corroborated` — supported by ≥2 independent pieces of evidence.
- `inferred` — reasonable interpretation, not directly proven. Draw dashed + label `Inferred`.
- `proposed` — future-state design (to-be only).
- `unknown` — important but undetermined; record in `unknowns`.

## Evidence ledger
Each entry: stable `id` (e.g. `E-0001`), repo-relative `path`, `lines`/`symbol`
range, `type` (`code|config|iac|api|schema|test|doc|requirement`), short `claim`,
`commit`, optional `notes`.

## Model sections (see JSON Schema for exact fields)
- **metadata** — schemaVersion, skillVersion, repo, branch, commit, generatedAt, mode, state, scope.
- **elements** — id, name, description, kind, c4Level (`context|container|component|code`), technology, responsibilities, owner/context, parentBoundary, deployment, trustZone, dataClassification, lifecycle, tags, evidenceIds, confidence.
- **relationships** — id, sourceId, destId, description, direction, protocol, port, sync/async, payload, authn, authz, encryption, timeout, retry, idempotency, evidenceIds, confidence.
- **dataEntities** — id, name, owningComponent, storage, classification, retention, producers, consumers, evidenceIds, confidence.
- **scenarios** — id, name, actors, ordered interactions, happy/alt/failure paths, evidenceIds, confidence.
- **deployment** — environments, regions, accounts, networks, clusters, namespaces, nodes, replicas, scaling, element mappings, evidenceIds, confidence.
- **decisions (ADRs)** — id, status, context, options, decision, rationale, consequences, evidenceIds.
- **risks** — id, description, likelihood, impact, mitigation, owner, evidenceIds.
- **unknowns** — question, whyItMatters, impactedArtifacts, recommendedOwner.

## Invariants (enforced by validate_model.py)
- IDs unique within their collection.
- Every relationship `sourceId`/`destId` refers to an existing element.
- Every `parentBoundary` refers to an existing element.
- Every `evidenceIds` entry exists in the ledger.
- `confidence` is one of the five allowed values.
- Deployment mappings reference existing elements.
