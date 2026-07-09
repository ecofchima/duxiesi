# HSK4 Reading & Writing Trainer — Build Plan for Claude Code

A mobile app for one learner preparing for HSK4, focused on the two weakest skills: **reading** and **writing**. Learning is visual, sentence-based, and audio-supported, built around Chinese stories, news, and famous speeches/culture (classical and modern).

---

## 1. Product Vision

**Name (working):** 读写四 (DúXiěSì) — "Read-Write-4"

**Core promise:** Every session, you read something you enjoy (a story, news item, or cultural speech excerpt adapted to HSK4 level), hear it spoken aloud, and then *produce* the language by writing characters and sentences from it. Weak items go into a spaced-repetition queue.

**Design principles:**
1. **Sentence-first, not flashcard-first.** Words are always shown inside real sentences with audio.
2. **Input → Output loop.** Everything you read becomes writing practice (dictation, stroke practice, gap-fill, short composition).
3. **Content you love.** Three content channels: 故事 (stories), 新闻 (news-style articles), 文化/演讲 (culture & speeches — e.g., classical poetry, chengyu origin stories, retellings of famous modern speeches).
4. **Two difficulty modes.** A global mode switch controls all content and exercises:
   - **HSK4 mode:** strict HSK4 vocabulary (~1,200 words / ~1,064 characters); anything outside the list is treated as a highlighted "new word."
   - **HSK4+ mode (near HSK5):** HSK4 base plus a curated ~600-word high-frequency HSK5 subset; passages are 20–40% longer, sentences use more complex structures (把/被, complements, formal connectors like 因此/然而/尽管), pinyin toggle defaults off, and glosses require an extra tap. Deliberately a little harder than the exam, so the real test feels easy.
   - Both modes share one SRS queue; HSK5-tagged items are visually badged so progress toward each level is visible.
5. **Real, current language.** News passages are grounded in actual current events and contemporary word usage (see §3), not evergreen filler — so the vocabulary you learn matches how Chinese is written today.
6. **No locks, ever.** Every passage, exercise, and character is open from day one. There is no path, no gating, no "complete X to unlock Y" — you jump wherever you want. Progress tracking shows what you've done, never what you're allowed to do.
7. **Presence, not points-pressure.** Gamification is social and session-based (Fortnite-style: see who's online, drop into a duel, chat), not streak-guilt and locked skill trees (Duolingo-style). The only competitive loop is live, opt-in duels between learners.
8. **Chinese-only social space.** All chat between learners is enforced 中文-only — the social layer *is* practice.

---

## 2. Core Features (MVP)

### A. Reading Mode ("读")
- Library of short passages (150–300 characters each) in the three channels.
- Tap any word → popup with pinyin, meaning, HSK level, example sentence, audio.
- Toggle pinyin ruby text above characters (off by default to force character reading).
- Sentence-by-sentence audio playback (tap a sentence to hear it; adjustable speed 0.7x–1.2x).
- After reading: 3–5 comprehension questions (multiple choice + true/false), HSK4 exam style.
- Any word the user taps or gets wrong is auto-added to the review queue.

### B. Writing Mode ("写")
Four exercise types, all sourced from passages the user has read:
1. **Stroke practice:** animated stroke order + trace-and-quiz using Hanzi Writer. Grades stroke order and shape.
2. **Dictation (听写):** hear a sentence, write it — either by handwriting each character in the Hanzi Writer quiz canvas, or by typing with pinyin IME and self-checking.
3. **Gap-fill / sentence reordering:** rebuild sentences from the passage (mirrors HSK4 书写 part 1: 完成句子).
4. **Picture/prompt composition:** write a sentence using a target word (mirrors HSK4 书写 part 2: 看图用词造句). Optional: send to Claude API for corrections and a model answer.

### C. Spaced Repetition ("复习")
- SM-2 style scheduler (simple, local, no account needed).
- Review items are *sentences with a target word/character*, never isolated characters.
- Each review card: hear audio → recall meaning → write the character(s).
- Daily review goal + streak counter.

### D. Study Together ("一起学") — social layer
- **Presence lobby:** a simple list of friends/learners showing who is online right now and what they're doing (阅读中 / 写字中 / 空闲), with a small green dot — glanceable, Fortnite-lobby style. Friends are added by short friend code; no public matchmaking in MVP.
- **Chinese-only chat:** 1-to-1 text chat where messages must be Chinese. The client rejects any message containing Latin letters or non-Chinese script before sending (Han characters, Chinese punctuation, numbers, and emoji allowed), with a friendly nudge: 请用中文！Tap any word in a received message to get the same pinyin/gloss popup as the Reader — chat doubles as reading practice.
- **Duels (对战), launched from inside a chat:** tap ⚔️ to challenge the person you're chatting with. Both players get the *same* 10 cards drawn from the shared HSK pool (respecting each mode setting is skipped here — duels always use the challenger's mode). Card types are mixed:
  1. **Translation:** see the hanzi sentence/word → pick the correct English meaning (4 options).
  2. **Strokes:** write the target character in the Hanzi Writer quiz canvas; graded on stroke correctness.
  3. **Pinyin:** see the character → type the pinyin with tone number (e.g., `xue2`).
- Scoring: correct answer = points, faster of the two on each card gets a small bonus. Live per-card results appear as messages in the same chat ("第3题：你 ✅ 3.2s ｜ 对方 ❌"), and the winner is announced in-chat with a rematch button. Missed items go into *your* SRS queue — losing a duel literally schedules your studying.
- **No leagues, no XP walls, no lock-outs.** Duel history and a simple head-to-head record per friend are the only persistent stats.

### E. Progress
- Characters mastered vs. HSK4 total (visual grid of all HSK4 characters, colored by mastery).
- Reading stats (passages completed per channel), writing accuracy trend.

---

## 3. Content Strategy

### Bundled content (ship with the app)
- **Official HSK4 word list** (public data; several open-source JSON versions exist, e.g., `hsk-vocabulary` datasets on GitHub) with pinyin + English glosses.
- **HSK5 word list**, from the same open datasets, with a curated ~600-word high-frequency subset flagged for HSK4+ mode (curation can be done once with Claude during development: pick the HSK5 words most common in modern news and everyday prose).
- **Character data:** Hanzi Writer's open stroke data (from Make Me a Hanzi project).
- **Seed passages (30–50):** generated during development with Claude, constrained to HSK4 vocab:
  - Stories: original short stories, folk tale retellings (愚公移山, 塞翁失马, chengyu stories — public domain material).
  - News: a small evergreen starter set only — real current news comes from the in-app generation flow below.
  - Culture/speeches: classical poems with commentary (李白, 杜甫 — public domain), retellings *about* famous modern speeches and figures rather than verbatim transcripts (avoids copyright issues with modern speech texts; the app describes and summarizes in HSK4 language instead of reproducing them).

### Generated content (in-app, requires Claude API key)
- "New passage" button calls the Claude API with a strict system prompt: vocabulary whitelist **for the active mode** (HSK4 only, or HSK4 + HSK5 subset), target length, chosen channel/topic, output as structured JSON (passage, pre-segmented sentence list, new-word list, comprehension questions).
- **Current news pipeline ("今日新闻"):** for the news channel, the API call enables Claude's built-in web search tool. Claude searches for real, recent news on the chosen topic (technology, environment, sports, China, world), then rewrites it as an original level-appropriate article — real events, real contemporary word usage (words like 人工智能, 短视频, 直播, 外卖 appear naturally), summarized in the app's own words rather than copying source text. Each article stores its date and topic so the feed feels like an actual graded newspaper.
- In HSK4+ mode, generation is explicitly instructed to include 5–10 target HSK5-subset words per passage and mark them, so harder vocabulary is introduced systematically rather than randomly.
- Passages are cached locally so they can be re-read offline; a daily "refresh news" action keeps the feed current.

### Audio
- **MVP:** on-device TTS via `expo-speech` with a zh-CN voice (free, offline-capable, quality is acceptable).
- **Upgrade path:** cloud TTS (e.g., Azure or Google neural zh-CN voices) with audio files cached locally — noticeably more natural for long-form listening.

---

## 4. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Expo (React Native) + TypeScript** | One codebase for iOS/Android; test instantly on your phone with Expo Go; Claude Code works very well with it |
| Navigation | Expo Router | File-based, simple |
| Character writing | **Hanzi Writer** rendered in a `react-native-webview` | Battle-tested stroke animation + quiz grading; WebView bridge is the standard RN approach |
| Audio | `expo-speech` (MVP) → cloud TTS later | Free, no keys needed to start |
| Storage | `expo-sqlite` (passages, SRS state, progress) + `AsyncStorage` (settings) | Fully offline, no backend |
| AI (optional) | Anthropic API (Claude) for passage generation + writing feedback | Key stored in app settings, entered by the user |
| State | Zustand | Lightweight |
| Social backend | **Supabase** (Auth, Postgres, Realtime) | Free tier covers a small learner group; Realtime channels give presence + chat + live duel sync out of the box; official Expo/React Native SDK; no server code to maintain |

**Learning core stays offline-first.** Reading, writing, SRS, and progress all run on-device with no account. Supabase is required only for the Study Together tab — the app works fully solo without signing in.

---

## 5. Data Model (SQLite)

```
words(id, hanzi, pinyin, gloss_en, hsk_level, in_hsk4plus_subset)
characters(id, hanzi, pinyin, gloss_en, stroke_count)
passages(id, channel, title, body, level_mode[hsk4|hsk4plus], news_date, topic, source, created_at, is_generated)
sentences(id, passage_id, seq, text, pinyin, translation)
sentence_words(sentence_id, word_id)
questions(id, passage_id, type, prompt, options_json, answer)
srs_items(id, type[word|char|sentence], ref_id, ease, interval_days, due_date, lapses)
attempts(id, srs_item_id, exercise_type, correct, ts)
settings(key, value)
```

**Server-side (Supabase Postgres), Study Together only:**

```
profiles(id, display_name, friend_code, mode, last_seen_at, current_activity)
friendships(user_a, user_b, status)
messages(id, chat_id, sender_id, text, sent_at)          -- Chinese-only, validated client + DB check
duels(id, chat_id, challenger_id, opponent_id, mode, status, winner_id, created_at)
duel_cards(id, duel_id, seq, card_type[translation|strokes|pinyin], word_id, payload_json)
duel_answers(duel_id, card_seq, user_id, correct, ms_elapsed)
```

Presence (online dot + current activity) uses Supabase Realtime presence channels, not a table.

---

## 6. Screens

1. **Home** — daily goal, due reviews count, "continue reading," streak.
2. **Library** — three channel tabs (故事 / 新闻 / 文化), passage cards with difficulty badge and % known words.
3. **Reader** — passage view: tappable words, pinyin toggle, sentence audio, then quiz.
4. **Writing session** — mixed exercise queue (stroke → dictation → gap-fill → composition).
5. **Review** — SRS session.
6. **Study Together (一起学)** — presence lobby, friends list with online dots, chat threads (Chinese-only) with the ⚔️ duel button, live duel screen, head-to-head records.
7. **Progress** — HSK4 character grid, stats.
8. **Settings** — TTS speed/voice, pinyin defaults, Claude API key, daily goal, display name & friend code.

---

## 7. Build Phases (Claude Code roadmap)

Work in a git repo; test each phase on your phone via `npx expo start` + Expo Go before moving on.

### Phase 0 — Scaffold (½ day)
Prompt Claude Code to: create an Expo TypeScript app with Expo Router, Zustand, expo-sqlite; set up the data model above with a migration/seed script; import open-source HSK4 **and HSK5** word list JSONs into the DB, with the curated HSK4+ subset flagged.

### Phase 1 — Reader (1–2 days)
- Passage screen with word segmentation (bundle a small segmenter, or pre-segment sentences at generation time and store `sentence_words` — pre-segmentation is simpler and recommended).
- Tap-word popup, pinyin toggle, `expo-speech` sentence playback.
- Comprehension quiz screen; wrong answers → SRS queue.
- Seed 10 hand-generated passages to test with.

### Phase 2 — Hanzi Writer integration (1–2 days)
- WebView component wrapping Hanzi Writer with a JS bridge: `animate(char)`, `quiz(char)` → returns pass/fail + mistake count.
- Stroke practice screen fed by SRS due characters.

### Phase 3 — Writing exercises (2 days)
- Dictation flow (audio → handwrite each character in the quiz canvas → grade).
- Gap-fill and sentence-reorder exercises auto-generated from stored sentences.
- Composition screen (free text input; local save; optional Claude feedback if API key present).

### Phase 4 — SRS engine (1 day)
- SM-2 scheduler over `srs_items`; unified review session mixing card types; streaks and daily goal.

### Phase 5 — Content generation & live news (1–2 days)
- Settings field for Anthropic API key + global HSK4 / HSK4+ mode switch (also surfaced on Home).
- "Generate passage" flow with a strict JSON-output prompt: vocabulary whitelist for the active mode; in HSK4+ mode require 5–10 flagged HSK5-subset words. Validate output against the DB word lists and flag out-of-list words as "new word" callouts.
- "今日新闻" flow: same call but with Claude's web search tool enabled — search real current news on a chosen topic, then produce an original level-appropriate rewrite (summarized, never copied) with date and topic metadata.
- Cache generated passages + pre-segmented sentences in SQLite; add a daily news-refresh action on the Library news tab.

### Phase 6 — Study Together (3–4 days)
- Set up a Supabase project; anonymous/email auth, `profiles` with generated friend codes, Row Level Security so users only see their friends' data.
- Presence lobby via Realtime presence channels (online status + current activity string).
- Chat: Realtime-synced messages; client-side Chinese-only validator (allow Han characters `\p{Script=Han}`, Chinese punctuation, digits, emoji; reject anything with Latin/other scripts) plus a DB check constraint as backstop; tap-word gloss popup reusing the Reader component.
- Duels: challenge flow creates a `duels` row + 10 `duel_cards` drawn server-side (a Supabase Edge Function guarantees both players get identical cards and answers stay hidden); each answer is submitted with elapsed ms; per-card results and the final winner are posted into the chat; missed items are written into the local SRS queue; rematch button.
- Important: keep the whole tab optional — if not signed in, the rest of the app is untouched.

### Phase 7 — Polish & install on phone
- Progress screens, dark mode, haptics on stroke success.
- Build a standalone install: `eas build` (Android APK is easiest for personal use; iOS requires an Apple Developer account or running via Expo Go/dev build).

**Total estimate: ~10–14 focused days with Claude Code.**

---

## 8. Example Claude Code kickoff prompt

> Create an Expo (React Native, TypeScript) app called duxiesi using Expo Router, Zustand, and expo-sqlite. Implement this schema: [paste §5]. Add a seed script that loads `data/hsk4.json` (word list) into the DB. Create a Library screen with three tabs (stories, news, culture) reading from the passages table, and a Reader screen that renders a passage sentence-by-sentence with tappable words showing pinyin/gloss from the words table, a pinyin toggle, and per-sentence audio via expo-speech (zh-CN). I will test on my phone with Expo Go after each step.

Then proceed phase by phase, one prompt per phase, referencing this plan file (keep it in the repo root as `PLAN.md` so Claude Code can read it).

---

## 9. Risks & notes

- **Modern speech texts are copyrighted.** Use public-domain classical material verbatim; for modern figures/speeches, generate original HSK4-level passages *about* them instead of reproducing transcripts.
- **Word segmentation** is the trickiest NLP piece — sidestep it by storing pre-segmented sentences (generation-time segmentation by Claude, verified against the HSK word list).
- **Handwriting grading** via Hanzi Writer checks stroke order/shape per character; free composition grading needs the Claude API.
- **expo-speech voice quality** varies by device; plan the cloud-TTS upgrade if listening becomes a core habit.
- **HSK4+ difficulty calibration:** if the near-HSK5 mode feels discouraging, tune it (fewer HSK5 words per passage, glosses one tap closer) rather than abandoning it — the goal is productive struggle, not frustration.
- **Live news requires connectivity and an API key;** the app should degrade gracefully to cached and bundled passages offline.
- **Chinese-only enforcement is a filter, not a guarantee of quality** — it blocks other scripts, not bad Chinese. That's fine: imperfect Chinese between learners *is* the practice. Add a block/remove-friend action as the only moderation needed for a friends-only system.
- **Duel fairness:** card selection and answer keys must live server-side (Edge Function); if generated on one client, the other player could be fed different or leaked cards.
- **Cheating tolerance:** with friends-only play and no leaderboards, light anti-cheat (server timing, hidden answers) is enough — don't over-engineer.

## 10. Stretch ideas (post-MVP)
- Handwriting recognition for full-sentence dictation (ML Kit Digital Ink).
- HSK4 mock exam mode with timing.
- Import a specific article via URL and auto-adapt it to the active mode's vocabulary.
- Full HSK5 mode once HSK4 is passed — the two-mode architecture makes this a data change, not a rebuild.
- Group duels (3–4 players) and "read the same passage together, then duel on its vocabulary."
- Public matchmaking with skill-based pairing, if the friend group outgrows itself.
- Shadowing mode: record yourself reading a sentence and compare.

---

## Phase 0 implementation notes (as built)

- Word lists sourced from [drkameleon/complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (old/2010 HSK standard, CC-BY-SA), transformed by `scripts/build-word-lists.js` into `assets/data/hsk4.json` (1,193 words, cumulative HSK1-4) and `assets/data/hsk5.json` (1,298 words, top 600 by frequency rank flagged `in_hsk4plus_subset`).
- `db/schema.ts` holds the raw DDL for the §5 schema; `db/seed.ts` bulk-inserts the word lists; `db/index.ts` runs a `PRAGMA user_version`-gated migration on first launch via `SQLiteProvider`'s `onInit`.
- Character stroke data (Hanzi Writer / Make Me a Hanzi) is intentionally deferred to Phase 2, per the roadmap.
- Built on Expo SDK 57 (React Native 0.86, React 19.2). The template's `expo-router`/`react-dom` peer versions were slightly out of sync at scaffold time — installs in this repo use `--legacy-peer-deps` until upstream catches up.

## Phase 1 implementation notes (as built)

- `lib/segment.ts` — a forward maximum-matching segmenter (no NLP dependency) used both at seed time (`db/seed-passages.ts`, to populate `sentence_words`) and at render time (`components/SentenceView.tsx`, to produce tappable spans). Same algorithm, same dictionary, so what gets tapped always matches what's stored.
- `content/passages.ts` — 10 hand-written HSK4-level passages (4 story / 3 news / 3 culture), raw sentence text only, no manual tokenization; segmentation is fully automatic against the seeded `words` table.
- **Content-quality caveat:** spot-checking the segmenter against the seed passages showed ~14% of non-punctuation tokens fall outside the HSK1-4 word list. Some of that is intentional (proper nouns, literary vocabulary in the folk-tale content). But some is a real gap in the upstream `complete-hsk-vocabulary` "old" (2010 standard) dataset: common characters like 山/天/说/子/起/步 have no standalone old-standard entry there (only appear inside compounds), even though they're basic HSK1-2 vocabulary in the actual official list. Verified this against the dataset's own master file, so it's a source-data limitation, not a bug in `build-word-lists.js`. Worth revisiting with a small supplementary single-character list if the reading flow feels too choppy in practice.
- Quiz wrong-answer handling enqueues *all* words in the passage into the SRS queue (not per-question), since the `questions` table has no `sentence_id` column to pinpoint which sentence a question targets — simpler than extending the schema for Phase 1.
- Reader's pinyin toggle shows word-level pinyin (not per-character ruby text), since the word list only has whole-word pinyin.
- Verification for this phase: `tsc --noEmit`, `expo-doctor` (20/20), and fetching the compiled Metro web bundle to confirm no resolution/runtime errors, plus a standalone Node script exercising the segmenter against the real seeded word lists and passage content. Not yet tested interactively on-device via Expo Go — do that before calling Phase 1 fully done.

## Phase 2 implementation notes (as built)

- Followed PLAN.md's original WebView approach (confirmed with the user over a native-SVG alternative found during research — `@jamsch/react-native-hanzi-writer` — which was rejected to avoid adding Reanimated 4/Worklets/gesture-handler as new native deps on top of an already-bleeding-edge Expo SDK 57).
- Hanzi Writer's 37KB minified bundle is vendored inline (`scripts/raw/hanzi-writer.min.js` → generated `lib/vendor/hanziWriterSource.ts`, a plain string constant) rather than loaded from a CDN inside the WebView — keeps stroke practice fully offline and sidesteps WebView local-asset-serving quirks entirely.
- Stroke/median data for all 1,710 unique characters across the HSK1-5 word lists was extracted from `hanzi-writer-data@2.0.1` (derived from the Make Me a Hanzi project) via a temporary `npm install --no-save`, written to `assets/data/strokes.json` (~4.2MB, bundled), then the package was removed — same one-shot extraction pattern as the Phase 0 word lists.
- `components/HanziWriterView.tsx` wraps `react-native-webview`, generating a fresh self-contained HTML document per character/mode via `lib/hanziWriterHtml.ts` (character data baked directly into the HTML rather than round-tripped over `postMessage`) and bridging `animate`/`quiz` events back to RN via `window.ReactNativeWebView.postMessage`.
- `components/CharacterPractice.tsx` composes the demo → quiz → result flow; reused by both `/practice/[char]` (ad-hoc practice, reachable from the Reader's word popup for any single known character) and `/practice` (the SRS-due session, which expands due `word`-type `srs_items` into their constituent characters and logs each attempt to the `attempts` table).
- Deliberately did **not** implement SM-2 scheduling here (updating `ease`/`interval_days`/`due_date`) — that's explicitly Phase 4 scope. Phase 2 only logs `attempts`; due characters keep reappearing until Phase 4's scheduler exists.
- Verification: `tsc --noEmit`, `expo-doctor` (20/20), Metro web bundle compiles (now ~9MB dev bundle, expected given the bundled stroke data), and `node --check` confirms the vendored Hanzi Writer bundle has no syntax errors. Not yet tested interactively — WebView behavior (SVG rendering, touch-based quiz strokes) is the part most worth checking by hand on-device before calling this phase done.

## Phase 3 implementation notes (as built)

- Added a `compositions` table (not in the original §5 schema — free-text composition submissions needed somewhere to live) directly to `SCHEMA_SQL` rather than a real migration ladder, since there are no deployed databases yet to migrate (same call as folding `seedCharacters` into version 1 in Phase 2).
- **Dictation** (`/write/dictation/[id]`) went with the plan's "type with pinyin IME and self-check" mode rather than per-character handwriting — much lighter to build, and full handwriting practice is still one tap away via the Reader's existing "练字" button (Phase 2) for any character the user wants to drill. Self-grading (对了/错了) enqueues the sentence into the SRS queue and logs an `attempts` row either way.
- **Gap-fill** (`/write/gapfill/[id]`) reuses the Phase 1 segmenter to break each sentence into word-order fragments (HSK4 完成句子-style), shuffles them, and has the user tap them back into order; punctuation is stripped from the exercise entirely (official HSK gap-fill fragments don't carry punctuation either).
- **Composition** (`/write/compose/[wordId]`) is local-save only for now — free-text sentence practice with a running list of past submissions per word. AI feedback via the Claude API is explicitly Phase 5 scope (needs the Settings API-key field that doesn't exist yet); the screen shows a small note rather than pretending the feature works.
- Verification: `tsc --noEmit`, `expo-doctor` (20/20), Metro bundle compiles cleanly. Still nothing tested on-device — three phases of UI now stacked on an unverified WebView bridge from Phase 2. Strongly worth an on-device pass before Phase 4 (SRS engine) makes the queueing logic across all these screens harder to reason about in isolation.

## Post-Phase-3 on-device bugfix pass

First real device test (Expo Go on the user's phone) surfaced several issues, in order:

1. **"Project is incompatible with this version of Expo Go"** — the App Store Expo Go only supports up to SDK 54, but the project was on SDK 57. Downgraded the whole project (RN 0.86→0.81, React 19.2→19.1, all `expo-*` packages) via `npx expo install --fix`. See "Built on Expo SDK 57" note above — now stale, project is SDK 54.
2. **No audio** — iOS silent-switch behavior; `expo-speech` shares the OS audio session, which by default respects the mute switch. Fixed by installing `expo-audio` and calling `setAudioModeAsync({ playsInSilentMode: true })` once in `app/_layout.tsx`. All `Speech.speak()` call sites were consolidated behind `lib/speak.ts` (adds `onError` logging too) so this and future audio fixes only need to happen in one place.
3. **Stroke-practice quiz froze after the first stroke** — `app/practice/[char].tsx` and `app/practice/index.tsx` wrapped the Hanzi Writer WebView in a `ScrollView`, which was very likely capturing the drag gesture meant for the WebView after the first stroke. Fixed by switching both screens to a fixed (non-scrolling) `View`.
4. **Dictation/gap-fill buttons undiscoverable** — they lived below all sentences in the Reader, off-screen without scrolling. Moved the 听写/完成句子/测验 button row to the top of `app/passage/[id].tsx`.
5. **Couldn't connect to the dev server at all ("never shows the result")** — root cause was Windows Firewall silently dropping inbound connections on port 8081, because the user's Wi-Fi network is categorized as "Public" in Windows (no rule existed for the port). Tried `expo start --tunnel` as a firewall-free workaround, but Expo's shared ngrok relay is currently degraded/overloaded (known upstream issue, see github.com/expo/expo#43335) and failed outright. Resolved by having the user run one elevated PowerShell command to add a narrow inbound-allow rule for TCP 8081 (`New-NetFirewallRule`), rather than changing the network category itself.
6. **Slow to load even after connecting** — `lib/strokes.ts` used to `import` the full 4.2MB `strokes.json` as a JS/JSON source module, which Metro embeds directly in the app bundle and which gets parsed into memory on every cold start regardless of whether stroke practice is ever opened. Fixed by renaming the file to `assets/data/strokes.dat`, adding `metro.config.js` to register `.dat` as a binary asset extension (Metro then treats it as a lazily-fetchable asset instead of inlined source), and rewriting `lib/strokes.ts` as an async `loadStrokes()` using `expo-asset` + `expo-file-system`, cached in memory after first call. `WordPopup`'s "can this character be practiced" check now queries the already-seeded `characters` table instead of needing the full stroke geometry just to decide whether to show a button. Dev bundle dropped from ~8.6MB to ~4.5MB.

Lesson for future phases: this whole pass happened because on-device testing was deferred across three phases of screen-building. Test on-device after each phase going forward, not after stacking several.

## Audio deferred entirely

`expo-speech` produced no audible output on the user's device (no errors — the calls "succeeded" silently, most likely a missing zh-CN system TTS voice, though never confirmed). Tried two fixes in sequence, both unsuccessful:
1. `expo-audio`'s `setAudioModeAsync({ playsInSilentMode: true })`, addressing the iOS-mute-switch explanation — no change.
2. A from-scratch WebView-based bridge to the browser's Web Speech API (`speechSynthesis`), reusing the same WebView-bridge pattern that works for Hanzi Writer — also no sound, and introduced a UI regression (an unexplained dropdown/overlay blocking the app) severe enough to revert outright rather than debug further.

**Decision: audio is deferred entirely for now**, not just reverted to the previous broken state. Removed: `lib/speak.ts`, the WebView speech bridge files, the 🔊 buttons from `SentenceView` and `WordPopup`, the `expo-audio`/`expo-speech` dependencies, and the **听写 (Dictation)** exercise (`app/write/dictation/`) — dictation's entire mechanic (hear a sentence, then transcribe it) doesn't degrade gracefully without audio, so it was removed rather than left as a non-functional screen. Gap-fill, quiz, reading, and stroke practice don't depend on audio and are unaffected.

Revisit audio once there's a way to actually observe *why* it's silent on the test device (voice availability, OS-level audio routing) rather than guessing between implementations blind.

## Custom character-set writing practice

User-requested change to writing practice, on top of the original Phase 2 design: rather than only pulling characters automatically from the SRS due queue, let the user explicitly choose a set of 10-20 characters and practice them in one of two modes.

- **`/practice/select`** — a searchable picker over all characters that have both stroke data and a standalone pinyin (546 of the 1,710 bundled characters qualify — the rest are bound morphemes with stroke data but no independent HSK word entry, so no pinyin to quiz on). Enforces 10-20 selections; includes a "random 15" shortcut. Leads to either practice mode with the selection passed as a comma-joined `chars` query param.
- **`/practice/strokes`** — the existing `CharacterPractice` stroke-quiz flow, but queued from the picked set instead of SRS-due items.
- **`/practice/match`** — new exercise: identification via multiple choice (see hanzi, pick the matching pinyin from 4 options, distractors drawn from the wider character pool).
- Both new session screens use `srs_items(type='char')` for the first time (previously defined in the schema but never populated) — completing either exercise calls `addToReviewQueue(db, 'char', character.id)` and logs an `attempts` row (`exercise_type` = `'stroke'` or `'pinyin_match'`). This gives Phase 4's SM-2 scheduler real character-level review items to work with, not just word-level ones.
- The original SRS-due session (`/practice`, unchanged) stays reachable from Home as "今日复习 · Due Review" — the new picker is the primary entry point now, but nothing was removed.
