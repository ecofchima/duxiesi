import { useSQLiteContext } from 'expo-sqlite';
import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

type Channel = 'story' | 'news' | 'culture';

const CHANNELS: { key: Channel; label: string }[] = [
  { key: 'story', label: '故事' },
  { key: 'news', label: '新闻' },
  { key: 'culture', label: '文化' },
];

type PassageRow = {
  id: number;
  title: string;
  topic: string | null;
  news_date: string | null;
};

export default function LibraryScreen() {
  const db = useSQLiteContext();
  const [channel, setChannel] = useState<Channel>('story');
  const [passages, setPassages] = useState<PassageRow[]>([]);

  const loadPassages = useCallback(async () => {
    const rows = await db.getAllAsync<PassageRow>(
      'SELECT id, title, topic, news_date FROM passages WHERE channel = ? ORDER BY id',
      [channel]
    );
    setPassages(rows);
  }, [db, channel]);

  useEffect(() => {
    loadPassages();
  }, [loadPassages]);

  return (
    <View style={styles.container}>
      <View style={styles.tabRow}>
        {CHANNELS.map((c) => (
          <Pressable
            key={c.key}
            onPress={() => setChannel(c.key)}
            style={[styles.tabButton, channel === c.key && styles.tabButtonActive]}
          >
            <Text style={[styles.tabLabel, channel === c.key && styles.tabLabelActive]}>{c.label}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={passages}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>暂时没有文章</Text>}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/passage/[id]', params: { id: String(item.id) } }} asChild>
            <Pressable style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.topic ? <Text style={styles.cardTopic}>{item.topic}</Text> : null}
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabRow: { flexDirection: 'row', padding: 12, gap: 8 },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#eee',
  },
  tabButtonActive: { backgroundColor: '#2563eb' },
  tabLabel: { fontSize: 15, color: '#333' },
  tabLabelActive: { color: '#fff', fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
  },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  cardTopic: { marginTop: 4, fontSize: 13, color: '#666' },
  empty: { textAlign: 'center', marginTop: 40, color: '#888' },
});
