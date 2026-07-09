import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useWordDictionary } from '../../../hooks/useWordDictionary';
import { segment } from '../../../lib/segment';
import { shuffle } from '../../../lib/shuffle';

type SentenceRow = { id: number; seq: number; text: string };
type Round = { sentenceId: number; correctOrder: string[]; pool: string[] };

export default function GapFillScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const passageId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const wordByHanzi = useWordDictionary();

  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    if (!wordByHanzi) return;
    let cancelled = false;
    (async () => {
      const dictionary = new Set(wordByHanzi.keys());
      const sentenceRows = await db.getAllAsync<SentenceRow>(
        'SELECT id, seq, text FROM sentences WHERE passage_id = ? ORDER BY seq',
        [passageId]
      );
      const built: Round[] = [];
      for (const s of sentenceRows) {
        const tokens = segment(s.text, dictionary)
          .filter((t) => !t.isPunctuation)
          .map((t) => t.text);
        if (tokens.length < 2) continue;
        built.push({ sentenceId: s.id, correctOrder: tokens, pool: shuffle(tokens) });
      }
      if (!cancelled) setRounds(built);
    })();
    return () => {
      cancelled = true;
    };
  }, [db, passageId, wordByHanzi]);

  const round = rounds?.[index];

  useEffect(() => {
    if (round) {
      setAnswer([]);
      setPool(round.pool);
      setSubmitted(false);
    }
  }, [round]);

  const isCorrect = useMemo(
    () => !!round && answer.length === round.correctOrder.length && answer.every((w, i) => w === round.correctOrder[i]),
    [answer, round]
  );

  function pickFromPool(i: number) {
    if (submitted) return;
    setPool((prev) => prev.filter((_, idx) => idx !== i));
    setAnswer((prev) => [...prev, pool[i]]);
  }

  function returnToPool(i: number) {
    if (submitted) return;
    setAnswer((prev) => prev.filter((_, idx) => idx !== i));
    setPool((prev) => [...prev, answer[i]]);
  }

  function handleSubmit() {
    setSubmitted(true);
    if (isCorrect) setCorrectCount((c) => c + 1);
  }

  function handleNext() {
    setIndex((i) => i + 1);
  }

  if (rounds === null) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Stack.Screen options={{ title: '完成句子' }} />
        <Text style={styles.info}>Loading…</Text>
      </ScrollView>
    );
  }

  if (index >= rounds.length) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Stack.Screen options={{ title: '完成句子' }} />
        <Text style={styles.info}>
          {correctCount} / {rounds.length} correct
        </Text>
        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.primaryButtonText}>返回 · Back</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: '完成句子' }} />
      <Text style={styles.progress}>
        {index + 1} / {rounds.length}
      </Text>
      <Text style={styles.instruction}>把词语排列成正确的句子 · Tap words to build the sentence</Text>

      <View style={styles.answerRow}>
        {answer.length === 0 ? (
          <Text style={styles.placeholder}>—</Text>
        ) : (
          answer.map((w, i) => (
            <Pressable key={i} style={styles.answerChip} onPress={() => returnToPool(i)}>
              <Text style={styles.chipText}>{w}</Text>
            </Pressable>
          ))
        )}
      </View>

      {submitted && (
        <Text style={[styles.resultText, isCorrect ? styles.resultCorrect : styles.resultWrong]}>
          {isCorrect ? '正确！· Correct!' : `正确顺序 · ${round!.correctOrder.join('')}`}
        </Text>
      )}

      <View style={styles.poolRow}>
        {pool.map((w, i) => (
          <Pressable key={i} style={styles.poolChip} onPress={() => pickFromPool(i)}>
            <Text style={styles.chipText}>{w}</Text>
          </Pressable>
        ))}
      </View>

      {!submitted ? (
        <Pressable
          style={[styles.primaryButton, answer.length < round!.correctOrder.length && styles.disabledButton]}
          disabled={answer.length < round!.correctOrder.length}
          onPress={handleSubmit}
        >
          <Text style={styles.primaryButtonText}>提交 · Submit</Text>
        </Pressable>
      ) : (
        <Pressable style={styles.primaryButton} onPress={handleNext}>
          <Text style={styles.primaryButtonText}>下一句 · Next</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  info: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#333' },
  progress: { fontSize: 14, color: '#888', marginBottom: 4 },
  instruction: { fontSize: 14, color: '#666', marginBottom: 16 },
  answerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: 60,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  placeholder: { color: '#ccc' },
  answerChip: { backgroundColor: '#dbeafe', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12 },
  poolRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20 },
  poolChip: { backgroundColor: '#f5f5f5', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 12 },
  chipText: { fontSize: 18 },
  resultText: { marginTop: 12, fontSize: 15, fontWeight: '600' },
  resultCorrect: { color: '#16a34a' },
  resultWrong: { color: '#dc2626' },
  primaryButton: {
    marginTop: 24,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabledButton: { opacity: 0.4 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
