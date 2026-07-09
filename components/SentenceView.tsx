import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WordRow } from '../hooks/useWordDictionary';
import { segment } from '../lib/segment';

type Props = {
  text: string;
  dictionary: Set<string>;
  wordByHanzi: Map<string, WordRow>;
  pinyinVisible: boolean;
  onWordPress: (word: WordRow | { hanzi: string }) => void;
};

export function SentenceView({ text, dictionary, wordByHanzi, pinyinVisible, onWordPress }: Props) {
  const tokens = segment(text, dictionary);

  return (
    <View style={styles.tokens}>
      {tokens.map((token, i) => {
        if (token.isPunctuation) {
          return (
            <Text key={i} style={styles.punctuation}>
              {token.text}
            </Text>
          );
        }
        const word = wordByHanzi.get(token.text);
        return (
          <Pressable
            key={i}
            onPress={() => onWordPress(word ?? { hanzi: token.text })}
            style={styles.tokenColumn}
          >
            {pinyinVisible && word ? <Text style={styles.pinyin}>{word.pinyin}</Text> : null}
            <Text style={[styles.hanzi, !token.isWord && styles.newWord]}>{token.text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tokens: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 14 },
  tokenColumn: { alignItems: 'center', paddingHorizontal: 1 },
  pinyin: { fontSize: 11, color: '#2563eb' },
  hanzi: { fontSize: 20, lineHeight: 28 },
  newWord: { color: '#b45309', borderBottomWidth: 1, borderBottomColor: '#fbbf24', borderStyle: 'dotted' },
  punctuation: { fontSize: 20, lineHeight: 28, alignSelf: 'flex-end' },
});
