import { Stack, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { CharacterPractice } from '../../components/CharacterPractice';
import type { QuizResult } from '../../components/HanziWriterView';
import { loadStrokes, type StrokeEntry } from '../../lib/strokes';

type DueWordRow = { srs_item_id: number; hanzi: string };
type CharacterRow = { hanzi: string; pinyin: string | null; gloss_en: string | null };
type QueueItem = { hanzi: string; srsItemId: number; pinyin: string | null; glossEn: string | null };

export default function PracticeSessionScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [queue, setQueue] = useState<QueueItem[] | null>(null);
  const [strokes, setStrokes] = useState<Record<string, StrokeEntry> | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadStrokes().then((s) => {
      if (!cancelled) setStrokes(s);
    });

    (async () => {
      const today = new Date().toISOString().slice(0, 10);
      const dueWords = await db.getAllAsync<DueWordRow>(
        `SELECT srs_items.id as srs_item_id, words.hanzi as hanzi
         FROM srs_items JOIN words ON words.id = srs_items.ref_id
         WHERE srs_items.type = 'word' AND srs_items.due_date <= ?
         ORDER BY srs_items.due_date`,
        [today]
      );

      const seen = new Set<string>();
      const candidateChars: { hanzi: string; srsItemId: number }[] = [];
      for (const row of dueWords) {
        for (const ch of row.hanzi) {
          if (seen.has(ch)) continue;
          seen.add(ch);
          candidateChars.push({ hanzi: ch, srsItemId: row.srs_item_id });
        }
      }

      const charRows = await db.getAllAsync<CharacterRow>(
        `SELECT hanzi, pinyin, gloss_en FROM characters
         WHERE stroke_count IS NOT NULL AND hanzi IN (${candidateChars.map(() => '?').join(',') || "''"})`,
        candidateChars.map((c) => c.hanzi)
      );
      const infoByHanzi = new Map(charRows.map((r) => [r.hanzi, r]));
      const chars = candidateChars.filter((c) => infoByHanzi.has(c.hanzi));

      if (!cancelled) {
        setQueue(
          chars.map((c) => ({
            hanzi: c.hanzi,
            srsItemId: c.srsItemId,
            pinyin: infoByHanzi.get(c.hanzi)?.pinyin ?? null,
            glossEn: infoByHanzi.get(c.hanzi)?.gloss_en ?? null,
          }))
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db]);

  async function handleComplete(srsItemId: number, result: QuizResult) {
    await db.runAsync(
      'INSERT INTO attempts (srs_item_id, exercise_type, correct, ts) VALUES (?, ?, ?, datetime(\'now\'))',
      [srsItemId, 'stroke', result.totalMistakes === 0 ? 1 : 0]
    );
  }

  if (queue === null || strokes === null) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '写字练习' }} />
        <ActivityIndicator />
      </View>
    );
  }

  if (queue.length === 0) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '写字练习' }} />
        <Text style={styles.empty}>没有需要复习的字 · Nothing due for practice yet.</Text>
        <Text style={styles.emptyHint}>Read a passage and tap some words first.</Text>
      </View>
    );
  }

  if (index >= queue.length) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '写字练习' }} />
        <Text style={styles.empty}>全部完成！· Session complete.</Text>
        <Pressable style={styles.doneButton} onPress={() => router.back()}>
          <Text style={styles.doneButtonText}>返回 · Back</Text>
        </Pressable>
      </View>
    );
  }

  const current = queue[index];

  return (
    <View style={styles.content}>
      <Stack.Screen options={{ title: '写字练习' }} />
      <Text style={styles.progress}>
        {index + 1} / {queue.length}
      </Text>
      <CharacterPractice
        key={current.hanzi}
        hanzi={current.hanzi}
        pinyin={current.pinyin}
        glossEn={current.glossEn}
        strokeEntry={strokes[current.hanzi]}
        onComplete={(result) => handleComplete(current.srsItemId, result)}
      />
      <View style={styles.buttonRow}>
        <Pressable style={styles.nextButton} onPress={() => setIndex((i) => i + 1)}>
          <Text style={styles.nextButtonText}>下一个 · Next</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  progress: { fontSize: 14, color: '#888', marginBottom: 8 },
  empty: { fontSize: 16, color: '#333', marginTop: 40, textAlign: 'center' },
  emptyHint: { fontSize: 14, color: '#888', marginTop: 8, textAlign: 'center' },
  buttonRow: { marginTop: 20 },
  nextButton: { backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  nextButtonText: { color: '#fff', fontWeight: '600' },
  doneButton: {
    marginTop: 20,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  doneButtonText: { color: '#fff', fontWeight: '600' },
});
