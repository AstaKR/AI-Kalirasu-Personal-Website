# Kalirasu K: Personal Website

Next.js + 3D (React Three Fiber) + cinematic scroll + an "Ask AI Kalirasu" chat (Hugging Face first, Groq as backup).

## Edit content
All text, numbers, services and the AI's knowledge live in **`lib/profile.ts`** and **`lib/projects.ts`**. Edit them, and both the site and the AI update.
- Photo: replace `public/kalirasu.jpg`
- Resume: replace `public/Kalirasu_K_IT_Manager_Resume.pdf`

## Run locally
```
npm install
copy .env.example .env.local    # then paste your keys into .env.local (see "AI chat setup")
npm run dev                     # open http://localhost:3000
```

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. On vercel.com: **Add New → Project** and import the repo. If the repo contains the parent folder, set **Root Directory** to `site`.
3. **Settings → Environment Variables:** add `GROQ_API_KEY` = your key (Production + Preview).
4. Deploy. Add a custom domain later under **Settings → Domains**.

## AI chat setup
The chat needs at least one key. Both stay on the server (only `lib/ai/config.ts` reads them) and are never sent to the browser.

| Variable | What it is |
|---|---|
| `HF_TOKEN` | Hugging Face token. Tried first when set. |
| `GROQ_API_KEY` | Groq key. The backup, or the only provider when `HF_TOKEN` is not set. |
| `CHAT_PROVIDER_ORDER` | Optional. `groq,hf` puts Groq first. Default `hf,groq`. |
| `CHAT_DAILY_CAP` | Optional. Chat requests per day for the whole site, reset at midnight IST. Default 300. |
| `HF_MODEL`, `GROQ_MODEL` | Optional model overrides. |

**Create the Hugging Face token:** huggingface.co → Settings → Access Tokens → **Create new token** → **Fine-grained** → tick **"Make calls to Inference Providers"** → create, and copy it into `.env.local` (and into Vercel → Settings → Environment Variables). A free account includes a small monthly credit; when it runs out the chat switches to Groq on its own until the next day.

If Hugging Face is slow (no first word in 8 seconds) or fails, the same question goes to Groq. A reply that breaks off halfway is shown as interrupted, with a Retry button.

## Talking fox assistant

The chat panel opens with a 3D fox, Kalirasu's AI assistant. It looks around, trots in when a visitor clicks **Talk to me**, nods while it speaks, tilts its head while it listens, and dances after each spoken answer (and on the **Dance** button). It costs nothing to run:

- **Voice:** the visitor's browser reads the answers aloud with its built-in voice, sentence by sentence as the answer streams in. Tamil answers are spoken where the device has a Tamil voice; otherwise they show as text.
- **Mic:** **Speak** uses the browser's free speech recognition (Chrome, Edge, Safari; hidden elsewhere). Typing always works.
- **Brain:** the same `/api/chat` as the text chat. When the voice is on, the request carries `mode: "voice"` and the answers are 2–4 short spoken sentences.
- **Loading:** none of it loads until the chat panel opens.

**Greeting in your own voice:** record 10–20 seconds on your phone, save it as `public/twin/greeting-en.m4a`, then set `twinAudio.greeting` to `"/twin/greeting-en.m4a"` in `components/twin/config.ts`. Until then the browser voice reads the greeting text.

**Moves** are in `components/twin/fox/foxMotion.ts` (one pure function per mode; tested in `tests/foxMotion.test.ts`). Under reduced motion the fox stands still and the Dance button is hidden. Without WebGL, `public/twin/fox-poster.webp` is shown.

**Model credit (keep it):** glTF sample "Fox". Model by PixelMannen (CC0). Rigging and animation by tomkranis (CC BY 4.0). glTF conversion by AsoboStudio and scurest (CC BY 4.0). The panel shows this under **Credits**.

## Page robot

A small 3D robot stands above the **Ask AI** button and reacts as visitors scroll: it waves at the top, nods at About, Experience and Services, gives a thumbs-up at Projects and Products, jumps at Hire and Contact, and dances after 25 s of no section change. Clicking it opens the chat; its × hides it (remembered in `localStorage` as `robot-hidden`).

- Code: `components/robot/` (`robotMotion.ts` pure logic, `RobotDock.tsx` controls, `RobotScene.tsx` 3D, `PageRobot.tsx` wiring).
- Loads after the page has loaded and the browser is idle; skipped without WebGL, with data saver, or on devices reporting ≤ 2 GB memory. Stands still for reduced motion; pauses while the chat is open or the tab is hidden.
- Model: `public/robot/robot.glb`, "RobotExpressive" by Tomás Laulhé (Quaternius), CC0, with morph targets by Don McCurdy; trimmed to 8 clips and meshopt-compressed (464 KB → 215 KB).

## Tests
```
npx vitest run
```
