import type { SQLiteDatabase } from 'expo-sqlite';
import hsk4Words from '../assets/data/hsk4.json';
import hsk5Words from '../assets/data/hsk5.json';

type RawWord = {
  hanzi: string;
  pinyin: string;
  pinyin_numbered: string;
  gloss_en: string;
  hsk_level: number;
  freq_rank: number;
  in_hsk4plus_subset?: boolean;
};

export async function seedWords(db: SQLiteDatabase) {
  const allWords: RawWord[] = [...(hsk4Words as RawWord[]), ...(hsk5Words as RawWord[])];

  await db.withExclusiveTransactionAsync(async (txn) => {
    const stmt = await txn.prepareAsync(
      `INSERT OR IGNORE INTO words (hanzi, pinyin, gloss_en, hsk_level, in_hsk4plus_subset)
       VALUES (?, ?, ?, ?, ?)`
    );
    try {
      for (const word of allWords) {
        await stmt.executeAsync([
          word.hanzi,
          word.pinyin,
          word.gloss_en,
          word.hsk_level,
          word.in_hsk4plus_subset ? 1 : 0,
        ]);
      }
    } finally {
      await stmt.finalizeAsync();
    }
  });
}
