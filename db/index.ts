import type { SQLiteDatabase } from 'expo-sqlite';
import { SCHEMA_SQL } from './schema';
import { seedWords } from './seed';
import { seedPassages } from './seed-passages';
import { seedCharacters } from './seed-characters';

export const DATABASE_NAME = 'duxiesi.db';
const SCHEMA_VERSION = 1;
// Bump whenever content/passages.ts (or the word/character source data) changes,
// so existing installs pick up new bundled content without a full DB reset.
const CONTENT_VERSION = 5;

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentSchemaVersion = versionRow?.user_version ?? 0;

  if (currentSchemaVersion < SCHEMA_VERSION) {
    await db.execAsync(SCHEMA_SQL);
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  }

  const contentRow = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key = 'content_version'"
  );
  const currentContentVersion = contentRow ? Number(contentRow.value) : 0;

  if (currentContentVersion < CONTENT_VERSION) {
    await seedWords(db);
    await seedPassages(db);
    await seedCharacters(db);
    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES ('content_version', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [String(CONTENT_VERSION)]
    );
  }
}
