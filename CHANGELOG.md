# Changelog

## v0.1.0 — 2026-05-27

- Initial release: curated conformance corpus for prompt-provenance-spec v0.1.
- 10 vectors across 3 categories — 4 valid (root-approved, child-patch, draft, deprecated-with-block), 4 dirty (malformed-hash, malformed-id, deprecated-without-deprecation, malformed-parent-ref), 2 shape (with-all-optional, minimal-required).
- Library API: `getIndex()`, `listManifests(filter?)`, `loadVector(id)`, `loadVectors(filter?)`, `pathFor(manifest)`. Filter by `category` and/or `expects` (FindingCode).
- Drop-in regression target for `prompt-provenance-stamp`, `prompt-provenance-graph`, `kg-validate-action`, and any future prompt-provenance validator.
- Mirrors the `otel-genai-test-vectors` corpus pattern for the prompt-provenance side.
- Node 20/22 CI (lint, typecheck, coverage, build, demo, `npm audit`), AGPL-3.0-or-later, Dependabot.
