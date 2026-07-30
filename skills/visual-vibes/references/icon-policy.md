# Icon Policy

Correctness over visual novelty.

1. Use **current official** provider icons only for real provider-managed services
   (e.g. an actual AWS S3 bucket, Azure Blob, GCP Pub/Sub).
2. Put the **exact service/product name** beside every provider icon.
3. Never crop, flip, rotate, stretch, distort, or recolor official icons
   (unless the provider explicitly permits recoloring).
4. Never use a provider icon to represent an internal application.
5. Never use logos as decoration.
6. Use **neutral shapes** for internal services, libraries, and modules.
7. Use semantic generic shapes (server, process, database, queue, cache, storage,
   user, external system) when no verified icon exists.
8. Store icon provenance (library + shape id) in the diagram manifest.
9. When an exact icon can't be verified, fall back to a generic semantic shape.

## Where icons come from
- **draw.io**: use `search_shapes` (if the detected integration exposes it) against
  AWS/Azure/GCP/Kubernetes/Cisco/UML/BPMN libraries; use the returned style.
- **Mermaid architecture diagrams**: registered Iconify packs *only if* the
  environment supports them; otherwise generic shapes. Diagrams must read fine
  without icons.

## Refresh note
Vendor icon sets get refreshed and legacy third-party libraries drift. Prefer the
provider's current official architecture icon package. In `review` mode, flag
stale provider icons or outdated service names.
