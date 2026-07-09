import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { addToReviewQueue } from '../../lib/srs';

type QuestionRow = {
  id: number;
  prompt: string;
  options_json: string;
  answer: string;
};

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const passageId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();

  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const rows = await db.getAllAsync<QuestionRow>(
        'SELECT id, prompt, options_json, answer FROM questions WHERE passage_id = ? ORDER BY id',
        [passageId]
      );
      if (!cancelled) setQuestions(rows);
    })();
    return () => {
      cancelled = true;
    };
  }, [db, passageId]);

  async function handleSubmit() {
    let correctCount = 0;
    let hasWrong = false;
    for (const q of questions) {
      const options: string[] = JSON.parse(q.options_json);
      const chosenIndex = selected[q.id];
      const isCorrect = chosenIndex != null && options[chosenIndex] === q.answer;
      if (isCorrect) correctCount++;
      else hasWrong = true;
    }
    setScore(correctCount);
    setSubmitted(true);

    if (hasWrong) {
      const words = await db.getAllAsync<{ word_id: number }>(
        `SELECT DISTINCT sw.word_id FROM sentence_words sw
         JOIN sentences s ON s.id = sw.sentence_id
         WHERE s.passage_id = ?`,
        [passageId]
      );
      for (const w of words) {
        await addToReviewQueue(db, 'word', w.word_id);
      }
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: '测验' }} />
      {questions.map((q, qi) => {
        const options: string[] = JSON.parse(q.options_json);
        return (
          <View key={q.id} style={styles.questionBlock}>
            <Text style={styles.prompt}>
              {qi + 1}. {q.prompt}
            </Text>
            {options.map((opt, oi) => {
              const isChosen = selected[q.id] === oi;
              const isCorrectOption = submitted && opt === q.answer;
              const isWrongChosen = submitted && isChosen && opt !== q.answer;
              return (
                <Pressable
                  key={oi}
                  disabled={submitted}
                  onPress={() => setSelected((prev) => ({ ...prev, [q.id]: oi }))}
                  style={[
                    styles.option,
                    isChosen && !submitted && styles.optionChosen,
                    isCorrectOption && styles.optionCorrect,
                    isWrongChosen && styles.optionWrong,
                  ]}
                >
                  <Text style={styles.optionText}>{opt}</Text>
                </Pressable>
              );
            })}
          </View>
        );
      })}

      {!submitted ? (
        <Pressable
          style={[styles.submitButton, Object.keys(selected).length < questions.length && styles.submitDisabled]}
          disabled={Object.keys(selected).length < questions.length}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>提交 · Submit</Text>
        </Pressable>
      ) : (
        <View style={styles.resultBlock}>
          <Text style={styles.resultText}>
            {score} / {questions.length} correct
          </Text>
          <Pressable style={styles.submitButton} onPress={() => router.back()}>
            <Text style={styles.submitButtonText}>返回 · Back to passage</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  questionBlock: { marginBottom: 24 },
  prompt: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  option: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  optionChosen: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  optionCorrect: { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
  optionWrong: { borderColor: '#dc2626', backgroundColor: '#fef2f2' },
  optionText: { fontSize: 15 },
  submitButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitDisabled: { opacity: 0.4 },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resultBlock: { alignItems: 'center', gap: 12 },
  resultText: { fontSize: 20, fontWeight: '700' },
});
