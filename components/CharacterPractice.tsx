import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HanziWriterView, type HanziWriterViewHandle, type QuizResult } from './HanziWriterView';
import type { StrokeEntry } from '../lib/strokes';

type Phase = 'demo' | 'quiz' | 'result';

type Props = {
  hanzi: string;
  pinyin?: string | null;
  glossEn?: string | null;
  strokeEntry: StrokeEntry;
  onComplete?: (result: QuizResult) => void;
};

export function CharacterPractice({ hanzi, pinyin, glossEn, strokeEntry, onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('demo');
  const [result, setResult] = useState<QuizResult | null>(null);
  const writerRef = useRef<HanziWriterViewHandle>(null);

  function handleQuizComplete(quizResult: QuizResult) {
    setResult(quizResult);
    setPhase('result');
    onComplete?.(quizResult);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.hanzi}>{hanzi}</Text>
      {pinyin ? <Text style={styles.pinyin}>{pinyin}</Text> : null}
      {glossEn ? <Text style={styles.gloss}>{glossEn}</Text> : null}

      <View style={styles.writerWrap}>
        {phase === 'demo' ? (
          <HanziWriterView ref={writerRef} hanzi={hanzi} strokeEntry={strokeEntry} mode="animate" />
        ) : (
          <HanziWriterView
            key={phase === 'quiz' ? 'quiz-active' : 'quiz-done'}
            ref={writerRef}
            hanzi={hanzi}
            strokeEntry={strokeEntry}
            mode="quiz"
            onQuizComplete={handleQuizComplete}
          />
        )}
      </View>

      {phase === 'demo' && (
        <View style={styles.buttonRow}>
          <Pressable style={styles.secondaryButton} onPress={() => writerRef.current?.replay()}>
            <Text style={styles.secondaryButtonText}>再看一遍 · Replay</Text>
          </Pressable>
          <Pressable style={styles.primaryButton} onPress={() => setPhase('quiz')}>
            <Text style={styles.primaryButtonText}>开始练习 · Start</Text>
          </Pressable>
        </View>
      )}

      {phase === 'result' && result && (
        <View style={styles.resultBlock}>
          <Text style={styles.resultText}>
            {result.totalMistakes === 0 ? '完美！Perfect!' : `${result.totalMistakes} mistake(s)`}
          </Text>
          <View style={styles.buttonRow}>
            <Pressable style={styles.secondaryButton} onPress={() => setPhase('demo')}>
              <Text style={styles.secondaryButtonText}>再写一次 · Retry</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 4 },
  hanzi: { fontSize: 20, fontWeight: '600', marginTop: 8 },
  pinyin: { fontSize: 16, color: '#2563eb' },
  gloss: { fontSize: 14, color: '#666', marginBottom: 4 },
  writerWrap: { width: 300, height: 300, borderWidth: 1, borderColor: '#eee', borderRadius: 12 },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  primaryButton: { backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 20 },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  secondaryButton: {
    backgroundColor: '#eee',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  secondaryButtonText: { color: '#333', fontWeight: '600' },
  resultBlock: { alignItems: 'center', marginTop: 12 },
  resultText: { fontSize: 18, fontWeight: '700' },
});
