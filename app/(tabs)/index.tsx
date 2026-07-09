import { Link } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppStore } from '../../store/useAppStore';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const levelMode = useAppStore((state) => state.levelMode);
  const [wordCounts, setWordCounts] = useState<{ hsk4: number; hsk5: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadCounts() {
      const hsk4 = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM words WHERE hsk_level <= 4'
      );
      const hsk5 = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM words WHERE hsk_level = 5 AND in_hsk4plus_subset = 1'
      );
      if (!cancelled) {
        setWordCounts({ hsk4: hsk4?.count ?? 0, hsk5: hsk5?.count ?? 0 });
      }
    }
    loadCounts();
    return () => {
      cancelled = true;
    };
  }, [db]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>读写四</Text>
      <Text style={styles.subtitle}>DúXiěSì — Read-Write-4</Text>
      <Text style={styles.mode}>Mode: {levelMode === 'hsk4' ? 'HSK4' : 'HSK4+'}</Text>
      {wordCounts ? (
        <Text style={styles.counts}>
          {wordCounts.hsk4} HSK1-4 words · {wordCounts.hsk5} HSK5+ words loaded
        </Text>
      ) : (
        <Text style={styles.counts}>Loading word database…</Text>
      )}
      <Link href="/library" asChild>
        <Pressable style={styles.continueButton}>
          <Text style={styles.continueButtonText}>继续阅读 · Continue Reading</Text>
        </Pressable>
      </Link>
      <Link href="/practice/select" asChild>
        <Pressable style={styles.practiceButton}>
          <Text style={styles.practiceButtonText}>写字练习 · Practice Writing</Text>
        </Pressable>
      </Link>
      <Link href="/practice" asChild>
        <Pressable style={styles.dueButton}>
          <Text style={styles.dueButtonText}>今日复习 · Due Review</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontSize: 40, fontWeight: '700' },
  subtitle: { fontSize: 16, color: '#666' },
  mode: { marginTop: 16, fontSize: 14, fontWeight: '600' },
  counts: { fontSize: 14, color: '#333' },
  continueButton: {
    marginTop: 24,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  continueButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  practiceButton: {
    marginTop: 12,
    backgroundColor: '#eee',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  practiceButtonText: { color: '#333', fontSize: 15, fontWeight: '600' },
  dueButton: { marginTop: 8, paddingVertical: 8, paddingHorizontal: 16 },
  dueButtonText: { color: '#2563eb', fontSize: 13, fontWeight: '600' },
});
