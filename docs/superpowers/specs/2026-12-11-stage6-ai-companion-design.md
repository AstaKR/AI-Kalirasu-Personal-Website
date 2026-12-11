# Stage 6: Personal AI companion — design

Status: draft for approval · Branch: `redesign/digital-identity-3` · Builds on the existing chat (`app/api/chat/route.ts`, `lib/chat.ts`, `components/chat/ChatWidget.tsx`).

## Intent

"Ask AI Kalirasu" should be a dependable assistant for recruiters and clients. It answers in English or Tamil, streams its replies, covers his experience, expertise, projects, ASTA products and freelance services, and suggests questions. It never invents a career fact.

It runs on Hugging Face Inference Providers through the server, with the existing Groq path kept as a fallback until Hugging Face is tested with Kalirasu's own token.

## Decisions made with Kalirasu

- **Voice:** the AI speaks **about** Kalirasu, as an assistant, in the third person. It does not speak as him.
- **Approach A:** our own small provider layer with no new packages.
  - A `fetch`-based Hugging Face provider uses the OpenAI-compatible chat format.
  - The existing `groq-sdk` path is kept as the fallback.

## Goals

1. **Providers:** Hugging Face is the primary provider, then Groq, then a friendly "contact Kalirasu directly" message. All of it runs on the server; no key ever reaches the browser.
2. **Grounded knowledge:**
   - It comes from `lib/profile.ts` **and** `lib/projects.ts` (the Stage 5 showcases).
   - It lives in its own module, separate from the UI.
   - The rules forbid inventing anything.
3. **English and Tamil:** a reply in Tamil script when the visitor writes in Tamil script, otherwise English.
4. **Streaming replies, with clear loading and error states.**
5. **Suggested questions by visitor type:**
   - recruiters
   - technical expertise
   - projects
   - ASTA products
   - freelance enquiries
6. **A reusable chat component:** the UI is split into a conversation hook (state) and presentational pieces, so the floating widget and any later inline chat share them.
7. **Conversation state:** kept in `sessionStorage`, so it survives a reload and clears when the tab closes. A "New chat" button resets it.
8. **Rate limiting:** per visitor (as today) plus a site-wide daily cap that protects the free model quota.
9. **Model and settings in server-side config, from env vars:** `HF_TOKEN`, `HF_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, `CHAT_DAILY_CAP`.

## Non-goals

- A first-person persona.
- Voice input or output.
- Answers beyond Kalirasu's career, services and products.
- A database or analytics of conversations.
- A shared rate limit store (Upstash). It is deferred; the code leaves a seam for it.
- Changing other sections.

## Anti-goals (a failure even if it works)

- **Leaked secrets:** a secret in any client bundle, response header or error message, or any `NEXT_PUBLIC_` key.
- **Unsupported claims:** the AI stating a fact, number, client, certification, salary or rate that isn't in the knowledge base.
- **Mixed answers:** two providers' text mixed in one reply. Fallback happens only before the first token.
- **Hugging Face as the only path before it is tested:** if `HF_TOKEN` is absent or Hugging Face fails, Groq must still answer exactly as today.
- **A lost visitor:** a generic error with no way forward. Every error offers WhatsApp or email.
- **Regressions:** losing today's behaviour.
  - the Escape key closes the chat
  - the phone scroll lock
  - the "Resume / Hire me / Start a project" chips
  - `openChat(question)` from other sections

## Constraints

- **Secrets:** read only in server modules (`lib/ai/*` imported only by the route handler), guarded with `import "server-only"`.
- **Streaming:** the response is a `text/plain` stream, as today, so the widget's reader keeps working.
- **No `<Suspense>` around sections.** The chat stays a client island mounted in `page.tsx` as today.
- **Keep the existing tests passing:** `chat.test.ts` covers `sanitizeMessages`, the rate limiter and the system prompt. Move the functions into `lib/ai/`, and re-export or update the imports.

## Design

### Server modules (`lib/ai/`)

| File | Responsibility |
|---|---|
| `config.ts` | Reads env once. Returns `{ hf?: { token, model }, groq?: { key, model }, dailyCap }`. Defaults: `HF_MODEL` = `meta-llama/Llama-3.3-70B-Instruct`, `GROQ_MODEL` = `llama-3.3-70b-versatile`, `CHAT_DAILY_CAP` = 300. |
| `knowledge.ts` | `buildKnowledge(profile, projects)` → the facts block. `buildSystemPrompt(knowledge, lang)` → the rules plus facts plus a language instruction. Pure; no env. |
| `language.ts` | `detectLanguage(text): "ta" \| "en"`. Tamil if at least 30% of letters are in the Tamil Unicode block (U+0B80–U+0BFF). |
| `guard.ts` | `sanitizeMessages` (moved), `createRateLimiter` (moved), and `createDailyCap(max)`: one counter that resets at midnight IST. |
| `providers/huggingface.ts` | `streamHF({ token, model, messages, signal })`. POSTs to `https://router.huggingface.co/v1/chat/completions` with `stream: true`, parses the SSE `data:` lines, and yields text deltas. Throws `ProviderError` before the first delta on a non-2xx status, a timeout (8 s to first byte) or an empty stream. |
| `providers/groq.ts` | `streamGroq({ key, model, messages, signal })`. The existing `groq-sdk` call, wrapped to the same async-iterator shape. |
| `index.ts` | `chatStream(messages, cfg)`: tries each configured provider in order. It **peeks the first delta**: if a provider throws before its first delta, it moves to the next. Once a delta arrives, it commits to that provider. A mid-stream failure appends "(The AI was interrupted. Please try again.)" as today. It returns `{ stream, provider }`, or a typed `NoProviderError`. |

### Route (`app/api/chat/route.ts`)

The route is thin:
1. per-IP limit → 429
2. daily cap → 429 with a "busy today" message
3. parse and sanitize → 400
4. detect the language of the last user message
5. `chatStream`
6. return the stream, with an `X-Chat-Provider: hf|groq` header for testing (it holds no secret)

If no provider is configured, it returns 503 with today's message. All error messages offer WhatsApp or email.

### Grounding rules (in `knowledge.ts`)

The existing six rules are kept, and these are added:
- **Facts only:** answer only from the FACTS block. If something isn't there, say: "I don't have that detail. Please contact Kalirasu on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
- **Outcomes:** only the two published outcomes may be stated as results. Projects with no listed challenge, outcome or stack must not be given one.
- **Pricing:** never state salary, CTC, rates, prices or timelines for a quote. Say he'll discuss them directly.
- **Language:**
  - When `lang` is `"ta"`, reply in Tamil script, keeping product and technology names in English (e.g. "Sophos", "ASTA Desk").
  - Otherwise reply in English.
- **Format:** 2–5 sentences or up to 5 bullets. Plain text, no markdown headings.

### Client (`components/chat/`)

| File | Responsibility |
|---|---|
| `useChat.ts` | `{ messages, status: "idle" \| "loading" \| "streaming" \| "error", send(text), retry(), reset() }`. Loads and saves `sessionStorage["kk-chat"]` (last 20 messages). Handles abort when the widget unmounts. Error messages are kept for display but never sent back to the server. |
| `ChatPanel.tsx` | The presentational message list, typing indicator, error bubble (with Retry and WhatsApp), suggestion chips and input. It takes the hook's values as props. |
| `suggestions.ts` | Starter questions grouped by audience: Recruiter, Technical, Projects, ASTA products, Freelance. 2–3 each, in English. A Tamil starter ("Kalirasu-வின் அனுபவம் என்ன?") shows in the first group. |
| `ChatWidget.tsx` | The floating launcher and dialog shell. It keeps today's open/close, Escape, phone scroll lock, `open-chat` event and action chips, and renders `ChatPanel` with `useChat`. Adds a "New chat" button in the header. |

### Env and docs

- `.env.example` gains `HF_TOKEN`, `HF_MODEL`, `CHAT_DAILY_CAP`, with comments.
- The README explains how Kalirasu creates a Hugging Face token: a fine-grained token with "Make calls to Inference Providers" permission, put in `.env.local` and Vercel by him.

### Testing

**Unit tests:**
- **Fallback (`chatStream`, with fake providers):**
  - HF ok → `hf`
  - HF throws before the first delta → `groq`
  - HF throws after a delta → no switch, plus the interrupted note
  - neither configured → `NoProviderError`
  - only Groq configured → `groq`
- **Hugging Face SSE parser:**
  - deltas split across chunks
  - `[DONE]`
  - comment and keep-alive lines
  - a malformed line is skipped
- **`detectLanguage`:** Tamil, English, mixed text, and Tanglish → `en`.
- **Knowledge:**
  - It contains every project name and intro, both published outcomes, and every service title.
  - It contains no `challenge` text while that is empty.
  - The `"ta"` prompt includes the Tamil instruction.
- **Daily cap:** allows `max`, blocks the next, and resets after midnight IST.
- **Secret safety:**
  - No file under `components/` or `app/` other than the route imports `lib/ai`.
  - `lib/ai/config.ts` imports `server-only`.
  - A grep of the built client chunks (`.next/static`) finds no `HF_TOKEN` or `GROQ_API_KEY` value or name.
- **`useChat` with a mocked `fetch` stream:**
  - streams into the last message
  - an error leaves a retryable error message
  - reset clears `sessionStorage`

**Live tests** (only once Kalirasu has added `HF_TOKEN` to `.env.local`):
- 10 English and 5 Tamil questions, covering recruiter, technical, project, ASTA and freelance topics.
- 5 "trap" questions: salary, a certification he doesn't have, a client name, a project metric, an unrelated request.
- These are logged with their answers in `docs/SKILLS_ANALYSIS.md` §11.
- Hugging Face becomes the default only if every trap question is refused and the Tamil answers are readable. Otherwise the order stays Groq first, with HF available behind an env switch (`CHAT_PROVIDER_ORDER`).

**Browser check:**
- streaming
- Retry
- New chat
- reload keeps the conversation
- phone layout
- Escape
- an `openChat()` question from the project panels

## Left to the builder

- Exact styling of the new header button and error bubble, within the design system.
- The SSE parser's internals.
- Whether `streamGroq` uses the SDK's iterator directly.

## Resolved after the builder check (Claude's calls)

1. **Provider order.**
   - **Default:** Hugging Face → Groq whenever `HF_TOKEN` is set; Groq alone when it isn't. Because the token exists only once Kalirasu adds it, deploying Stage 6 without it keeps today's live behaviour.
   - **Override:** `CHAT_PROVIDER_ORDER` (e.g. `groq,hf`) changes the order without code. It is added to the env list, `config.ts` and the fallback tests.
   - **If the live trap tests fail,** Kalirasu sets `CHAT_PROVIDER_ORDER=groq,hf` on Vercel.
2. **`server-only`.**
   - Add the official `server-only` package as a dependency (tiny, no runtime code). It is imported only in `config.ts`, `index.ts` and the two provider files.
   - `guard.ts`, `knowledge.ts` and `language.ts` stay pure, so tests import them directly.
   - `vitest.config.ts` aliases `server-only` to an empty stub so `index.ts` can be tested with fake providers.
   - The "only the route imports lib/ai" check is a source-text test.
3. **`useChat` testing.**
   - No jsdom. The logic lives in pure functions in `components/chat/chatState.ts`:
     - a reducer (`send`, `delta`, `done`, `fail`, `retry`, `reset`)
     - `readStream(body, onDelta)`
     - `loadHistory(storage)` / `saveHistory(storage, msgs)`, which take a storage object
   - These are tested in node with a stub storage and a `ReadableStream`.
   - `useChat` is a thin wrapper, covered by the browser check.
4. **All providers fail before the first token.** `chatStream` throws `AllProvidersFailedError` and the route returns **502** with today's "The AI is busy right now…" message plus the WhatsApp and email offer. "None configured" stays a **503**.
5. **The daily cap is approximate.**
   - It is per server instance (Vercel may run several, and a cold start resets it). The README and §11 say so plainly.
   - It counts only requests that passed the per-IP limit **and** sanitising; it runs just before the provider call.
6. **Runtime, timeouts and cancellation.**
   - The route declares `export const runtime = "nodejs"` and `export const maxDuration = 30`.
   - **Both** providers get an 8 s first-byte timeout. Groq is created with `maxRetries: 0`.
   - The route passes `request.signal` through, so a visitor closing the chat cancels the upstream call.
   - Worst case before the fallback message: about 16 s.
7. **Hugging Face quota.**
   - No `:provider` suffix: the router picks the provider. Default model `meta-llama/Llama-3.3-70B-Instruct`, changeable through `HF_MODEL`.
   - **Breaker:**
     - A **402, 401 or 403** from Hugging Face disables it on that instance until midnight IST.
     - A **429** disables it for 15 minutes.
     - While it is disabled, requests go straight to Groq. This lives in `index.ts`, with tests.
   - The README notes that free Hugging Face credit is small; PRO or a smaller `HF_MODEL` stretches it.
8. **Interruption and Retry.**
   - The server ends an interrupted stream with a shared marker constant from `lib/chatProtocol.ts`, a client-safe module with no secrets. It is shown to the visitor as "(The AI was interrupted. Please try again.)".
   - The client's `readStream` detects the marker, strips it, and marks the message `error`.
   - Error messages are kept for display but **never sent back** as history.
   - `retry()` removes the failed assistant turn and re-sends the last user message.
9. **Suggestions and `openChat`.**
   - Today's client questions are kept: the firewall/VPN and NAS-for-a-clinic questions go into **Freelance**, and "What is ASTA Desk?" into **ASTA products**. Today's recruiter questions stay in **Recruiter**.
   - `openChat(question)` **appends** to the restored conversation.
   - A question that arrives while a reply is streaming is **queued** (one slot, newest wins) and sent when the reply finishes.
10. **Client-chunk secret scan.** A vitest test, skipped when `.next/static` is missing. The verify task runs it right after `next build`.

**Smaller items:**
- The existing rule 6 ("If asked in Tamil, reply in Tamil") is **replaced** by the lang-based instruction, so Tanglish gets English.
- **The error bubble offers Retry, WhatsApp and email.**
