import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type WordRow = { id: number; hanzi: string; pinyin: string; gloss_en: string };
type CompositionRow = { id: number; body: string; created_at: string };

export default function ComposeScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const db = useSQLiteContext();

  const [word, setWord] = useState<WordRow | null>(null);
  const [body, setBody] = useState('');
  const [past, setPast] = useState<CompositionRow[]>([]);
  const [savedNotice, setSavedNotice] = useState(false);

  const loadPast = useCallback(async () => {
    const rows = await db.getAllAsync<CompositionRow>(
      'SELECT id, body, created_at FROM compositions WHERE prompt_word_id = ? ORDER BY created_at DESC',
      [wordId]
    );
    setPast(rows);
  }, [db, wordId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const row = await db.getFirstAsync<WordRow>(
        'SELECT id, hanzi, pinyin, gloss_en FROM words WHERE id = ?',
        [wordId]
      );
      if (!cancelled) setWord(row);
    })();
    loadPast();
    return () => {
      cancelled = true;
    };
  }, [db, wordId, loadPast]);

  async function handleSave() {
    if (!body.trim()) return;
    await db.runAsync(
      "INSERT INTO compositions (prompt_word_id, body, created_at) VALUES (?, ?, datetime('now'))",
      [wordId, body.trim()]
    );
    setBody('');
    setSavedNotice(true);
    await loadPast();
    setTimeout(() => setSavedNotice(false), 2000);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: '造句' }} />
      {word && (
        <View style={styles.wordCard}>
          <Text style={styles.hanzi}>{word.hanzi}</Text>
          <Text style={styles.pinyin}>{word.pinyin}</Text>
          <Text style={styles.gloss}>{word.gloss_en}</Text>
        </View>
      )}
      <Text style={styles.instruction}>用这个词造一个句子 · Write a sentence using this word</Text>

      <TextInput
        style={styles.input}
        multiline
        placeholder="在这里写句子…"
        value={body}
        onChangeText={setBody}
      />

      <Pressable style={[styles.saveButton, !body.trim() && styles.disabled]} disabled={!body.trim()} onPress={handleSave}>
        <Text style={styles.saveButtonText}>保存 · Save</Text>
      </Pressable>
      {savedNotice && <Text style={styles.savedNotice}>已保存 · Saved</Text>}

      <Text style={styles.aiNote}>AI feedback isn't available yet — coming in a later phase once a Claude API key can be added in Settings.</Text>

      {past.length > 0 && (
        <View style={styles.pastSection}>
          <Text style={styles.pastTitle}>我的造句 · My sentences</Text>
          {past.map((c) => (
            <View key={c.id} style={styles.pastItem}>
              <Text style={styles.pastBody}>{c.body}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 40 },
  wordCard: { alignItems: 'center', marginBottom: 16 },
  hanzi: { fontSize: 32, fontWeight: '700' },
  pinyin: { fontSize: 16, color: '#2563eb' },
  gloss: { fontSize: 14, color: '#666' },
  instruction: { fontSize: 14, color: '#666', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 14,
    fontSize: 18,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: 16,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabled: { opacity: 0.4 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  savedNotice: { textAlign: 'center', color: '#16a34a', marginTop: 8, fontWeight: '600' },
  aiNote: { fontSize: 12, color: '#999', marginTop: 16, textAlign: 'center' },
  pastSection: { marginTop: 32 },
  pastTitle: { fontSize: 15, fontWeight: '600', marginBottom: 8, color: '#333' },
  pastItem: { backgroundColor: '#f5f5f5', borderRadius: 10, padding: 12, marginBottom: 8 },
  pastBody: { fontSize: 16 },
});
