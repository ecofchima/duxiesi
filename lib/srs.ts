import type { SQLiteDatabase } from 'expo-sqlite';

export type SrsItemType = 'word' | 'char' | 'sentence';

export async function addToReviewQueue(db: SQLiteDatabase, type: SrsItemType, refId: number) {
  const existing = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM srs_items WHERE type = ? AND ref_id = ?',
    [type, refId]
  );
  if (existing) return;

  const today = new Date().toISOString().slice(0, 10);
  await db.runAsync(
    'INSERT INTO srs_items (type, ref_id, ease, interval_days, due_date, lapses) VALUES (?, ?, 2.5, 0, ?, 0)',
    [type, refId, today]
  );
}
