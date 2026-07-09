// Forward maximum-matching segmenter against a known-word dictionary.
// Sidesteps real NLP segmentation (per PLAN.md §9) by only ever needing
// to split against our own closed HSK word list.
const MAX_WORD_LEN = 4;

const PUNCTUATION = new Set([
  '，', '。', '！', '？', '、', '：', '；', '“', '”', '‘', '’',
  '（', '）', '《', '》', '…', '—', '·', '\n', ' ',
  ',', '.', '!', '?', ':', ';', '"', "'", '(', ')',
]);

export type Token = {
  text: string;
  isWord: boolean;
  isPunctuation: boolean;
};

export function segment(text: string, dictionary: ReadonlySet<string>): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < text.length) {
    const char = text[i];

    if (PUNCTUATION.has(char)) {
      tokens.push({ text: char, isWord: false, isPunctuation: true });
      i += 1;
      continue;
    }

    let matched: string | null = null;
    for (let len = Math.min(MAX_WORD_LEN, text.length - i); len >= 2; len--) {
      const candidate = text.slice(i, i + len);
      if (dictionary.has(candidate)) {
        matched = candidate;
        break;
      }
    }

    if (matched) {
      tokens.push({ text: matched, isWord: true, isPunctuation: false });
      i += matched.length;
    } else {
      tokens.push({ text: char, isWord: dictionary.has(char), isPunctuation: false });
      i += 1;
    }
  }

  return tokens;
}
