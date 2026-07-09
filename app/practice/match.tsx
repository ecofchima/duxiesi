import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { addToReviewQueue } from '../../lib/srs';

type CharacterRow = { id: number; hanzi: string; pinyin: string; gloss_en: string | null };
type Round = { character: CharacterRow; options: string[]; correctIndex: number };

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function MatchPinyinScreen() {
  const { chars } = useLocalSearchParams<{ chars: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [index, setIndex] = useState(0);
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const hanziList = chars ? chars.split(',').filter(Boolean) : [];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const selected = await db.getAllAsync<CharacterRow>(
        `SELECT id, hanzi, pinyin, gloss_en FROM characters
         WHERE hanzi IN (${hanziList.map(() => '?').join(',') || "''"})`,
        hanziList
      );
      const distractorPool = await db.getAllAsync<{ pinyin: string }>(
        `SELECT DISTINCT pinyin FROM characters WHERE pinyin IS NOT NULL`
      );
      const allPinyin = distractorPool.map((r) => r.pinyin);

      const built: Round[] = shuffle(selected).map((character) => {
        const distractors = shuffle(allPinyin.filter((p) => p !== character.pinyin)).slice(0, 3);
        const options = shuffle([character.pinyin, ...distractors]);
        return { character, options, correctIndex: options.indexOf(character.pinyin) };
      });

      if (!cancelled) setRounds(built);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, chars]);

  const current = rounds?.[index];

  async function handleChoose(optionIndex: number) {
    if (!current || chosenIndex !== null) return;
    setChosenIndex(optionIndex);
    const isCorrect = optionIndex === current.correctIndex;
    if (isCorrect) setScore((s) => s + 1);

    await addToReviewQueue(db, 'char', current.character.id);
    const srsItem = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM srs_items WHERE type = 'char' AND ref_id = ?",
      [current.character.id]
    );
    if (srsItem) {
      await db.runAsync(
        "INSERT INTO attempts (srs_item_id, exercise_type, correct, ts) VALUES (?, 'pinyin_match', ?, datetime('now'))",
        [srsItem.id, isCorrect ? 1 : 0]
      );
    }
  }

  function handleNext() {
    setChosenIndex(null);
    setIndex((i) => i + 1);
  }

  const progressText = useMemo(() => (rounds ? `${Math.min(index + 1, rounds.length)} / ${rounds.length}` : ''), [
    rounds,
    index,
  ]);

  if (rounds === null) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '拼音配对' }} />
        <ActivityIndicator />
      </View>
    );
  }

  if (index >= rounds.length) {
    return (
      <View style={styles.content}>
        <Stack.Screen options={{ title: '拼音配对' }} />
        <Text style={styles.resultText}>
          {score} / {rounds.length} correct
        </Text>
        <Pressable style={styles.doneButton} onPress={() => router.back()}>
          <Text style={styles.doneButtonText}>返回 · Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.content}>
      <Stack.Screen options={{ title: '拼音配对' }} />
      <Text style={styles.progress}>{progressText}</Text>
      <Text style={styles.hanzi}>{current!.character.hanzi}</Text>
      <Text style={styles.instruction}>这个字的拼音是？· Which pinyin matches?</Text>

      <View style={styles.optionsGrid}>
        {current!.options.map((option, i) => {
          const isChosen = chosenIndex === i;
          const isCorrectOption = chosenIndex !== null && i === current!.correctIndex;
          const isWrongChosen = chosenIndex !== null && isChosen && i !== current!.correctIndex;
          return (
            <Pressable
              key={i}
              disabled={chosenIndex !== null}
              onPress={() => handleChoose(i)}
              style={[
                styles.option,
                isCorrectOption && styles.optionCorrect,
                isWrongChosen && styles.optionWrong,
              ]}
            >
              <Text style={styles.optionText}>{option}</Text>
            </Pressable>
          );
        })}
      </View>

      {chosenIndex !== null && current!.character.gloss_en && (
        <Text style={styles.gloss}>{current!.character.gloss_en}</Text>
      )}

      {chosenIndex !== null && (
        <Pressable style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>下一个 · Next</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  progress: { fontSize: 14, color: '#888', marginBottom: 12 },
  hanzi: { fontSize: 64, fontWeight: '700', marginBottom: 8 },
  instruction: { fontSize: 14, color: '#666', marginBottom: 24 },
  optionsGrid: { width: '100%', gap: 12 },
  option: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  optionCorrect: { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
  optionWrong: { borderColor: '#dc2626', backgroundColor: '#fef2f2' },
  optionText: { fontSize: 18 },
  gloss: { marginTop: 16, fontSize: 14, color: '#666' },
  nextButton: {
    marginTop: 24,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  nextButtonText: { color: '#fff', fontWeight: '600' },
  resultText: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
  doneButton: { backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  doneButtonText: { color: '#fff', fontWeight: '600' },
});
