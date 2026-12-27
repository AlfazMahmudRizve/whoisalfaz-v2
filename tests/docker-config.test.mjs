import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

function getBuilderStageLines(dockerfileContent) {
  const lines = dockerfileContent.split(/\r?\n/);
  const startIndex = lines.findIndex((line) =>
    /^FROM\s+\S+\s+AS\s+builder\b/i.test(line.trim())
  );
  assert.notEqual(startIndex, -1, 'Dockerfile must define a builder stage');

  let endIndex = lines.length;
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    if (/^FROM\s+/i.test(lines[i].trim())) {
      endIndex = i;
      break;
    }
  }

  return lines.slice(startIndex, endIndex);
}

test('.dockerignore excludes .env and .env.*', () => {
  const dockerignore = readRepoFile('.dockerignore');
  const entries = dockerignore
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  assert.ok(entries.includes('.env'), '.dockerignore must exclude .env');
  assert.ok(entries.includes('.env.*'), '.dockerignore must exclude .env.*');
});

test('Dockerfile builder stage declares Sanity build args, env vars, and fail-fast check before npm run build', () => {
  const dockerfile = readRepoFile('Dockerfile');
  const builderLines = getBuilderStageLines(dockerfile).map((line) => line.trim());

  const buildIndex = builderLines.findIndex((line) => line === 'RUN npm run build');
  assert.notEqual(buildIndex, -1, 'builder stage must run `RUN npm run build`');

  const preBuildLines = builderLines.slice(0, buildIndex);

  const argProjectIdIndex = preBuildLines.findIndex(
    (line) => line === 'ARG NEXT_PUBLIC_SANITY_PROJECT_ID'
  );
  assert.notEqual(
    argProjectIdIndex,
    -1,
    'builder stage must declare `ARG NEXT_PUBLIC_SANITY_PROJECT_ID` without a hardcoded value before `RUN npm run build`'
  );

  const argDatasetIndex = preBuildLines.findIndex(
    (line) => line === 'ARG NEXT_PUBLIC_SANITY_DATASET=production'
  );
  assert.notEqual(
    argDatasetIndex,
    -1,
    'builder stage must declare `ARG NEXT_PUBLIC_SANITY_DATASET=production` before `RUN npm run build`'
  );

  const argApiVersionIndex = preBuildLines.findIndex(
    (line) => line === 'ARG NEXT_PUBLIC_SANITY_API_VERSION=2026-05-13'
  );
  assert.notEqual(
    argApiVersionIndex,
    -1,
    'builder stage must declare `ARG NEXT_PUBLIC_SANITY_API_VERSION=2026-05-13` before `RUN npm run build`'
  );

  const envProjectIdIndex = preBuildLines.findIndex((line) =>
    /^ENV\s+NEXT_PUBLIC_SANITY_PROJECT_ID=\$\{?NEXT_PUBLIC_SANITY_PROJECT_ID\}?$/.test(line)
  );
  assert.notEqual(
    envProjectIdIndex,
    -1,
    'builder stage must set `ENV NEXT_PUBLIC_SANITY_PROJECT_ID=$NEXT_PUBLIC_SANITY_PROJECT_ID` before `RUN npm run build`'
  );
  assert.ok(
    argProjectIdIndex < envProjectIdIndex,
    '`ARG NEXT_PUBLIC_SANITY_PROJECT_ID` must precede its `ENV` declaration'
  );

  const envDatasetIndex = preBuildLines.findIndex((line) =>
    /^ENV\s+NEXT_PUBLIC_SANITY_DATASET=\$\{?NEXT_PUBLIC_SANITY_DATASET\}?$/.test(line)
  );
  assert.notEqual(
    envDatasetIndex,
    -1,
    'builder stage must set `ENV NEXT_PUBLIC_SANITY_DATASET=$NEXT_PUBLIC_SANITY_DATASET` before `RUN npm run build`'
  );
  assert.ok(
    argDatasetIndex < envDatasetIndex,
    '`ARG NEXT_PUBLIC_SANITY_DATASET` must precede its `ENV` declaration'
  );

  const envApiVersionIndex = preBuildLines.findIndex((line) =>
    /^ENV\s+NEXT_PUBLIC_SANITY_API_VERSION=\$\{?NEXT_PUBLIC_SANITY_API_VERSION\}?$/.test(line)
  );
  assert.notEqual(
    envApiVersionIndex,
    -1,
    'builder stage must set `ENV NEXT_PUBLIC_SANITY_API_VERSION=$NEXT_PUBLIC_SANITY_API_VERSION` before `RUN npm run build`'
  );
  assert.ok(
    argApiVersionIndex < envApiVersionIndex,
    '`ARG NEXT_PUBLIC_SANITY_API_VERSION` must precede its `ENV` declaration'
  );

  const failFastIndex = preBuildLines.findIndex(
    (line) =>
      line.startsWith('RUN test -n "$NEXT_PUBLIC_SANITY_PROJECT_ID"') &&
      line.includes('--build-arg NEXT_PUBLIC_SANITY_PROJECT_ID=')
  );
  assert.notEqual(
    failFastIndex,
    -1,
    'builder stage must fail fast with a clear --build-arg message when NEXT_PUBLIC_SANITY_PROJECT_ID is empty'
  );
  assert.ok(
    envProjectIdIndex < failFastIndex,
    'fail-fast check must run after `ENV NEXT_PUBLIC_SANITY_PROJECT_ID` is set'
  );
});
