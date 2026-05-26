import type { VectorIndex, VectorManifest } from "./types.js";

/** Static manifest for every vector shipped in the corpus (v0.1). */
export const MANIFESTS: VectorManifest[] = [
  // ─── valid ────────────────────────────────────────────────────────────────
  {
    id: "root-approved",
    category: "valid",
    description: "Approved root prompt (no parent) with one passing evaluation.",
    notes: "The minimal-but-realistic approved document."
  },
  {
    id: "child-patch",
    category: "valid",
    description: "v1.1 derived from v1.0 via `derivation: patch` with a change_summary.",
    notes: "Exercises the lineage block."
  },
  {
    id: "draft",
    category: "valid",
    description: "Newly-created draft prompt — no evaluations or approvals yet."
  },
  {
    id: "deprecated-with-block",
    category: "valid",
    description: "Deprecated prompt with the deprecation block populated (reason + replaced_by)."
  },

  // ─── dirty ────────────────────────────────────────────────────────────────
  {
    id: "malformed-hash",
    category: "dirty",
    description: "prompt.hash is not the `sha256:<64-hex>` form required by the spec.",
    expectedFindings: ["malformed-prompt-hash"]
  },
  {
    id: "malformed-id",
    category: "dirty",
    description: "prompt.id contains spaces and special chars (must match ^[a-z0-9][a-z0-9-]*[a-z0-9]$).",
    expectedFindings: ["malformed-prompt-id"]
  },
  {
    id: "deprecated-without-deprecation",
    category: "dirty",
    description: "approval.state is `deprecated` but the `deprecation` block is absent (the spec's allOf clause requires it).",
    expectedFindings: ["deprecated-without-deprecation-block"]
  },
  {
    id: "malformed-parent-ref",
    category: "dirty",
    description: "lineage.parent uses `-` instead of `@` between id and version (must match `^<id>@<semver>$`).",
    expectedFindings: ["malformed-parent-reference"]
  },

  // ─── shape ────────────────────────────────────────────────────────────────
  {
    id: "with-all-optional",
    category: "shape",
    description: "Every optional block populated: lineage, intent, evaluations[2], full authorship with reviewers, approval reason.",
    notes: "Stress-tests consumers that walk optional sections."
  },
  {
    id: "minimal-required",
    category: "shape",
    description: "Only the spec's required fields. No lineage parent, no evaluations, no deprecation.",
    notes: "Floor for what conformant docs can look like."
  }
];

export const INDEX: VectorIndex = {
  version: "0.1.0",
  generatedAt: "2026-05-27T00:00:00Z",
  vectors: MANIFESTS
};
