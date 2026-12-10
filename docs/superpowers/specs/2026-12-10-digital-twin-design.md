# Free Digital Twin: Design

**Status:** draft for Kalirasu's approval · **Date:** 10 Dec 2026 · **Branch:** `redesign/digital-identity-3` (no merge or deploy until Stage 8)

## Intent

Kalirasu wants recruiters and clients to meet a **talking version of him** on the site. His real photo comes alive and answers questions about him, his projects and his services, in voice and in real time. The goal is for recruiters to feel the site is **modern and impressive**.

The budget is **zero**. Paid real-time lip-sync and voice-clone services (Simli, D-ID, HeyGen, ElevenLabs) are ruled out for now, so everything runs in the visitor's browser on free APIs, plus the existing free Groq key.

## Decisions Kalirasu made

- **Digital twin, first person.** It speaks as him ("I managed IT for 14 hospital branches"), not about him. This replaces Stage 6's third-person choice. Because there is one brain, the text chat speaks in first person too.
- **His real photo, animated.** No robot, and no AI-generated person.
- **The free version:**
  - an animated photo in the browser
  - his own recorded greeting
  - the browser's built-in voice for live answers
  - browser speech recognition for spoken questions
- **Paid face and voice can be added later** without a rebuild.

## Goals

1. A **"Talk to me"** experience inside the existing chat panel. His photo:
   - breathes
   - blinks
   - turns slightly toward the pointer
   - moves its mouth while speaking
   - shows a glowing ring: idle, listening or speaking
2. A **recorded greeting in his real voice**, played on the first "Talk to me". The mouth follows the recording's loudness.
3. **Live answers spoken as they stream.** Speech starts after the first full sentence, then continues sentence by sentence. The text appears in the chat at the same time, as captions.
4. **Spoken questions.** A mic button uses free browser speech recognition with an English / தமிழ் switch and shows the words as they are heard. Typing still works.
5. **Tamil.** Tamil answers are spoken with a Tamil voice where the device has one; otherwise they are shown as text only, with a short note.
6. **Honest labelling.** A visible "AI twin of Kalirasu · AI voice" label. If asked, the twin says it is his AI twin.

## Non-goals

- True lip-sync or a clone of his voice. These need paid GPUs.
- Any new paid service, key or server.
- Changing the Stage 6 server layer beyond first-person wording and the voice-mode line.

## Anti-goals (failure even if it "works")

- **Uncanny or creepy.** The mouth and face movement must stay subtle: a gentle jaw movement, not a rubbery warp. If it looks wrong, it falls back to the ring and breathing only.
- **Visitors mistaking it for a live call with him.** The label and the honest answer prevent this.
- **Breaking the text chat or slowing the page.** The twin's code loads only when the chat opens. Nothing autoplays sound.
- **Inventing facts.** It uses the same grounded brain, refusals and contacts as Stage 6, now in first person.

## How it works

### Placement

- **Panel layout:** the twin sits at the top of the existing chat panel as a "stage". The photo is about 200 px on desktop and about 132 px on phones, with the ring around it. The messages, suggestions and input stay below it.
- **Controls:** the stage has a **Talk to me** button (first click plays the greeting and turns voice on), a **mute** toggle and a **mic** button. The mic appears only when speech recognition is available.
- **Launcher:** the button stays "Ask AI Kalirasu".
- **Phones:** the stage shrinks to a compact row (photo and controls side by side), so the messages keep their room.

### Face animation (`components/twin/face/`)

- **Engine:** one small WebGL canvas with a fragment shader over a cropped portrait. Raw WebGL, no three.js, so it stays light. It loads only when the panel opens.
- **Source image:** `public/twin/portrait.webp`, a square face crop from `hero.webp` (about 480 px). If Kalirasu has a higher-resolution original, it is swapped in later.
- **Landmarks:** `twin/face/landmarks.ts` holds hand-measured, normalised positions on this crop for the eyes, mouth centre, mouth width and chin. A test checks they sit inside the image and in a sensible order.
- **Effects:**

  | Effect | What it does |
  |---|---|
  | Breathing | About 1% scale on a 4-second cycle |
  | Head sway | Up to about 2° toward the pointer, eased |
  | Blink | The eye region squashes briefly, about 120 ms, every 3–6 s at random |
  | Mouth | The area below the upper lip shifts down by up to a small cap, with a soft falloff and a slightly darker inner mouth. Driven by a value from 0 to 1. |

- **Reduced motion:** no breathing, sway or blink; the mouth stays closed. Only the ring changes colour.
- **No WebGL:** a static image with the same ring.

### What drives the mouth (`twin/mouth.ts`, pure)

- **The recorded greeting:** loudness from the Web Audio analyser, smoothed.
- **Browser speech:** speech engines don't report loudness. The mouth follows a syllable-like pattern while a sentence is being spoken. Each word-boundary event from the browser restarts the pattern; if the browser sends none, the pattern runs on its own.
- **Output:** a value from 0 to 1 at 60 fps with attack/release smoothing. Pure and testable with fake clocks and events.

### Voice output (`twin/voice.ts`)

- **Interface:** `TwinVoice { speak(text, lang), stop(), onLevel(cb) }`.
  - The free version uses `speechSynthesis`.
  - A paid voice (ElevenLabs) can be plugged in later behind the same interface.
- **Voice choice (pure, testable):** English prefers an Indian-English male voice, then any English voice. Tamil uses `ta-IN`; if none exists, it doesn't speak and shows the note.
- **Sentence streaming (pure, testable):** as answer text streams in, complete sentences are queued (`.`, `?`, `!`, `।`, or a line break). The leftover text is spoken when the answer finishes. Bullet lines count as sentences.
- **Stop speaking when:**
  - the visitor sends a new question, mutes, presses Escape, closes the panel or starts New chat
  - a Retry starts
  - the tab is hidden

### Voice input (`twin/listen.ts`)

- `SpeechRecognition` / `webkitSpeechRecognition` with `interimResults`, and `lang` set from the English / தமிழ் switch.
- The words in progress show in the input box. The final words are sent through the same `send()` the text chat uses, so the queue and limits still apply.
- **Errors:** "not allowed", "no speech" and "network" each show a short message and leave typing available. The mic button is hidden when the browser has no support.
- **While speaking:** pressing the mic stops the twin talking first. It doesn't listen while it talks, so it never hears itself.

### The greeting

- **His recording:** Kalirasu records 10–20 seconds on his phone, for example: "Hi, I'm Kalirasu, an IT Manager in healthcare. Ask me about my experience, my projects or how I can help you." It is saved as `public/twin/greeting-en.m4a` (AAC, small).
- **Until he does:** the same text is spoken with the browser voice, and the build works without the file.
- The greeting is also added to the chat as the twin's first message, so it can be read.

### The brain (server change, small)

- **Persona:** `buildSystemPrompt` becomes: "You are Kalirasu's AI twin on his website. Speak as Kalirasu in the first person (I, my). If asked, say you are his AI twin and he reads messages on WhatsApp and email."
- **Refusal line:** "I don't have that detail here. Please contact me on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
- **Rule 2** (salary and rates) uses the same contacts in first person.
- **Spoken-friendly answers:** short sentences, no bullet characters when answering in voice mode. The client sends `mode: "voice"` and the route adds one line: "Answer in 2–4 short spoken sentences, no lists."
- The Stage 6 tests that check the refusal line and the third-person wording are updated to the first-person text.

### Cost and limits

- **Running cost:** nothing new. Groq's free tier, about 3 questions a minute site-wide, and the 300-a-day cap still apply. A busy minute gives the same "busy" bubble, also spoken.

### Accessibility

- **Keyboard:** every control is a labelled button, and keyboard focus stays inside the panel.
- **Captions:** the spoken text is always in the chat. The ring state is also announced (`aria-live`: "Listening", "Speaking").
- **Sound:** nothing plays until a click.

## Testing

- **Pure units (vitest, node):**
  - sentence splitter on streamed text, including Tamil and bullets
  - voice picker against fake voice lists
  - mouth driver with a fake clock and boundary events
  - landmark config sanity
  - first-person prompt and refusal text
  - the voice-mode line in the route
- **Browser check** (production build):
  - the panel opens and the twin draws
  - the reduced-motion fallback
  - Talk to me plays the greeting, then answers are spoken sentence by sentence while the text streams
  - mute and Escape stop speech
  - the mic is hidden where unsupported
  - the phone layout at 375 px has no overflow
  - no console errors
- **Live:** 5 English and 3 Tamil spoken answers, plus 2 traps, logged in SKILLS_ANALYSIS §12.

## Left to the builder

- **Exact shader maths and caps.** It must stay subtle; tune by eye with screenshots.
- **Visual styling** of the ring and stage, using the existing glass and cyan tokens.
- **Crop and landmark values,** measured from the crop.

## Resolved after the builder check (designer's calls; Kalirasu can overrule any of them)

1. **Voice mode.**
   - **When it's on:** after the visitor clicks Talk to me and hasn't muted. It then applies to every question, typed or spoken.
   - **Where it lives:** a small twin state in `ChatWidget`, passed to `useChat`, which adds `mode: "voice"` to the request. Typed-only visitors keep today's text answers with bullets.
   - **Not saved:** voice mode isn't stored, so after a reload it starts off. Sound needs a click anyway.
2. **The greeting is display-only.**
   - **Where it shows:** as a caption on the stage under the photo, not as a chat message. It is never sent to the API, never saved, and doesn't hide the suggestions.
   - **When it plays:** once per page load, on the first Talk to me. If a conversation already exists, it still plays; nothing in the chat changes. New chat doesn't replay it, but the stage has a small "Play greeting" button.
3. **First person everywhere the twin speaks.**
   - **Server:** the system prompt, `NO_DETAIL`, rule 2, and the route's `CONTACT` suffix on errors ("…reach me on WhatsApp…").
   - **Panel copy:**
     - header "Ask AI Kalirasu" → "Talk to Kalirasu's AI twin"
     - subline "Answers from my real experience"
     - empty-state text "Ask me anything about my experience, projects…"
     - dialog label "Chat with Kalirasu's AI twin"
   - **Tests:** the affected Stage 6 tests are updated to the new strings. The launcher button keeps "Ask AI Kalirasu".
4. **Escape.** If the twin is speaking, the first Escape only stops speech. Otherwise Escape closes the panel as today, which also stops speech.
5. **Mouth fallback.**
   - **A setting, not a hidden choice:** `twin/face/config.ts` has `mouth: true | false`. When it is false, the renderer skips the mouth warp (tested), leaving breathing, blink, sway and the ring.
   - **Kalirasu decides:** during the build, screenshots of the mouth in motion go to him, and he chooses on or off.
   - **The photo:** `hero.webp` was checked. It is front-facing with the mouth closed and even light, so the jaw-shift approach is possible.

## Change, 10 Dec 2026: a dancing 3D fox instead of the photo (Kalirasu's decision)

**What changed:** after seeing the photo twin, Kalirasu chose a cute 3D animal, shown full body with movement and dance, speaking **as his assistant** (third person) rather than as him. This replaces:
- the face, landmarks and shader sections;
- the "first person" decision. The Stage 6 assistant wording returns, keeping the voice-mode line.

Everything else stays: voice, mic, sentence streaming, Escape, mute, the label, the lazy loading and the limits.

**The model:**
- **File:** the glTF sample **Fox** (`public/twin/fox.glb`, 159 KB).
- **Licences:** the model is CC0 (PixelMannen). Rigging and animation are CC BY 4.0 (tomkranis); the glTF conversion is CC BY 4.0 (AsoboStudio, scurest).
- **Credit:** a credit line sits at the foot of the panel.

**Moves** (three clips, Survey / Walk / Run, plus procedural motion on the root, head and tail):

| When | What the fox does |
|---|---|
| Idle | Survey (looking around), with gentle breathing |
| Greeting | Trots in a short arc (Walk), then faces the visitor |
| Speaking | Survey, plus head nods and small bounces driven by the mouth driver; the tail sways |
| Listening | Holds still, head tilted, ears toward the visitor |
| Dance | About 3.5 s of hops, side sways, one full spin and a fast tail wag (Run clip slowed under it) |

**When it dances:** after each finished spoken answer, and when the visitor clicks a **Dance** button.

**Fallbacks:**
- **Reduced motion:** a still, posed frame; no dance or bounce. The Dance button is hidden.
- **No WebGL:** a static poster image of the fox.

**Copy:**
- Label: "Kalirasu's AI assistant · AI voice"
- Greeting: "Hi! I'm Kalirasu's AI assistant. Ask me about his experience, his projects or how he can help you."
- Panel title: "Ask AI Kalirasu". Subline: "Answers from his real experience".
