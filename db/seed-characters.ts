import type { SQLiteDatabase } from 'expo-sqlite';
import { loadStrokes } from '../lib/strokes';

export async function seedCharacters(db: SQLiteDatabase) {
  const STROKES = await loadStrokes();
  const singleCharWords = await db.getAllAsync<{ hanzi: string; pinyin: string; gloss_en: string }>(
    'SELECT hanzi, pinyin, gloss_en FROM words WHERE length(hanzi) = 1'
  );
  const wordByHanzi = new Map(singleCharWords.map((w) => [w.hanzi, w]));

  await db.withExclusiveTransactionAsync(async (txn) => {
    const stmt = await txn.prepareAsync(
      `INSERT OR IGNORE INTO characters (hanzi, pinyin, gloss_en, stroke_count) VALUES (?, ?, ?, ?)`
    );
    try {
      for (const [hanzi, entry] of Object.entries(STROKES)) {
        const word = wordByHanzi.get(hanzi);
        await stmt.executeAsync([hanzi, word?.pinyin ?? null, word?.gloss_en ?? null, entry.strokes.length]);
      }
    } finally {
      await stmt.finalizeAsync();
    }
  });
}
