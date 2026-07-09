# 读写四 (DúXiěSì) — HSK4 Reading & Writing Trainer

A mobile app for practicing HSK4-level Chinese reading and writing: short stories, news, and
culture passages with tap-to-translate words, sentence-by-sentence comprehension quizzes,
stroke-order writing practice, and sentence-building exercises — all built around a real,
curated HSK1-4 vocabulary list (plus a curated HSK5 subset in "HSK4+" mode).

Built entirely with [Claude Code](https://claude.com/claude-code).

## Download & install (Android)

1. Go to the [**Releases page**](https://github.com/ecofchima/duxiesi/releases/latest) and
   download `duxiesi.apk`.
2. Open the downloaded file on your Android phone. You'll likely see a warning about
   "installing from unknown sources" — this is expected for an app installed outside the Play
   Store. Allow your browser/file manager to install it, just for this one file.
3. Open the app. On first launch, it seeds its local database (word lists, ~90 reading
   passages, character stroke data) — this takes a few seconds, only happens once.

There is currently no iOS build (would need an Apple Developer account to distribute outside
TestFlight) and no Play Store listing (this is a personal/hobby project, distributed directly
as an APK).

## What's inside

- **Reading (读)** — story / news / culture passages, ~30 each, tap any word for pinyin +
  meaning + HSK level, sentence-by-sentence, then a comprehension quiz.
- **Writing (写)** — pick 10-20 characters and practice stroke order (Hanzi Writer) or pinyin
  identification; gap-fill sentence-building exercises; free-text composition practice.
- Fully offline after the first launch — no account, no server, no tracking.

Audio (text-to-speech) is intentionally not included in this build — see `PLAN.md` for why.

## For developers

Full product plan, phase-by-phase build history, and implementation notes (including real bugs
hit and fixed along the way) are in [`PLAN.md`](./PLAN.md).

```
npm install
npx expo start
```

Requires the Expo Go app (check `package.json`'s `expo` version against what your Expo Go app
currently supports — see `PLAN.md` for why this matters) or a custom dev client. To build your
own standalone APK: `npx eas-cli build --platform android --profile preview`.

If you want to build a version of this app for a different HSK level, see the generalized
build guide referenced in `PLAN.md`'s build notes.

## License

Personal project, shared as-is. Word list data derived from
[drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary)
(CC-BY-SA). Character stroke data derived from
[Make Me a Hanzi](https://github.com/skishore/makemeahanzi) via
[hanzi-writer-data](https://github.com/chanind/hanzi-writer-data). Stroke animation via
[Hanzi Writer](https://github.com/chanind/hanzi-writer) (MIT).
