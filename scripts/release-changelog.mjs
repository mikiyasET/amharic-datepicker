#!/usr/bin/env node
// Moves the "## [Unreleased]" entries of CHANGELOG.md into a dated section for the
// version in package.json. Wired into npm's version lifecycle (see package.json):
//
//   preversion: node scripts/release-changelog.mjs --check   → refuse to bump with nothing to release
//   version:    node scripts/release-changelog.mjs && git add CHANGELOG.md
//
// So `npm version patch|minor|major` bumps the version, writes "## [x.y.z] - YYYY-MM-DD"
// and includes CHANGELOG.md in the version commit and tag.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'CHANGELOG.md';
const check = process.argv.includes('--check');
const text = readFileSync(FILE, 'utf8');

const start = text.indexOf('## [Unreleased]');
if (start === -1) fail(`${FILE} has no "## [Unreleased]" section.`);
const bodyStart = text.indexOf('\n', start) + 1;
const next = text.indexOf('\n## [', bodyStart);
const bodyEnd = next === -1 ? text.length : next + 1;
const body = text.slice(bodyStart, bodyEnd).trim();

if (!/^\s*[-*] /m.test(body)) {
  fail(`Nothing under "## [Unreleased]" in ${FILE}. Describe the changes in this release there first.`);
}
if (check) process.exit(0);

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
if (text.includes(`## [${version}]`)) fail(`${FILE} already has a section for ${version}.`);

const d = new Date();
const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const released = `## [Unreleased]\n\n## [${version}] - ${date}\n\n${body}\n\n`;
writeFileSync(FILE, text.slice(0, start) + released + text.slice(bodyEnd));
console.log(`${FILE}: moved Unreleased entries to [${version}] - ${date}`);

function fail(msg) {
  console.error(`release-changelog: ${msg}`);
  process.exit(1);
}
