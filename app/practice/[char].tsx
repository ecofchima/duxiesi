import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { CharacterPractice } from '../../components/CharacterPractice';
import { loadStrokes, type StrokeEntry } from '../../lib/strokes';

type CharacterRow = { hanzi: string; pinyin: string | null; gloss_en: string | null };

export default function SingleCharacterPracticeScreen() {
  const { char } = useLocalSearchParams<{ char: string }>();
  const db = useSQLiteContext();
  const [row, setRow] = useState<CharacterRow | null>(null);
  const [strokeEntry, setStrokeEntry] = useState<StrokeEntry | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await db.getFirstAsync<CharacterRow>(
        'SELECT hanzi, pinyin, gloss_en FROM characters WHERE hanzi = ?',
        [char]
      );
      if (!cancelled) setRow(r);
    })();
    loadStrokes().then((strokes) => {
      if (!cancelled) setStrokeEntry(strokes[char] ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [db, char]);

  return (
    <View style={styles.content}>
      <Stack.Screen options={{ title: '写字练习' }} />
      {strokeEntry === undefined ? (
        <ActivityIndicator />
      ) : strokeEntry ? (
        <CharacterPractice
          hanzi={char}
          pinyin={row?.pinyin}
          glossEn={row?.gloss_en}
          strokeEntry={strokeEntry}
        />
      ) : (
        <Text style={styles.empty}>No stroke data for this character yet.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  empty: { color: '#888', marginTop: 40 },
});
