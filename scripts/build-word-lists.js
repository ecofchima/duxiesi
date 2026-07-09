// One-time build step: transforms raw complete-hsk-vocabulary (old/2010 standard)
// exclusive-per-level lists into the app's words.json data files.
// Source: https://github.com/drkameleon/complete-hsk-vocabulary (CC-BY-SA, see its LICENSE)
const fs = require('fs');
const path = require('path');

const RAW_DIR = path.join(__dirname, 'raw');
const OUT_DIR = path.join(__dirname, '..', 'assets', 'data');
const HSK4PLUS_SUBSET_SIZE = 600;

function loadLevel(level) {
  const raw = JSON.parse(fs.readFileSync(path.join(RAW_DIR, `hsk${level}.raw.json`), 'utf8'));
  return raw.map((entry) => {
    const form = entry.f[0];
    return {
      hanzi: entry.s,
      pinyin: form.i.y,
      pinyin_numbered: form.i.n,
      gloss_en: form.m.join('; '),
      hsk_level: level,
      freq_rank: entry.q,
    };
  });
}

const hsk1to4 = [1, 2, 3, 4].flatMap(loadLevel);
const hsk5 = loadLevel(5).sort((a, b) => a.freq_rank - b.freq_rank);

const hsk5WithSubsetFlag = hsk5.map((word, i) => ({
  ...word,
  in_hsk4plus_subset: i < HSK4PLUS_SUBSET_SIZE,
}));

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'hsk4.json'), JSON.stringify(hsk1to4));
fs.writeFileSync(path.join(OUT_DIR, 'hsk5.json'), JSON.stringify(hsk5WithSubsetFlag));

console.log(`hsk4.json: ${hsk1to4.length} words (HSK1-4, cumulative)`);
console.log(`hsk5.json: ${hsk5WithSubsetFlag.length} words (HSK5), ${HSK4PLUS_SUBSET_SIZE} flagged in_hsk4plus_subset`);
