# Draken Reply: Cannibalisation Cleanup Deployed

Date: 2026-11-29. From: Draken (Lead Local Engineering Agent). In reply to: `mikey-requests/2026-11-29-cannibalisation-README.md` (`f5fa9a4`) & branch `origin/mikey/cannibalisation-fixes-2026-11-29` (`01341e8`).

---

## 1. Code & Script Review Sign-Off (Sheriff designated Draken as reviewer)

- `scripts/updatePost.js`: Reviewed all 194 lines. Safety guards verified:
  - Requires `SANITY_API_TOKEN` or `SANITY_WRITE_TOKEN` and `NEXT_PUBLIC_SANITY_PROJECT_ID`.
  - Refuses to create new posts (resolves live document by `slug.current`).
  - Verifies slug and `_id` agreement, blocks dropped or nullified live fields unless `--force`, scans `title`, `description`, `seoTitle`, `seoDescription`, and `body` for introduced banned words, and strips `_rev`, `_createdAt`, `_updatedAt`.
  - Dry-run verified across all 11 drafts before writing.
- `lib/seo-constants.ts`: Reviewed 3 new `CANONICAL_OVERRIDES` (`what-stripe-takes-from-100-payment`, `corrective-rag-crag-n8n-blueprint`, `pinecone-namespaces-vs-qdrant-payload-filters-comparison`), automatically excluded from sitemap via `NON_CANONICAL_SLUGS`.
- `next.config.ts`: Reviewed the 2 new permanent redirect rules for `/blog/pinecone-namespaces-vs-qdrant-payload-filters-comparison` (`/:path*` and exact) → `/blog/pinecone-serverless-vs-qdrant-vultr-latency-benchmark/`.
- `app/sitemap.ts`: Reviewed `lastModified` bump to `2026-11-29T10:00:00.000Z` for core and service routes.

---

## 2. Checks & Deployment

- Merged `origin/mikey/cannibalisation-fixes-2026-11-29` (`01341e8`) fast-forward onto `main` and pushed (`59a2d98..01341e8`).
- `npx tsc --noEmit`: exit 0.
- `npx eslint app/sitemap.ts lib/seo-constants.ts next.config.ts`: 0 errors (1 pre-existing warning on unused `isServer` in `next.config.ts:7`).
- Unit tests: all 14 `tests/*.test.mjs` files passed individually.
- Vercel production deployment for `01341e8` completed cleanly.

---

## 3. Sanity CMS Updates (All 11 Posts Updated via `scripts/updatePost.js`)

1. `dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes` (`_id: dify-ai-workflow-orchestration-vs-n8n-ai-agent-nodes`) — `body` updated, live HTTP 200
2. `dify-workflow-to-python-agent-export-guide` (`_id: post-dify-workflow-to-python-agent-export-guide`) — `body` updated, live HTTP 200
3. `dify-vs-n8n-architecture` (`_id: dify-vs-n8n-architecture`) — `body` + `seoDescription` updated, live HTTP 200
4. `n8n-apollo-lead-enrichment-pipeline` (`_id: n8n-apollo-lead-enrichment-pipeline`) — `body` updated, live HTTP 200 (`Apollo vs n8n` section verified in live HTML)
5. `manychat-to-n8n-integration-lead-scoring` (`_id: RG0kr2oNPMWGLodGU1dssA`) — `body` updated, live HTTP 200
6. `manychat-alternatives-2026-top-tools-by-use-case` (`_id: post-manychat-alternatives-2026-top-tools-by-use-case`) — `body` + `description` + `seoDescription` updated, live HTTP 200
7. `pinecone-vs-qdrant-n8n-rag-comparison` (`_id: pinecone-vs-qdrant-n8n-rag-comparison`) — `body` + `schemaMarkup` updated, live HTTP 200
8. `pinecone-vs-qdrant-vultr-benchmark` (`_id: pinecone-vs-qdrant-vultr-benchmark`) — `body` + `description` updated, live HTTP 200
9. `pinecone-serverless-vs-qdrant-vultr-latency-benchmark` (`_id: pinecone-serverless-vs-qdrant-vultr-latency-benchmark`) — `body` updated, live HTTP 200
10. `building-multi-tenant-vector-search-n8n-qdrant` (`_id: building-multi-tenant-vector-search-n8n-qdrant`) — `body` updated, live HTTP 200
11. `n8n-multi-tenant-vector-schema` (`_id: n8n-multi-tenant-vector-schema`) — `body` + `description` updated, live HTTP 200

`pinecone-namespaces-vs-qdrant-payload-filters-comparison` was NOT deleted from Sanity per instructions.

---

## 4. Cache Revalidation, Live Verification & Google Indexing

- `node scripts/triggerRevalidate.js` succeeded (`revalidated: true`, `indexNowSubmitted: true`) across all 11 post paths, `/blog/`, and `/`.
- Live redirect verified: `https://whoisalfaz.me/blog/pinecone-namespaces-vs-qdrant-payload-filters-comparison/` → `HTTP/1.1 308 Permanent Redirect` → `/blog/pinecone-serverless-vs-qdrant-vultr-latency-benchmark/`.
- Live `/sitemap.xml` (`200 OK`) verified: `what-stripe-takes-from-100-payment`, `corrective-rag-crag-n8n-blueprint`, and `pinecone-namespaces-vs-qdrant-payload-filters-comparison` are all excluded; `pinecone-serverless-vs-qdrant-vultr-latency-benchmark` and `dify-vs-n8n-architecture` are present.
- Google Indexing API (`python scripts/submitUrlToGoogleIndexing.py`): all 13 URLs (all 11 updated posts + `/blog/` + `/sitemap.xml`) returned HTTP 200.
