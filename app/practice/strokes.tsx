import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { CharacterPractice } from '../../components/CharacterPractice';
import type { QuizResult } from '../../components/HanziWriterView';
import { addToReviewQueue } from '../../lib/srs';
import { loadStrokes, type StrokeEntry } from '../../lib/strokes';

type CharacterRow = { id: number; hanzi: string; pinyin: string | null; gloss_en: string | null };

export default function StrokesSessionScreen() {
  const { chars } = useLocalSearchParams<{ chars: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [queue, setQueue] = useState<CharacterRow[] | null>(null);
  const [strokes, setStrokes] = useState<Record<string, StrokeEntry> | null>(null);
  const [index, setIndex] = useState(0);

  const hanziList = chars ? chars.split(',').filter(Boolean) : [];

  useEffect(() => {
    let cancelled = false;
    loadStrokes().then((s) => {
      if (!cancelled) setStrokes(s);
    });
    (async () => {
      const rows = await db.getAllAsync<CharacterRow>(
        `SELECT id, hanzi, pinyin, gloss_en FROM characters
         WHERE hanzi IN (${hanziList.map(() => '?').join(',') || "''"})`,
        hanziList
      );
      const byHanzi = new Map(rows.map((r) => [r.hanzi, r]));
      if (!cancelled) {
        setQueue(hanziList.map((h) => byHanzi.get(h)).filter((r): r is CharacterRow => !!r));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, chars]);

  async function handleComplete(character: CharacterRow, result: QuizResult) {
    await addToReviewQueue(db, 'char', character.id);
    const srsItem = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM srs_items WHERE type = 'char' AND ref_id = ?",
      [character.id]
    );
    if (srsItem) {
      await db.runAsync(
        "INSERT INTO attempts (srs_item_id, exercise_type, correct, ts) VALUES (?, 'stroke', ?, datetime('now'))",
        [srsItem.id, result.totalMistakes === 0 ? 1 : 0]
      );
    }
  }

  if (queue === null || strokes === null) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '笔画练习' }} />
        <ActivityIndicator />
      </View>
    );
  }

  if (index >= queue.length) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '笔画练习' }} />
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
      <Stack.Screen options={{ title: '笔画练习' }} />
      <Text style={styles.progress}>
        {index + 1} / {queue.length}
      </Text>
      <CharacterPractice
        key={current.hanzi}
        hanzi={current.hanzi}
        pinyin={current.pinyin}
        glossEn={current.gloss_en}
        strokeEntry={strokes[current.hanzi]}
        onComplete={(result) => handleComplete(current, result)}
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
