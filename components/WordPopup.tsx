import { Link } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { WordRow } from '../hooks/useWordDictionary';

type Props = {
  word: WordRow | { hanzi: string } | null;
  onClose: () => void;
};

function isKnownWord(word: Props['word']): word is WordRow {
  return !!word && 'id' in word;
}

export function WordPopup({ word, onClose }: Props) {
  const db = useSQLiteContext();
  const [canPracticeWriting, setCanPracticeWriting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!word || word.hanzi.length !== 1) {
      setCanPracticeWriting(false);
      return;
    }
    db.getFirstAsync<{ hanzi: string }>(
      'SELECT hanzi FROM characters WHERE hanzi = ? AND stroke_count IS NOT NULL',
      [word.hanzi]
    ).then((row) => {
      if (!cancelled) setCanPracticeWriting(!!row);
    });
    return () => {
      cancelled = true;
    };
  }, [db, word]);

  return (
    <Modal visible={!!word} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          {word ? (
            isKnownWord(word) ? (
              <>
                <Text style={styles.hanzi}>{word.hanzi}</Text>
                <Text style={styles.pinyin}>{word.pinyin}</Text>
                <Text style={styles.badge}>
                  HSK{word.hsk_level}
                  {word.in_hsk4plus_subset ? ' · HSK4+' : ''}
                </Text>
                <Text style={styles.gloss}>{word.gloss_en}</Text>
              </>
            ) : (
              <>
                <Text style={styles.hanzi}>{word.hanzi}</Text>
                <Text style={styles.newWordNote}>生词 · not in the HSK4/5 list yet</Text>
              </>
            )
          ) : null}
          <View style={styles.actionRow}>
            {word && canPracticeWriting && (
              <Link
                href={{ pathname: '/practice/[char]', params: { char: word.hanzi } }}
                asChild
                onPress={onClose}
              >
                <Pressable style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>练字 · Practice writing</Text>
                </Pressable>
              </Link>
            )}
            {isKnownWord(word) && (
              <Link
                href={{ pathname: '/write/compose/[wordId]', params: { wordId: String(word.id) } }}
                asChild
                onPress={onClose}
              >
                <Pressable style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>造句 · Compose</Text>
                </Pressable>
              </Link>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 6,
  },
  hanzi: { fontSize: 36, fontWeight: '700' },
  pinyin: { fontSize: 18, color: '#2563eb' },
  badge: { fontSize: 12, color: '#888', textTransform: 'uppercase' },
  gloss: { fontSize: 16, marginTop: 8, color: '#333' },
  newWordNote: { fontSize: 14, color: '#888', marginTop: 8 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  actionButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
