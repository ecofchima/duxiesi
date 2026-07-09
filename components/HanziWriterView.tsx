import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { buildHanziWriterHtml, type HanziWriterMode } from '../lib/hanziWriterHtml';
import type { StrokeEntry } from '../lib/strokes';

export type QuizStrokeEvent = {
  strokeNum: number;
  mistakesOnStroke: number;
  totalMistakes: number;
  strokesRemaining: number;
};

export type QuizResult = { totalMistakes: number };

export type HanziWriterViewHandle = { replay: () => void };

type Props = {
  hanzi: string;
  strokeEntry: StrokeEntry;
  mode: HanziWriterMode;
  onMistake?: (event: QuizStrokeEvent) => void;
  onCorrectStroke?: (event: QuizStrokeEvent) => void;
  onQuizComplete?: (result: QuizResult) => void;
};

export const HanziWriterView = forwardRef<HanziWriterViewHandle, Props>(function HanziWriterView(
  { hanzi, strokeEntry, mode, onMistake, onCorrectStroke, onQuizComplete },
  ref
) {
  const webviewRef = useRef<WebView>(null);
  const html = useMemo(() => buildHanziWriterHtml(hanzi, strokeEntry, mode), [hanzi, strokeEntry, mode]);

  useImperativeHandle(ref, () => ({
    replay: () => {
      webviewRef.current?.injectJavaScript('window.replay && window.replay(); true;');
    },
  }));

  function handleMessage(event: WebViewMessageEvent) {
    const payload = JSON.parse(event.nativeEvent.data);
    if (payload.type === 'mistake') onMistake?.(payload);
    if (payload.type === 'correctStroke') onCorrectStroke?.(payload);
    if (payload.type === 'complete') onQuizComplete?.({ totalMistakes: payload.totalMistakes });
  }

  return (
    <View style={styles.container}>
      <WebView
        key={`${hanzi}-${mode}`}
        ref={webviewRef}
        originWhitelist={['*']}
        source={{ html }}
        onMessage={handleMessage}
        style={styles.webview}
        scrollEnabled={false}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: { width: 300, height: 300 },
  webview: { flex: 1, backgroundColor: 'transparent' },
});
