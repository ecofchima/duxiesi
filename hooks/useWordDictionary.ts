import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

export type WordRow = {
  id: number;
  hanzi: string;
  pinyin: string;
  gloss_en: string;
  hsk_level: number;
  in_hsk4plus_subset: number;
};

export function useWordDictionary() {
  const db = useSQLiteContext();
  const [wordByHanzi, setWordByHanzi] = useState<Map<string, WordRow> | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const rows = await db.getAllAsync<WordRow>(
        'SELECT id, hanzi, pinyin, gloss_en, hsk_level, in_hsk4plus_subset FROM words'
      );
      if (!cancelled) {
        setWordByHanzi(new Map(rows.map((row) => [row.hanzi, row])));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db]);

  return wordByHanzi;
}
