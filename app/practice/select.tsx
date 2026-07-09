import { Link, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

const MIN_SELECTION = 10;
const MAX_SELECTION = 20;

type CharacterOption = { hanzi: string; pinyin: string; gloss_en: string; hsk_level: number };

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function SelectCharactersScreen() {
  const db = useSQLiteContext();
  const [options, setOptions] = useState<CharacterOption[] | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const rows = await db.getAllAsync<CharacterOption>(
        `SELECT c.hanzi as hanzi, c.pinyin as pinyin, c.gloss_en as gloss_en, w.hsk_level as hsk_level
         FROM characters c
         JOIN words w ON w.hanzi = c.hanzi
         WHERE c.pinyin IS NOT NULL AND c.stroke_count IS NOT NULL
         ORDER BY w.hsk_level, c.hanzi`
      );
      if (!cancelled) setOptions(rows);
    })();
    return () => {
      cancelled = true;
    };
  }, [db]);

  const filtered = useMemo(() => {
    if (!options) return [];
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.hanzi.includes(q) || o.pinyin.toLowerCase().includes(q));
  }, [options, query]);

  function toggle(hanzi: string) {
    setSelected((prev) => {
      if (prev.includes(hanzi)) return prev.filter((h) => h !== hanzi);
      if (prev.length >= MAX_SELECTION) return prev;
      return [...prev, hanzi];
    });
  }

  function pickRandom(count: number) {
    if (!options) return;
    setSelected(shuffle(options).slice(0, count).map((o) => o.hanzi));
  }

  const canProceed = selected.length >= MIN_SELECTION;
  const charsParam = selected.join(',');

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: '选择要练习的字' }} />

      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder="搜索汉字或拼音…"
          value={query}
          onChangeText={setQuery}
        />
        <Pressable style={styles.randomButton} onPress={() => pickRandom(15)}>
          <Text style={styles.randomButtonText}>随机 15 个</Text>
        </Pressable>
      </View>

      <Text style={styles.counter}>
        已选 {selected.length} / {MAX_SELECTION}
        {selected.length < MIN_SELECTION ? ` · 至少选择 ${MIN_SELECTION} 个` : ''}
      </Text>

      {options === null ? (
        <Text style={styles.loading}>Loading…</Text>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.hanzi}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = selected.includes(item.hanzi);
            return (
              <Pressable
                style={[styles.row, isSelected && styles.rowSelected]}
                onPress={() => toggle(item.hanzi)}
              >
                <Text style={styles.rowHanzi}>{item.hanzi}</Text>
                <View style={styles.rowText}>
                  <Text style={styles.rowPinyin}>{item.pinyin}</Text>
                  <Text style={styles.rowGloss} numberOfLines={1}>
                    {item.gloss_en}
                  </Text>
                </View>
                <Text style={styles.rowBadge}>HSK{item.hsk_level}</Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            );
          }}
        />
      )}

      {canProceed && (
        <View style={styles.actionRow}>
          <Link href={{ pathname: '/practice/strokes', params: { chars: charsParam } }} asChild>
            <Pressable style={styles.actionButton}>
              <Text style={styles.actionButtonText}>✍️ 笔画练习</Text>
            </Pressable>
          </Link>
          <Link href={{ pathname: '/practice/match', params: { chars: charsParam } }} asChild>
            <Pressable style={styles.actionButton}>
              <Text style={styles.actionButtonText}>🔤 拼音配对</Text>
            </Pressable>
          </Link>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 8 },
  search: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
  },
  randomButton: {
    backgroundColor: '#eee',
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  randomButtonText: { fontSize: 13, fontWeight: '600', color: '#333' },
  counter: { paddingHorizontal: 16, paddingBottom: 8, fontSize: 13, color: '#666' },
  loading: { textAlign: 'center', marginTop: 40, color: '#888' },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rowSelected: { backgroundColor: '#eff6ff' },
  rowHanzi: { fontSize: 24, width: 36 },
  rowText: { flex: 1 },
  rowPinyin: { fontSize: 14, color: '#2563eb' },
  rowGloss: { fontSize: 12, color: '#888' },
  rowBadge: { fontSize: 11, color: '#999' },
  checkmark: { fontSize: 18, color: '#2563eb', fontWeight: '700', width: 20 },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionButtonText: { color: '#fff', fontWeight: '600' },
});
