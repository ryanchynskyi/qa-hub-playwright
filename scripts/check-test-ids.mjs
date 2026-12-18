#!/usr/bin/env node
/**
 * Test id guard (specs/COVERAGE.md, phase 0.7; REQ NFR-11): every `data-testid` the framework uses
 * in src/ and tests/ must be listed in the app's catalog, $APP_DIR/docs/test-ids.md. Catches a
 * renamed or removed id before a test run fails on it. An absence check of a removed id goes
 * through `removedId(scope, 'x')` (src/helpers/locators.ts): its id must be listed as removed.
 *
 *   node scripts/check-test-ids.mjs
 *
 * Env (also read from .env): APP_DIR - a clone of the app repo.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

try {
  process.loadEnvFile();
} catch {
  // No .env: everything comes from the real environment.
}

const catalogFile = resolve(process.env.APP_DIR ?? '', 'docs/test-ids.md');
if (!process.env.APP_DIR || !existsSync(catalogFile)) {
  console.error(`[test-ids] ERROR: no ${catalogFile}. Set APP_DIR in .env to the app clone.`);
  process.exit(1);
}

// An id is documented as a backticked name: in the first column of a table, in the notes of its
// parent's row (`interview-delete` names `interview-delete-confirm`, `landing-stats` its
// `landing-stat`), or in a paragraph, up to its
// first sentence about a removal («… The old game was removed» at the end drops nothing before it);
// a section about removed ids counts for nothing, except for `removedId` (`removed` below).
const ID = /`([a-z][a-z0-9-]*)`/g;
const REMOVED = /removed|retired|no longer|gone|not on the home/i;
const ids = (text) => [...text.matchAll(ID)].map((match) => match[1]);
const catalog = new Set();
const removed = new Set();
let heading = '';
for (const block of readFileSync(catalogFile, 'utf8').split(/\r?\n\s*\r?\n/)) {
  const prose = [];
  for (const line of block.split('\n')) {
    if (line.startsWith('#')) heading = line;
    if (!line.startsWith('|')) {
      prose.push(line);
      continue;
    }
    // An escaped pipe is a list of states inside the cell, not the end of it.
    const own = ids(line.split(/(?<!\\)\|/)[1]);
    for (const id of own) catalog.add(id);
    for (const id of ids(line))
      if (own.some((o) => id.startsWith(`${o}-`) || o === `${id}s`)) catalog.add(id);
  }
  if (REMOVED.test(heading)) {
    for (const id of ids(block)) removed.add(id);
    continue;
  }
  const sentences = prose.join('\n').split(/(?<=\.)\s+/);
  const removal = sentences.findIndex((sentence) => REMOVED.test(sentence));
  const current = removal < 0 ? sentences : sentences.slice(0, removal);
  for (const id of ids(current.join(' '))) catalog.add(id);
  for (const id of ids(sentences.slice(current.length).join(' '))) removed.add(id);
}
// An id named as removed somewhere but current elsewhere is not gone.
for (const id of catalog) removed.delete(id);

// shortcut: literal ids only (getByTestId('x'), byTestId(scope, 'x'), data-testid="x"), comments
// included; a template like `nav-${target}` is checked by its prefix, and a byTestId scope with a
// comma inside a call is skipped. Upgrade to the TS AST if ids get built elsewhere.
const USES = [
  /getByTestId\(\s*['"`]([^'"`]+)['"`]/g,
  /byTestId\([^,()]+(?:\([^()]*\))?,\s*['"`]([^'"`]+)['"`]/g,
  /data-testid="([^"]+)"/g,
];

const REMOVED_USE = /removedId\([^,()]+,\s*['"`]([^'"`]+)['"`]/g;

const missing = [];
let checked = 0;
for (const dir of ['src', 'tests']) {
  for (const name of readdirSync(dir, { recursive: true })) {
    if (!name.endsWith('.ts')) continue;
    const file = join(dir, name);
    // Whole text, not lines: Prettier may wrap a call after `getByTestId(`.
    const text = readFileSync(file, 'utf8');
    for (const re of USES) {
      for (const { 1: id, index } of text.matchAll(re)) {
        const prefix = id.split('${')[0];
        if (!prefix) continue; // fully dynamic: the helper itself (byTestId)
        checked++;
        const known = id.includes('${')
          ? [...catalog].some((c) => c.startsWith(prefix))
          : catalog.has(id);
        const line = text.slice(0, index).split('\n').length;
        if (!known) missing.push(`${file}:${line} ${id}`);
      }
    }
    for (const { 1: id, index } of text.matchAll(REMOVED_USE)) {
      checked++;
      const line = text.slice(0, index).split('\n').length;
      if (!removed.has(id))
        missing.push(`${file}:${line} ${id} (removedId: not listed as removed)`);
    }
  }
}

if (missing.length) {
  console.error(
    `[test-ids] Not (or not so) in ${catalogFile}:\n${missing.map((m) => `  ${m}`).join('\n')}`,
  );
  process.exit(1);
}
console.log(`[test-ids] ${checked} uses, all in the catalog (${catalog.size} ids).`);
