import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SentenceView } from '../../components/SentenceView';
import { WordPopup } from '../../components/WordPopup';
import { useWordDictionary, type WordRow } from '../../hooks/useWordDictionary';
import { addToReviewQueue } from '../../lib/srs';
import { useAppStore } from '../../store/useAppStore';

type PassageRow = { id: number; title: string; topic: string | null };
type SentenceRow = { id: number; seq: number; text: string };

export default function PassageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const passageId = Number(id);
  const db = useSQLiteContext();
  const pinyinVisible = useAppStore((s) => s.pinyinVisible);
  const togglePinyin = useAppStore((s) => s.togglePinyin);

  const [passage, setPassage] = useState<PassageRow | null>(null);
  const [sentences, setSentences] = useState<SentenceRow[]>([]);
  const [selectedWord, setSelectedWord] = useState<WordRow | { hanzi: string } | null>(null);
  const wordByHanzi = useWordDictionary();
  const dictionary = useMemo(() => (wordByHanzi ? new Set(wordByHanzi.keys()) : new Set<string>()), [wordByHanzi]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const p = await db.getFirstAsync<PassageRow>('SELECT id, title, topic FROM passages WHERE id = ?', [
        passageId,
      ]);
      const s = await db.getAllAsync<SentenceRow>(
        'SELECT id, seq, text FROM sentences WHERE passage_id = ? ORDER BY seq',
        [passageId]
      );
      if (!cancelled) {
        setPassage(p);
        setSentences(s);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [db, passageId]);

  function handleWordPress(word: WordRow | { hanzi: string }) {
    setSelectedWord(word);
    if ('id' in word) {
      addToReviewQueue(db, 'word', word.id);
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: passage?.title ?? '' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.writeRow}>
          <Link href={{ pathname: '/write/gapfill/[id]', params: { id: String(passageId) } }} asChild>
            <Pressable style={styles.writeButton}>
              <Text style={styles.writeButtonText}>完成句子 · Gap-fill</Text>
            </Pressable>
          </Link>
          <Link href={{ pathname: '/quiz/[id]', params: { id: String(passageId) } }} asChild>
            <Pressable style={styles.writeButton}>
              <Text style={styles.writeButtonText}>测验 · Quiz</Text>
            </Pressable>
          </Link>
        </View>

        {!wordByHanzi ? (
          <Text style={styles.loading}>Loading…</Text>
        ) : (
          sentences.map((sentence) => (
            <SentenceView
              key={sentence.id}
              text={sentence.text}
              dictionary={dictionary}
              wordByHanzi={wordByHanzi}
              pinyinVisible={pinyinVisible}
              onWordPress={handleWordPress}
            />
          ))
        )}
      </ScrollView>

      <Pressable style={styles.pinyinToggle} onPress={togglePinyin}>
        <Text style={styles.pinyinToggleText}>拼音 {pinyinVisible ? '开' : '关'}</Text>
      </Pressable>

      <WordPopup word={selectedWord} onClose={() => setSelectedWord(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  loading: { textAlign: 'center', marginTop: 40, color: '#888' },
  writeRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  writeButton: {
    flex: 1,
    backgroundColor: '#eee',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  writeButtonText: { fontSize: 13, fontWeight: '600', color: '#333' },
  pinyinToggle: {
    position: 'absolute',
    top: 12,
    right: 16,
    backgroundColor: '#eee',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  pinyinToggleText: { fontSize: 13, fontWeight: '600' },
});
