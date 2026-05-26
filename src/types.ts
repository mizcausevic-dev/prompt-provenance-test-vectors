// Conformance test vectors for prompt-provenance-spec v0.1 consumers.
// Each vector is a self-contained JSON document + a declarative manifest
// describing what it represents.

export type VectorCategory = "valid" | "dirty" | "shape";

/** Diagnostic codes a consumer (validator / stamper / graph builder) might emit. */
export type FindingCode =
  | "missing-provenance-version"
  | "wrong-provenance-version"
  | "missing-prompt"
  | "missing-prompt-hash"
  | "malformed-prompt-hash"
  | "missing-prompt-id"
  | "malformed-prompt-id"
  | "missing-prompt-version"
  | "malformed-prompt-version"
  | "missing-authorship"
  | "missing-created-at"
  | "malformed-created-at"
  | "missing-approval"
  | "malformed-approval-state"
  | "deprecated-without-deprecation-block"
  | "malformed-parent-reference"
  | "approval-without-evaluations"
  | "evaluation-missing-result-uri";

export interface VectorManifest {
  id: string;
  category: VectorCategory;
  description: string;
  notes?: string;
  /** For `dirty` vectors: which rule violations a validator should emit. */
  expectedFindings?: FindingCode[];
}

export interface LoadedVector<T = unknown> {
  manifest: VectorManifest;
  payload: T;
}

export interface VectorIndex {
  version: string;
  generatedAt: string;
  vectors: VectorManifest[];
}
