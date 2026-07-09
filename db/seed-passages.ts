import type { SQLiteDatabase } from 'expo-sqlite';
import { SEED_PASSAGES } from '../content/passages';
import { segment } from '../lib/segment';

export async function seedPassages(db: SQLiteDatabase) {
  const existingTitles = new Set(
    (await db.getAllAsync<{ title: string }>('SELECT title FROM passages')).map((r) => r.title)
  );
  const newPassages = SEED_PASSAGES.filter((p) => !existingTitles.has(p.title));
  if (newPassages.length === 0) return;

  const wordRows = await db.getAllAsync<{ id: number; hanzi: string }>('SELECT id, hanzi FROM words');
  const wordIdByHanzi = new Map(wordRows.map((row) => [row.hanzi, row.id]));
  const dictionary = new Set(wordIdByHanzi.keys());

  await db.withExclusiveTransactionAsync(async (txn) => {
    const insertPassage = await txn.prepareAsync(
      `INSERT INTO passages (channel, title, body, level_mode, topic, source, is_generated)
       VALUES (?, ?, ?, 'hsk4', ?, 'seed', 0)`
    );
    const insertSentence = await txn.prepareAsync(
      `INSERT INTO sentences (passage_id, seq, text) VALUES (?, ?, ?)`
    );
    const insertSentenceWord = await txn.prepareAsync(
      `INSERT OR IGNORE INTO sentence_words (sentence_id, word_id) VALUES (?, ?)`
    );
    const insertQuestion = await txn.prepareAsync(
      `INSERT INTO questions (passage_id, type, prompt, options_json, answer) VALUES (?, 'mcq', ?, ?, ?)`
    );

    try {
      for (const passage of newPassages) {
        const body = passage.sentences.join('');
        const passageResult = await insertPassage.executeAsync([
          passage.channel,
          passage.title,
          body,
          passage.topic ?? null,
        ]);
        const passageId = passageResult.lastInsertRowId;

        for (let seq = 0; seq < passage.sentences.length; seq++) {
          const text = passage.sentences[seq];
          const sentenceResult = await insertSentence.executeAsync([passageId, seq, text]);
          const sentenceId = sentenceResult.lastInsertRowId;

          const tokens = segment(text, dictionary);
          for (const token of tokens) {
            if (!token.isWord) continue;
            const wordId = wordIdByHanzi.get(token.text);
            if (wordId != null) {
              await insertSentenceWord.executeAsync([sentenceId, wordId]);
            }
          }
        }

        for (const question of passage.questions) {
          await insertQuestion.executeAsync([
            passageId,
            question.prompt,
            JSON.stringify(question.options),
            question.options[question.answerIndex],
          ]);
        }
      }
    } finally {
      await insertPassage.finalizeAsync();
      await insertSentence.finalizeAsync();
      await insertSentenceWord.finalizeAsync();
      await insertQuestion.finalizeAsync();
    }
  });
}
