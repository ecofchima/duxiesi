import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

export type StrokeEntry = { strokes: string[]; medians: number[][][] };
type StrokeMap = Record<string, StrokeEntry>;

let cache: StrokeMap | null = null;
let loading: Promise<StrokeMap> | null = null;

export function loadStrokes(): Promise<StrokeMap> {
  if (cache) return Promise.resolve(cache);
  if (loading) return loading;

  loading = (async () => {
    const asset = Asset.fromModule(require('../assets/data/strokes.dat'));
    await asset.downloadAsync();
    const file = new File(asset.localUri ?? asset.uri);
    const content = await file.text();
    cache = JSON.parse(content) as StrokeMap;
    return cache;
  })();

  return loading;
}
