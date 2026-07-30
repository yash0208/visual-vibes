# Codebase Discovery

Perform discovery in this order. Prefer `git ls-files` over filesystem walks;
fall back to `scripts/repo_inventory.py`. Skip `node_modules`, `dist`, `build`,
`vendor`, `.venv`, `target`, `.git`, lockfiles, and binaries.

## A. Repository identity
- Repo root (`git rev-parse --show-toplevel`).
- Name, current branch (`git branch --show-current`), commit (`git rev-parse HEAD`).
- Dirty working tree? (`git status --porcelain`).
- Detect monorepo workspaces (pnpm/yarn/npm workspaces, Nx, Turborepo, Cargo workspaces, Go modules, Maven/Gradle multi-module) and nested repos.

## B. Read existing intent
READMEs, `docs/`, ADRs, design proposals, runbooks, API docs, `CODEOWNERS`,
deployment docs. Evidence — but verify against implementation.

## C. Technology & structure
Language/package manifests (`package.json`, `pyproject.toml`, `go.mod`, `pom.xml`,
`Cargo.toml`, `*.csproj`, `Gemfile`), build systems, workspace defs, entry points,
modules/service boundaries, DI/composition roots, framework config, public/internal interfaces.

## D. Runtime interfaces
REST/OpenAPI, GraphQL schemas + resolvers, gRPC/protobuf, WebSocket/streaming,
CLI commands, scheduled jobs, webhooks, message producers/consumers, queues/topics/event schemas, third-party integrations.

## E. Data architecture
DB models, migrations, ORM config, schemas, caches, object storage, search
indexes, data pipelines, analytics stores, retention/classification hints.

## F. Infrastructure & deployment
Dockerfiles, Compose, Terraform, CloudFormation, Bicep/ARM, Pulumi, K8s manifests,
Helm, serverless config, reverse proxies, service meshes, load balancers, network/security-group config, per-env deployment.

## G. Cross-cutting concerns
AuthN/AuthZ, session/token mgmt, encryption, secrets integration, logging,
metrics, tracing, alerting, error handling, retry/timeout, circuit breakers,
rate limiting, caching, feature flags, config, multi-tenancy, i18n, compliance behavior.

## H. Delivery & quality
CI/CD workflows, tests, static analysis, dependency/security scanning, release
workflows, migration workflows, rollback mechanisms.

## Large repos
Divide discovery by bounded context or service. Aggregate into **one** model —
never emit disconnected per-service summaries.
