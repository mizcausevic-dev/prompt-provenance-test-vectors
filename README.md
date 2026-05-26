# prompt-provenance-test-vectors

Curated conformance corpus for [`prompt-provenance-spec`](https://github.com/mizcausevic-dev/prompt-provenance-spec) v0.1 consumers. Same shape as [`otel-genai-test-vectors`](https://github.com/mizcausevic-dev/otel-genai-test-vectors) — just for the prompt-provenance side.

> Status: v0.1.0 — 10 vectors across 3 categories. Node 20/22 supported.

## What's in the corpus

| Category | Count | Description |
|---|---|---|
| `valid` | 4 | Spec-conformant docs — a consumer should produce **no** error-severity findings. |
| `dirty` | 4 | Deliberately violates one rule. The manifest pins which `expectedFindings` a validator should emit. |
| `shape` | 2 | Envelope/structure variants — minimal-required-only, and every-optional-populated. |

Each vector is a self-contained JSON document under `vectors/<category>/<id>.json`. The manifest (`src/manifest.ts`) declares what each one represents.

## Library

```ts
import { listManifests, loadVector, loadVectors } from "prompt-provenance-test-vectors";

// Discover what's in the corpus
const dirty = listManifests({ category: "dirty" });

// Load one
const { manifest, payload } = loadVector("malformed-hash");
console.log(manifest.expectedFindings);   // ["malformed-prompt-hash"]

// Sweep — run your validator against every dirty vector
for (const v of loadVectors({ category: "dirty" })) {
  const findings = myValidator(v.payload).map((f) => f.code);
  for (const expected of v.manifest.expectedFindings ?? []) {
    assert(findings.includes(expected), `${v.manifest.id} → expected ${expected}`);
  }
}
```

## Filtering

```ts
listManifests({ expects: "malformed-prompt-hash" });
listManifests({ category: "valid" });
```

## Composes with

- [**`prompt-provenance-spec`**](https://github.com/mizcausevic-dev/prompt-provenance-spec) — the schema these vectors conform to (or deliberately violate).
- [**`prompt-provenance-stamp`**](https://github.com/mizcausevic-dev/prompt-provenance-stamp) — the stamper that writes these documents.
- [**`prompt-provenance-graph`**](https://github.com/mizcausevic-dev/prompt-provenance-graph) — the lineage analyzer that consumes them.
- [**`kg-validate-action`**](https://github.com/mizcausevic-dev/kg-validate-action) — the per-doc validator in CI.

## Develop

```
npm install
npm run lint && npm run typecheck && npm run coverage && npm run build
npm run demo
```

## Adding a vector

1. Drop the JSON under `vectors/<valid|dirty|shape>/<your-id>.json`.
2. Add a manifest entry in `src/manifest.ts` describing what it tests.
3. For `dirty` vectors, list the rule codes a validator should emit in `expectedFindings`.
4. Run `npm run test`.

## License

[AGPL-3.0-or-later](LICENSE)
