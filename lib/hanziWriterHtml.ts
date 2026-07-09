import { HANZI_WRITER_SOURCE } from './vendor/hanziWriterSource';
import type { StrokeEntry } from './strokes';

export type HanziWriterMode = 'animate' | 'quiz';

export function buildHanziWriterHtml(character: string, data: StrokeEntry, mode: HanziWriterMode): string {
  const dataJson = JSON.stringify(data);
  const charJson = JSON.stringify(character);

  const modeScript =
    mode === 'quiz'
      ? `
        writer.quiz({
          onCorrectStroke: function (strokeData) { post(Object.assign({ type: 'correctStroke' }, strokeData)); },
          onMistake: function (strokeData) { post(Object.assign({ type: 'mistake' }, strokeData)); },
          onComplete: function (summary) { post({ type: 'complete', totalMistakes: summary.totalMistakes }); }
        });
      `
      : `
        writer.animateCharacter({
          onComplete: function () { post({ type: 'animateComplete' }); }
        });
      `;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
  <style>
    html, body { margin: 0; padding: 0; background: transparent; height: 100%; }
    body { display: flex; align-items: center; justify-content: center; }
    #target { touch-action: none; }
  </style>
</head>
<body>
  <div id="target"></div>
  <script>${HANZI_WRITER_SOURCE}</script>
  <script>
    function post(payload) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    }
    var charData = ${dataJson};
    var writer = HanziWriter.create('target', ${charJson}, {
      width: 300,
      height: 300,
      padding: 20,
      showOutline: true,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 200,
      charDataLoader: function (char, onComplete) { onComplete(charData); }
    });
    window.replay = function () {
      writer.animateCharacter({ onComplete: function () { post({ type: 'animateComplete' }); } });
    };
    ${modeScript}
    post({ type: 'ready' });
  </script>
</body>
</html>
`;
}
