# Evidence-First Workflow Design

**Goal:** Force Claude to read actual environment files before thinking about the system, so every diagram element traces to a real file rather than training-data memory.

**Problem:** The existing workflow sends Claude from file-path discovery directly into mental model construction. Claude has file names but not component knowledge at that point, so it falls back to hallucinated stack assumptions. The result: diagrams that look plausible but invent services, frameworks, and connections that don't exist in the repo.

**Solution:** Insert a mandatory Environment Scan phase between Discover and Build. The scan produces a Component Registry — a structured list of verified components with source files as evidence. The mental model steps then operate on this registry, not on memory.

---

## New Workflow Order

```
1. Discover (git inventory — file paths only)
2. Read intent (READMEs, docs, ADRs)
3. Environment Scan → Component Registry   ← NEW, mandatory
4. Build canonical model (mental model on top of registry)
5. Select diagrams
6. Choose renderer
7. Render + validate
8. Write docs
9. Cross-check
10. Report grounding
```

---

## Environment Scan — Required Reads

Read whichever of these exist. Record each finding in the Component Registry.

| Category | Files to read |
|----------|--------------|
| Dependency manifests | `package.json`, `requirements.txt`, `go.mod`, `Cargo.toml`, `pyproject.toml`, `pom.xml`, `build.gradle` |
| Infrastructure | `docker-compose*.yml`, `Dockerfile*`, `*.tf`, `k8s/`, `helm/`, `infra/` |
| Config / env | `.env.example`, `.env.sample`, `.env.test`, `config/`, `src/config.*` |
| Entry points | `main.*`, `index.*`, `app.*`, `server.*`, `cmd/` |
| Service dirs | `services/`, `packages/`, `apps/`, `modules/` |
| API contracts | `openapi.yaml`, `schema.graphql`, `*.proto` |

---

## Component Registry Format

After reading each file, Claude writes a structured block:

```
COMPONENT REGISTRY
==================
[source: package.json]
  framework: Next.js 14 (app router)
  runtime: Node.js
  key deps: Prisma (ORM), Redis (cache), BullMQ (queue), Stripe (payments)

[source: docker-compose.yml]
  services: postgres:15, redis:7, app (port 3000), worker (no port)
  volumes: postgres_data, redis_data

[source: .env.example]
  external: STRIPE_SECRET_KEY, SENDGRID_API_KEY, CLERK_SECRET_KEY
  infra: DATABASE_URL, REDIS_URL

[source: src/app/api/]
  routes: /api/orders, /api/products, /api/webhooks/stripe

[source: src/workers/]
  workers: email-worker.ts, fulfillment-worker.ts

COMPONENT REGISTRY COMPLETE — N components found, M invented (target: 0 invented)
```

The final line is a grounding assertion Claude must write before proceeding.

---

## Mental Model — Registry-Grounded Rules

Every step of the 5-step mental model now operates on the registry:

- **Step 1 (System story):** Name only actors/flows found in the registry.
- **Step 2 (HLD decomposition):** Each capability maps to ≥1 registry entry. `designRationale` explains why it's a separate unit based on what was read — not inferred.
- **Step 3 (Critical path):** Trace the path through registry-verified components only.
- **Step 4 (LLD explosion):** Each implementation element cites its registry source file as `evidenceIds`.
- **Step 5 (Scale coherence check):** Also verify every HLD capability has a registry source. If not, downgrade confidence to `inferred`.

**Hard rule:** No `ModelElement` may be added whose source cannot be traced to a Component Registry entry. Elements not found in any file must be marked `confidence: "inferred"` with the assumption stated in `designRationale`.
