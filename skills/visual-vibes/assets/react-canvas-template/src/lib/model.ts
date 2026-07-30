// Types for the visual-vibes canonical architecture model (subset consumed by
// the React Flow canvas). Kept in sync with assets/architecture-model.schema.json.

export type Confidence =
  | "verified"
  | "corroborated"
  | "inferred"
  | "proposed"
  | "unknown";

export type C4Level = "context" | "container" | "component" | "code";

export type ElementRole =
  | "entry"
  | "gateway"
  | "processor"
  | "datastore"
  | "notifier"
  | "scheduler"
  | "external";

export type ArchLayer =
  | "presentation"
  | "logic"
  | "data"
  | "infra"
  | "external";

export interface Evidence {
  id: string;
  path: string;
  lines?: string;
  symbol?: string;
  type?: string;
  claim?: string;
  commit?: string;
}

export interface ModelElement {
  id: string;
  name: string;
  description?: string;
  kind: string; // system | container | component | database | queue | cache | external | actor | ...
  c4Level?: C4Level;
  technology?: string;
  responsibilities?: string[];
  owner?: string;
  parentBoundary?: string;
  deployment?: string;
  trustZone?: string;
  dataClassification?: string;
  lifecycle?: "current" | "proposed" | "deprecated" | "planned";
  tags?: string[];
  evidenceIds?: string[];
  confidence?: Confidence;
  // Semantic fields for system-grade diagrams
  role?: ElementRole;
  layer?: ArchLayer;
  flowOrder?: number;       // 1 = first touched in primary user journey
  criticalPath?: boolean;   // on the hot path (drives visual emphasis)
  designRationale?: string; // one sentence: why does this unit exist separately?
  hldGroup?: string;        // parent HLD capability id (LLD elements only)
}

export interface ModelRelationship {
  id: string;
  sourceId: string;
  destId: string;
  description?: string;
  direction?: string;
  protocol?: string;
  port?: number | string;
  async?: boolean;
  payload?: string;
  authn?: string;
  authz?: string;
  encryption?: string;
  evidenceIds?: string[];
  confidence?: Confidence;
}

export interface Scenario {
  id: string;
  name: string;
  actors?: string[];
  // ordered list of relationship ids or {sourceId,destId} steps
  interactions?: Array<{ relationshipId?: string; sourceId?: string; destId?: string; label?: string }>;
}

export interface ArchitectureModel {
  metadata: {
    schemaVersion?: string;
    repo?: string;
    branch?: string;
    commit?: string;
    generatedAt?: string;
    state?: "as-is" | "to-be" | "both";
    scope?: string;
  };
  evidence?: Evidence[];
  elements: ModelElement[];
  relationships?: ModelRelationship[];
  scenarios?: Scenario[];
  unknowns?: Array<{ question: string; whyItMatters?: string }>;
}
