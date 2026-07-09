// One-time build step: extracts stroke/median data for every character used in
// our HSK1-5 word lists from the hanzi-writer-data package (temporarily installed
// as a dev dependency via `npm install --no-save hanzi-writer-data@2.0.1`).
// Source: https://github.com/chanind/hanzi-writer-data (derived from Make Me a Hanzi)
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'assets', 'data');
const DATA_DIR = path.join(__dirname, '..', 'node_modules', 'hanzi-writer-data');

const hsk4Words = require(path.join(OUT_DIR, 'hsk4.json'));
const hsk5Words = require(path.join(OUT_DIR, 'hsk5.json'));

const uniqueChars = new Set();
for (const word of [...hsk4Words, ...hsk5Words]) {
  for (const char of word.hanzi) uniqueChars.add(char);
}

const strokes = {};
const missing = [];

for (const char of uniqueChars) {
  const filePath = path.join(DATA_DIR, `${char}.json`);
  if (!fs.existsSync(filePath)) {
    missing.push(char);
    continue;
  }
  const { strokes: strokePaths, medians } = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  strokes[char] = { strokes: strokePaths, medians };
}

// .dat (not .json) so Metro treats this as a lazily-loaded binary asset
// instead of eagerly parsing it into every JS bundle — see lib/strokes.ts.
fs.writeFileSync(path.join(OUT_DIR, 'strokes.dat'), JSON.stringify(strokes));

console.log(`unique characters needed: ${uniqueChars.size}`);
console.log(`strokes.dat written: ${Object.keys(strokes).length} characters`);
if (missing.length) {
  console.log(`missing from hanzi-writer-data (${missing.length}):`, missing.join(' '));
}
