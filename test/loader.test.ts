import { describe, expect, it } from "vitest";

import { getIndex, listManifests, loadVector, loadVectors, pathFor } from "../src/loader.js";
import { MANIFESTS } from "../src/manifest.js";

describe("manifest catalogue", () => {
  it("exposes 4 valid + 4 dirty + 2 shape vectors at v0.1", () => {
    expect(MANIFESTS.filter((m) => m.category === "valid")).toHaveLength(4);
    expect(MANIFESTS.filter((m) => m.category === "dirty")).toHaveLength(4);
    expect(MANIFESTS.filter((m) => m.category === "shape")).toHaveLength(2);
  });

  it("every dirty vector lists at least one expectedFindings entry", () => {
    for (const m of MANIFESTS.filter((x) => x.category === "dirty")) {
      expect(m.expectedFindings ?? []).not.toHaveLength(0);
    }
  });

  it("getIndex returns version + timestamp + every manifest", () => {
    const idx = getIndex();
    expect(idx.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(idx.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(idx.vectors).toHaveLength(MANIFESTS.length);
  });

  it("pathFor maps id + category to vectors/<category>/<id>.json", () => {
    const m = MANIFESTS.find((x) => x.id === "root-approved");
    expect(m).toBeDefined();
    expect(pathFor(m!)).toMatch(/vectors[\\/]valid[\\/]root-approved\.json$/);
  });
});

describe("listManifests filters", () => {
  it("filters by category", () => {
    expect(listManifests({ category: "valid" }).every((m) => m.category === "valid")).toBe(true);
    expect(listManifests({ category: "dirty" }).every((m) => m.category === "dirty")).toBe(true);
  });

  it("filters by expected finding code", () => {
    const r = listManifests({ expects: "malformed-prompt-hash" });
    expect(r.length).toBe(1);
    expect(r[0].id).toBe("malformed-hash");
  });

  it("returns the full set when no filter is supplied", () => {
    expect(listManifests()).toHaveLength(MANIFESTS.length);
  });
});

describe("loadVector / loadVectors", () => {
  it("loadVector returns manifest + a payload with the spec's required shape", () => {
    const v = loadVector<{ provenance_version: string; prompt: { hash: string } }>("root-approved");
    expect(v.manifest.id).toBe("root-approved");
    expect(v.payload.provenance_version).toBe("0.1");
    expect(v.payload.prompt.hash).toMatch(/^sha256:[0-9a-f]{64}$/);
  });

  it("loadVector throws on unknown id", () => {
    expect(() => loadVector("does-not-exist")).toThrow(/unknown vector id/);
  });

  it("loadVectors returns every manifest with payload", () => {
    const all = loadVectors();
    expect(all).toHaveLength(MANIFESTS.length);
    for (const v of all) expect(v.payload).toBeDefined();
  });

  it("loadVectors honors filter", () => {
    expect(loadVectors({ category: "shape" })).toHaveLength(2);
  });
});

describe("vector payload sanity", () => {
  it("dirty/malformed-hash actually has a non-conforming hash", () => {
    const v = loadVector<{ prompt: { hash: string } }>("malformed-hash");
    expect(v.payload.prompt.hash).not.toMatch(/^sha256:[0-9a-f]{64}$/);
  });

  it("dirty/malformed-id has a non-conforming id", () => {
    const v = loadVector<{ prompt: { id: string } }>("malformed-id");
    expect(v.payload.prompt.id).not.toMatch(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/);
  });

  it("dirty/deprecated-without-deprecation is deprecated but has no deprecation block", () => {
    const v = loadVector<{ approval: { state: string }; deprecation?: unknown }>("deprecated-without-deprecation");
    expect(v.payload.approval.state).toBe("deprecated");
    expect(v.payload.deprecation).toBeUndefined();
  });

  it("dirty/malformed-parent-ref uses '-' instead of '@'", () => {
    const v = loadVector<{ lineage: { parent: string } }>("malformed-parent-ref");
    expect(v.payload.lineage.parent).not.toMatch(/@/);
  });

  it("shape/with-all-optional populates intent + evaluations + lineage + reviewers", () => {
    const v = loadVector<{ intent?: unknown; evaluations?: unknown[]; lineage: { parent?: string } }>("with-all-optional");
    expect(v.payload.intent).toBeDefined();
    expect((v.payload.evaluations ?? []).length).toBeGreaterThan(1);
    expect(v.payload.lineage.parent).toBeDefined();
  });

  it("shape/minimal-required only has spec-required fields and one optional", () => {
    const v = loadVector<{ provenance_version: string; deprecation?: unknown; evaluations?: unknown }>("minimal-required");
    expect(v.payload.provenance_version).toBe("0.1");
    expect(v.payload.deprecation).toBeUndefined();
    expect(v.payload.evaluations).toBeUndefined();
  });
});
