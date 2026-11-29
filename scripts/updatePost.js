/**
 * updatePost.js — parameterised Sanity post updater.
 *
 * Updates ONE existing published post from a full draft JSON file.
 * It NEVER creates a post: the slug must already exist in Sanity, and the
 * update targets the live document's real `_id` (resolved by slug).
 *
 * Usage:
 *   node scripts/updatePost.js <slug> <path-to-draft.json> [--dry-run] [--force]
 *
 *   <slug>              post slug, e.g. dify-workflow-to-python-agent-export-guide
 *   <path-to-draft.json> full post JSON (same shape as publishToSanity drafts:
 *                       _type, title, slug, description, date, seoTitle,
 *                       seoDescription, body, image, categories, affiliates)
 *   --dry-run           print what would change, write nothing
 *   --force             allow the update even if the draft drops fields that
 *                       exist on the live post (default: refuse)
 *
 * Env (from .env.local, same as publishToSanity.js):
 *   SANITY_API_TOKEN (or SANITY_WRITE_TOKEN) — write token, held by Draken.
 *   NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET (default production)
 *
 * Safety guards:
 *   1. Refuses to run without a write token.
 *   2. Refuses when the slug does not exist (never creates a post).
 *   3. Refuses when the draft's `_id` disagrees with the live `_id`.
 *   4. Refuses when the draft would drop top-level fields the live post has
 *      (unless --force). A null-valued draft field counts as dropped when
 *      the live value is non-null: createOrReplace would erase it.
 *   5. Refuses when the draft introduces a banned page word that the live
 *      post does not already contain (comprehensive, innovative,
 *      transformative, revolutionary, leverage, utilize, robust, seamless,
 *      holistic, landscape, crucial, pivotal). Checked across title,
 *      description, seoTitle, seoDescription, and body — a banned word
 *      hiding in a metadata field must be caught, not just body text.
 *   6. Strips `_rev`, `_createdAt`, `_updatedAt` before writing.
 *
 * Review status: written 2026-11-29 for the cannibalisation cleanup.
 * Do NOT run until the reviewing coder has reviewed this file.
 */

const { createClient } = require('@sanity/client');
const path = require('path');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const BANNED_WORDS = [
  'comprehensive',
  'innovative',
  'transformative',
  'revolutionary',
  'leverage',
  'utilize',
  'robust',
  'seamless',
  'holistic',
  'landscape',
  'crucial',
  'pivotal',
];

const SYSTEM_FIELDS = ['_rev', '_createdAt', '_updatedAt'];

function fail(message) {
  console.error(`\u274C ${message}`);
  process.exit(1);
}

function main() {
  const args = process.argv.slice(2);
  const slug = args[0];
  const draftPath = args[1];
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');

  if (!slug || !draftPath) {
    fail('Usage: node scripts/updatePost.js <slug> <path-to-draft.json> [--dry-run] [--force]');
  }

  const token = process.env.SANITY_API_TOKEN || process.env.SANITY_WRITE_TOKEN;
  if (!token) {
    fail('No write token: set SANITY_API_TOKEN (or SANITY_WRITE_TOKEN) in .env.local. The token is held by Draken; this script cannot publish without it.');
  }
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!projectId) {
    fail('Missing NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local.');
  }
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';

  let draft;
  try {
    draft = JSON.parse(fs.readFileSync(path.resolve(draftPath), 'utf-8'));
  } catch (error) {
    fail(`Cannot read/parse draft JSON at ${draftPath}: ${error.message}`);
  }

  // Normalise slug shape: accept a string or a {_type:'slug', current} object.
  if (typeof draft.slug === 'string') {
    draft.slug = { _type: 'slug', current: draft.slug };
  }
  if (!draft.slug || draft.slug.current !== slug) {
    fail(`Draft slug (${draft.slug && draft.slug.current}) does not match CLI slug (${slug}). Refusing to update the wrong post.`);
  }
  if (!draft.title || typeof draft.title !== 'string' || !draft.title.trim()) {
    fail('Draft has no title. Refusing to write an untitled post.');
  }
  if (!draft.body || typeof draft.body !== 'string' || !draft.body.trim()) {
    fail('Draft has no body text. Refusing to write an empty post.');
  }

  const client = createClient({
    projectId,
    dataset,
    useCdn: false,
    token,
    apiVersion: '2026-05-13',
  });

  return client
    .fetch(`*[_type == "post" && slug.current == $slug][0]`, { slug })
    .then((live) => {
      if (!live) {
        fail(`No published post with slug "${slug}" in Sanity. This script never creates posts — publish new posts via scripts/publishToSanity.js instead.`);
      }

      // Guard 3: _id must agree with the live document.
      if (draft._id && draft._id !== live._id) {
        fail(`Draft _id (${draft._id}) does not match live _id (${live._id}) for slug "${slug}". Refusing to write to the wrong document.`);
      }

      // Guard 4: warn/refuse when the draft drops fields the live post has.
      // A draft field set to null counts as dropped when the live value is
      // non-null: createOrReplace would erase the live value. (A plain
      // `k in draft` check would miss this — null is a present key.)
      const liveKeys = Object.keys(live).filter((k) => !SYSTEM_FIELDS.includes(k) && k !== '_id' && k !== '_type');
      const dropped = liveKeys.filter(
        (k) => !(k in draft) || (draft[k] === null && live[k] !== null && live[k] !== undefined),
      );
      if (dropped.length > 0) {
        const message = `Draft drops live fields: ${dropped.join(', ')}. A full-document replace would delete them.`;
        if (!force) {
          fail(`${message} Re-run with --force only if that is deliberate.`);
        }
        console.warn(`\u26A0\uFE0F ${message} Proceeding because --force was passed.`);
      }

      // Guard 5: banned words introduced by this draft (not already in live).
      // Scans title + description + seoTitle + seoDescription + body: a
      // banned word hiding in a metadata field must be caught, not just one
      // in the body text.
      const liveText = [live.title, live.description, live.seoTitle, live.seoDescription, live.body]
        .filter(Boolean)
        .join('\n')
        .toLowerCase();
      const draftText = [draft.title, draft.description, draft.seoTitle, draft.seoDescription, draft.body]
        .filter(Boolean)
        .join('\n')
        .toLowerCase();
      const introduced = BANNED_WORDS.filter((w) => draftText.includes(w) && !liveText.includes(w));
      if (introduced.length > 0) {
        fail(`Draft introduces banned page word(s): ${introduced.join(', ')}. Remove them and re-stage the draft.`);
      }

      const doc = { ...draft };
      doc._type = 'post';
      doc._id = live._id;
      for (const field of SYSTEM_FIELDS) delete doc[field];

      const changedKeys = Object.keys(doc).filter((k) => JSON.stringify(doc[k]) !== JSON.stringify(live[k]));
      console.log(`Post: ${slug}`);
      console.log(`  _id: ${live._id}`);
      console.log(`  Changed fields: ${changedKeys.join(', ') || '(none — identical to live)'}`);
      console.log(`  Body length: ${live.body ? live.body.length : 0} -> ${doc.body.length} chars`);

      if (dryRun) {
        console.log('Dry run: nothing written.');
        return;
      }

      return client.createOrReplace(doc).then((result) => {
        console.log(`\u2705 Updated published post in Sanity: ${result._id} (${slug})`);
      });
    })
    .catch((error) => {
      if (error && error.message) {
        fail(`Update failed: ${error.message}`);
      }
      throw error;
    });
}

main();
