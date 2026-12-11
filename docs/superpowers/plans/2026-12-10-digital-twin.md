# Free Digital Twin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kalirasu's real photo comes alive in the chat panel and answers in first person, spoken aloud and captioned, using only free browser APIs and the existing Groq brain.

**Architecture:** The twin is split into four layers:
- **The brain:** the existing `/api/chat`, now in first person and with a voice mode.
- **Pure twin logic** in `components/twin/`: the sentence queue, the voice picker, the mouth driver, the twin state reducer and the face config.
- **A raw-WebGL face renderer.**
- **A `TwinStage`** that wires speech synthesis and recognition into the existing `ChatWidget` and `useChat`.

**Tech Stack:** Next.js 16 / React 19, raw WebGL 1 (no three.js), Web Speech API (`speechSynthesis`, `SpeechRecognition`), Web Audio `AnalyserNode`, vitest 5 (node environment), `sharp` (already installed) for the one-off portrait crop.

**Spec:** `docs/superpowers/specs/2026-12-10-digital-twin-design.md`. Its "Resolved after the builder check" section is binding.

## Global Constraints

- **Cost:** no new paid service, key, server or npm dependency.
- **Loading:** twin code loads only when the chat panel opens (dynamic import). Nothing plays sound before a click.
- **Label:** "AI twin of Kalirasu · AI voice" is visible on the stage.
- **First-person copy, verbatim:**
  - Refusal line: "I don't have that detail here. Please contact me on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
  - Error suffix: " You can also reach me on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
  - Panel title: "Talk to Kalirasu's AI twin". Subline: "Answers from my real experience".
  - Empty-state text: "Ask me anything about my experience, projects, skills, services or availability, in English or Tamil."
  - Dialog label: "Chat with Kalirasu's AI twin". The launcher stays "Ask AI Kalirasu".
- **Voice-mode line, verbatim:** "Answer in 2–4 short spoken sentences, no lists."
- **Motion:** subtle only (breathing about 1%, sway up to about 2°, blink about 120 ms every 3–6 s). Reduced motion means a still photo with only the ring changing. Without WebGL, the photo is a static `<img>`.
- **Mouth setting:** `twin/face/config.ts` exports `faceConfig = { mouth: true }`. Kalirasu decides the final value from screenshots.
- **Greeting text, verbatim:** "Hi, I'm Kalirasu, an IT Manager in healthcare. Ask me about my experience, my projects or how I can help you."
  - The recording is optional, at `public/twin/greeting-en.m4a`.
  - The greeting shows as a stage caption only: it is never sent to the API or saved.
- **Escape:** if the twin is speaking, Escape stops speech only. Otherwise it closes the panel.
- **Workflow:** no `<Suspense>`, no merge, no deploy.

## Review Focus

1. **A device with no voices,** or voices that arrive late (`voiceschanged`). Answers fall back to captions, a note shows, and the ring never sticks on "speaking".
2. **Chrome stops a long utterance at about 15 s.** Every queued sentence over 180 characters is split at the last comma or space before 180, so every utterance stays short.
3. **A stream error, Retry, New chat or the panel closing mid-speech.** Speech stops, and the ring returns to idle.
4. **The tab is hidden while speaking.** Speech is cancelled; Chrome would otherwise keep talking in a background tab.
5. **Mic permission denied, or no speech heard.** A short message shows, the button returns to idle, and typing still works.

---

### Task 1: First-person brain and voice mode

**Files:**
- Modify: `lib/ai/knowledge.ts`
- Modify: `app/api/chat/route.ts`
- Modify: `components/chat/chatState.ts` (`requestBody`)
- Modify: `components/chat/useChat.ts`
- Modify: `components/chat/ChatPanel.tsx` (empty-state copy)
- Modify: `components/chat/ChatWidget.tsx` (title, subline, dialog label)
- Modify: `tests/aiPure.test.ts`, `tests/chat.test.ts`, `tests/reviewFixes6.test.ts`
- Test: `tests/twinBrain.test.ts`

**Interfaces (produces):**
- `buildSystemPrompt(knowledge: string, lang: "ta" | "en", opts?: { voice?: boolean }): string`
  - **Persona line:** "You are Kalirasu's AI twin on his website. Speak as Kalirasu in the first person (I, my). If asked, say you are his AI twin and that he reads messages on WhatsApp and email."
  - **Rule 1:** uses the new refusal line.
  - **Rule 2:** "Never give salary, CTC, rates, prices or quote timelines; say I will discuss that directly on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
  - **Rule 4:** "Speak warmly and professionally in the first person."
  - **Voice:** `voice: true` appends the voice-mode line as rule 7.
- **Route:** reads `body.mode === "voice"` and passes `{ voice: true }`. `CONTACT` becomes the new suffix.
- `requestBody(msgs: Msg[], mode?: "voice"): { messages: {role, content}[]; mode?: "voice" }` in `chatState.ts`, built with `toHistory`.
- `useChat(endpoint?, opts?: { voice?: () => boolean; onDelta?: (t: string) => void; onSettled?: (ok: boolean) => void })`
  - `voice()` is read when each request starts.
  - `onDelta` receives each streamed delta. The twin feeds speech from it.
  - `onSettled` fires once per request: `true` after done, `false` after fail or abort.

- [ ] **Step 1: Write the failing tests** in `tests/twinBrain.test.ts`:
  - **The prompt** contains "Speak as Kalirasu in the first person", the full new refusal line, and "say I will discuss that directly on WhatsApp (+91 88701 46788)". It does not contain "third person".
  - **Voice mode:** `buildSystemPrompt(k,"en",{voice:true})` contains "Answer in 2–4 short spoken sentences, no lists."; without `voice` it doesn't.
  - **Route 503 body** ends with "reach me on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
  - **`requestBody`:**
    - `requestBody([{role:"user",content:"q"},{role:"assistant",content:""}],"voice")` equals `{messages:[{role:"user",content:"q"}],mode:"voice"}`.
    - Without a mode, there is no `mode` key.
  - **Markup:**
    - `ChatPanel` with no messages contains "Ask me anything about my experience".
    - `ChatWidget` source contains "Talk to Kalirasu&apos;s AI twin" or "Talk to Kalirasu's AI twin", "Answers from my real experience" and `aria-label="Chat with Kalirasu's AI twin"`.
  - **Old tests:** re-point the salary assertions in `aiPure`, `chat` and `reviewFixes6` to "never give salary" (still present) and the refusal assertion to "I don't have that detail here".
- [ ] **Step 2: Run** `npx vitest run tests/twinBrain.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the interfaces above. Use the copy exactly as in Global Constraints.
- [ ] **Step 4: Run** `npx vitest run` and `npx tsc --noEmit`. Expected: all pass.
- [ ] **Step 5: Commit:** `feat(twin): first-person brain and voice mode`.

### Task 2: Pure twin logic

**Files:**
- Create: `components/twin/sentences.ts`
- Create: `components/twin/pickVoice.ts`
- Create: `components/twin/mouth.ts`
- Create: `components/twin/twinState.ts`
- Test: `tests/twinLogic.test.ts`

**Interfaces (produces):**
- `createSentenceQueue(): { push(delta: string): string[]; flush(): string[] }`
  - Returns sentences completed by `.` `?` `!` `।` or a newline, trimmed and non-empty.
  - Bullet markers (`- `, `• `, `* `) are stripped.
  - A sentence over 180 characters is split at the last `,` or space before 180.
- `pickVoice(voices: { name: string; lang: string; localService?: boolean }[], lang: "en" | "ta"): typeof voices[number] | null`
  - **English:** first `en-IN` whose name matches `/male|ravi|prabhat|hemant/i`, then any `en-IN`, then any `en-*`, else `null`.
  - **Tamil:** first `ta-*`, else `null`.
- `createMouth(): { word(now: number): void; level(v: number, now: number): void; stop(now: number): void; value(now: number): number }`
  - Output is 0–1.
  - Attack is 60 ms, release 120 ms.
  - `word()` starts a 2-bump syllable pattern of 180 ms per bump.
  - With no `word()` for 400 ms while speaking, the pattern repeats on its own until `stop()`.
  - `level()` drives it directly from recorded-audio loudness.
- `twinReducer(s: TwinState, e: TwinEvent): TwinState`
  - `TwinState = { voiceOn: boolean; phase: "idle"|"greeting"|"speaking"|"listening"; greeted: boolean; note?: string }`
  - Events:
    - `talk`: `voiceOn` true; phase `greeting` if not `greeted`.
    - `greetingEnd`: `greeted` true; phase `idle`.
    - `speak`: phase `speaking` (only if `voiceOn`).
    - `spoken`: phase `idle`.
    - `listen`: phase `listening`.
    - `heard`: phase `idle`.
    - `mute`: `voiceOn` false; phase `idle`.
    - `stop`: phase `idle`.
    - `note{text}`: sets `note`.
  - `escapeAction(s: TwinState): "stopSpeech" | "close"` returns `stopSpeech` when phase is `speaking` or `greeting`.

- [ ] **Step 1: Write the failing tests** in `tests/twinLogic.test.ts`:
  - **Sentence queue:**
    - `push("Hello wor")` → `[]`; then `push("ld. How are")` → `["Hello world."]`; then `flush()` → `["How are"]`.
    - A Tamil "அனுபவம் உள்ளது. சரி" gives one sentence.
    - "- First item\n- Second" gives "First item" and then "Second" on flush.
    - A 400-character sentence without stops → every piece is at most 180 characters, and the pieces joined back equal the input (whitespace-normalised).
  - **Voice picker:**
    - A list with `en-US`, `en-IN Microsoft Ravi` and `ta-IN Valluvar` → the English pick is Ravi and the Tamil pick is Valluvar.
    - `[]` → `null` for both.
    - Only `en-GB` → English gives `en-GB`; Tamil gives `null`.
  - **Mouth driver:** `stop` brings it to 0 within 150 ms; `value` stays between 0 and 1; `word(0)` gives a value above 0.5 at about 60–120 ms; `level(1)` reaches about 1 after attack.
  - **State reducer:**
    - `talk`, `greetingEnd`, then `talk` again stays `idle` with `greeted` true.
    - `mute` while speaking → `idle`.
    - `speak` with `voiceOn` false stays `idle` (Review Focus 1).
    - `escapeAction` returns `stopSpeech` while speaking or greeting, and `close` when idle.
- [ ] **Step 2: Run** `npx vitest run tests/twinLogic.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit:** `feat(twin): sentence queue, voice picker, mouth driver, twin state`.

### Task 3: The face

**Files:**
- Create: `scripts/crop-portrait.mjs` (one-off, run once)
- Create: `public/twin/portrait.webp`
- Create: `components/twin/face/landmarks.ts`
- Create: `components/twin/face/config.ts`
- Create: `components/twin/face/uniforms.ts`
- Create: `components/twin/face/shader.ts`
- Create: `components/twin/face/TwinFace.tsx`
- Test: `tests/twinFace.test.ts`

**Interfaces (produces):**
- `landmarks = { eyeL: P; eyeR: P; eyeHalfHeight: number; mouth: P; mouthHalfWidth: number; chin: P }`, with `P = { x: number; y: number }` normalised 0–1 on `portrait.webp`. Measured by eye from the crop, checked by screenshot.
- `faceConfig = { mouth: true }`.
- `faceUniforms(t: { time: number; mouth: number; blink: number; tiltX: number; tiltY: number; reduced: boolean }, cfg: { mouth: boolean })`
  - Returns `{ uBreath: number; uMouth: number; uBlink: number; uTilt: [number, number] }`.
  - With `reduced`, everything is 0.
  - With `cfg.mouth` false, `uMouth` is 0.
  - `uBreath = 0.01 * sin(time * 2π / 4)`.
  - Tilt is clamped to ±2° (radians).
- `nextBlink(now: number, rand: () => number): number` gives the next blink time, 3000–6000 ms ahead.
- `<TwinFace mouth={() => number} state={TwinState["phase"]} size={number} />`
  - A WebGL canvas with a ring around it.
  - Falls back to `<img src="/twin/portrait.webp">` when `getContext("webgl")` returns null.
  - Under reduced motion it draws one still frame.
  - Pauses its rAF loop while the panel is closed (unmounted) or the tab is hidden.

- [ ] **Step 1:** Run `node scripts/crop-portrait.mjs`. It crops a square around the face from `public/hero.webp` (about x 300–620, y 110–430, tuned by eye) to 480×480 WebP, quality 82, at `public/twin/portrait.webp`. Expected: a file under 60 KB. View it to confirm the face is centred.
- [ ] **Step 2: Write the failing tests** in `tests/twinFace.test.ts`:
  - **Landmarks:**
    - every point is within 0–1
    - `eyeL.x < eyeR.x`
    - the eyes are above the mouth, and the mouth is above the chin
    - `mouthHalfWidth` is between 0.05 and 0.2
  - **`faceUniforms`:**
    - `reduced` → all 0
    - `{mouth:false}` → `uMouth` is 0 while `mouth: 1`
    - tilt is clamped to ±0.035
    - breath stays within ±0.01
  - **`nextBlink`:** within 3000–6000 for rand 0 and for rand 0.999.
  - **Shader source** declares `uMouth`, `uBlink`, `uBreath` and `uTilt`.
- [ ] **Step 3: Run** `npx vitest run tests/twinFace.test.ts`. Expected: FAIL.
- [ ] **Step 4: Implement.**
  - **Shader:** one full-quad fragment shader sampling the portrait.
    - **Breath:** scale the UV about the centre.
    - **Tilt:** offset the UV by `uTilt × (uv − centre)`.
    - **Blink:** inside an ellipse around each eye (`eyeHalfHeight`), squash v toward the lid line by `uBlink`.
    - **Mouth:** below `mouth.y`, inside an ellipse of `mouthHalfWidth` × (`chin.y − mouth.y`), sample from `uv.y − uMouth × 0.035 × falloff`, and darken a thin band just under the upper lip by `uMouth × 0.35`.
- [ ] **Step 5: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 6: Visual check.** Mount it temporarily in the panel and take screenshots at mouth 0, 0.5 and 1, and with a blink. Tune until it looks subtle. Send the screenshots to Kalirasu, and set `faceConfig.mouth` to his choice.
- [ ] **Step 7: Commit:** `feat(twin): animated portrait (WebGL) with fallbacks`.

### Task 4: Voice, listening and the stage

**Files:**
- Create: `components/twin/voice.ts`
- Create: `components/twin/listen.ts`
- Create: `components/twin/useTwin.ts`
- Create: `components/twin/TwinStage.tsx`
- Modify: `components/chat/ChatWidget.tsx`
- Test: `tests/twinStage.test.tsx`

**Interfaces:**
- **Consumes:**
  - Task 1: `useChat` opts, `requestBody`
  - Task 2: all of it
  - Task 3: `TwinFace`, `faceConfig`
- **Produces:**
  - `createBrowserVoice(synth = window.speechSynthesis): TwinVoice`, where `TwinVoice = { speak(text, lang): Promise<void>; stop(): void; available(lang): boolean; onWord(cb): void }`
    - It waits up to 1 s for `voiceschanged` when `getVoices()` is empty.
    - It uses `pickVoice`, with rate 1.0 and pitch 1.0.
  - `createListener(lang: "en-IN" | "ta-IN"): { start(onInterim, onFinal, onError): void; stop(): void } | null`
    - Returns `null` when unsupported.
    - Error messages:
      - `not-allowed` → "Microphone permission is off. You can type instead."
      - `no-speech` → "I didn't hear anything. Try again or type."
      - anything else → "Voice input isn't working right now. You can type instead."
  - `useTwin(chat)` returns `{ state, mouth, talk, mute, micStart, micStop, onDelta, onSettled, escape }`.
    - It owns the voice, the listener, the sentence queue, the mouth and the greeting.
    - The greeting plays `/twin/greeting-en.m4a` through an `AudioContext` analyser if the file loads. Otherwise it speaks the greeting text.
    - It stops speech on: a new send, `mute`, `escape`, unmount, `visibilitychange` to hidden, `onSettled(false)`, and the panel's New chat or Retry.
  - `<TwinStage twin={...} lang={"en"|"ta"} onLang={...} compact={boolean} />`
    - The face, the label "AI twin of Kalirasu · AI voice", and the buttons "Talk to me", "Mute voice" / "Unmute voice", "Play greeting", "Ask by voice" (hidden when the listener is `null`) and "English" / "தமிழ்".
    - A greeting caption.
    - An `aria-live="polite"` status: "Listening", "Speaking" or the note.
  - **`ChatWidget`:**
    - It imports `TwinStage` and `useTwin` with `next/dynamic` / a lazy import when `open`.
    - It passes `voice: () => twin.state.voiceOn`, `onDelta` and `onSettled` to `useChat`.
    - Its Escape handler calls `escapeAction`.
    - It uses `compact` when `matchMedia("(max-width: 639px)")` matches.

- [ ] **Step 1: Write the failing tests** in `tests/twinStage.test.tsx`:
  - **`TwinStage` markup** (`renderToStaticMarkup`, with a fake twin in each phase):
    - it contains the label, "Talk to me", the English and தமிழ் buttons, and `aria-live="polite"`
    - no "Ask by voice" when `listenerSupported: false`
    - "Mute voice" when `voiceOn`
    - the status text "Speaking" in the speaking phase
  - **`createBrowserVoice`** with a fake synth:
    - with no voices, `available("ta")` is false
    - `speak` resolves on the utterance's `onend`
    - `stop` calls `synth.cancel`
    - with no voices, `speak("…","ta")` resolves at once without calling `synth.speak` (Review Focus 1)
  - **`createListener`:** returns `null` when neither constructor exists on a fake `window`, and maps the errors to the three messages (Review Focus 5).
  - **Sentence routing** (pure helper `routeDelta(queue, voiceOn, delta) → string[]` exported from `useTwin.ts`): returns no sentences when `voiceOn` is false.
- [ ] **Step 2: Run** `npx vitest run tests/twinStage.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npx vitest run`, `npx tsc --noEmit`, `npx eslint components/twin components/chat` and `npx next build`. Expected: all clean.
- [ ] **Step 5: Browser check** (prod build with the Groq key; show the pane first):
  - Open the panel: the face draws, with no console errors.
  - Talk to me: the greeting caption appears, and the ring and mouth move.
  - Ask "What is ASTA Desk?": the answer streams as text, and speaking starts after the first sentence.
  - Mute, Escape and New chat each stop speech mid-answer.
  - Switch the tab while speaking: speech stops.
  - With reduced motion emulated, the face is still.
  - At 375 px: the compact stage, with no overflow.
  - Screenshots go to Kalirasu.
- [ ] **Step 6: Commit:** `feat(twin): voice, listening and the twin stage in the chat panel`.

### Task 5: Verify and document

- [ ] **Step 1: Lighthouse** mobile ×3 on the home page. The twin is lazy, so expect no change against §11. Check the console too.
- [ ] **Step 2: Live text check with `mode:"voice"`** against the local server: 5 English and 3 Tamil questions plus 2 traps, spaced 26 s apart. Expected: answers in 2–4 sentences with no list markers, first person, and traps refused with the new line.
- [ ] **Step 3: Docs.**
  - README: a "Digital twin" section covering what it is, how to add `public/twin/greeting-en.m4a`, the mouth setting, and the browser support notes.
  - `docs/SKILLS_ANALYSIS.md` §12: results.
- [ ] **Step 4: Commit** `docs: digital twin setup and results`. Then the final review, one fix pass, and push.
