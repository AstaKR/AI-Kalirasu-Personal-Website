# Stage 6 AI Companion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a grounded, bilingual, streaming chat assistant.
- Hugging Face goes first when `HF_TOKEN` is set; Groq is the fallback.
- The server-only AI layer is split from a reusable client chat.

**Architecture:**
- **`lib/ai/`** (server):
  - pure modules: `knowledge`, `language`, `guard`
  - `server-only` modules: `config`, `providers/*`, `index`
- **`app/api/chat/route.ts`** is thin.
- **`lib/chatProtocol.ts`** is shared and secret-free.
- **`components/chat/`:**
  - pure `chatState.ts` and `suggestions.ts`
  - a thin `useChat.ts` hook
  - presentational `ChatPanel.tsx`
  - `ChatWidget.tsx`, the shell

**Tech Stack:** Next.js 16 route handler (Node runtime), `groq-sdk`, `fetch` + SSE for Hugging Face, React 19, vitest 5 (node env).

**Spec:** `docs/superpowers/specs/2026-12-11-stage6-ai-companion-design.md`. The "Resolved after the builder check" section is binding.

## Global Constraints

- **Secrets:** `HF_TOKEN` and `GROQ_API_KEY` are read only in `lib/ai/config.ts`. There is no `NEXT_PUBLIC_` key, and no secret appears in a response, header or log.
- **Import boundary:** only `app/api/chat/route.ts` imports from `lib/ai`. Client code may import `lib/chatProtocol.ts` only.
- **Provider order:**
  - Default: Hugging Face → Groq when `HF_TOKEN` is set; otherwise Groq only.
  - `CHAT_PROVIDER_ORDER` (comma list of `hf` / `groq`) overrides it.
  - Fallback happens only before the first delta.
- **Timeouts:** 8 s to the first delta per provider. Groq uses `maxRetries: 0`. The route has `runtime = "nodejs"` and `maxDuration = 30`.
- **Status codes:**
  - 400 bad input
  - 429 per-IP or daily cap
  - 503 no provider configured
  - 502 all providers failed
  - Every error text offers WhatsApp and email.
- **Error text:** the existing user-facing strings are kept where the spec doesn't change them.
- **Grounding:** the system prompt contains the facts from `profile` + `projects`, the existing rules (old rule 6 replaced by the language rule), the "I don't have that detail…" line with the phone and email, the two-outcomes rule, and the no-pricing rule.
- **No `<Suspense>`;** the chat stays a client island in `page.tsx`.
- No merge to `main`, no deploy.

## Review Focus

1. **Hugging Face fails slowly** (hangs past 8 s) and Groq then answers. The visitor gets one clean answer, with no partial Hugging Face text.
2. **The visitor closes the chat or reloads mid-stream.** The upstream request is cancelled, and the restored history holds no half-written assistant turn marked as normal.
3. **A Tamil question after an English conversation** gets a Tamil reply. A Tanglish question gets English.
4. **A trap question** (salary, a certification he doesn't have, a client name) is refused, using the "I don't have that detail" line with contacts.
5. **An `openChat(question)` from a project panel while a reply is streaming** is queued and sent after, not dropped.

---

### Task 1: Pure AI modules (knowledge, language, guard)

**Files:**
- Create: `lib/ai/knowledge.ts`
- Create: `lib/ai/language.ts`
- Create: `lib/ai/guard.ts`
- Delete: `lib/chat.ts` (its contents move)
- Modify: `tests/chat.test.ts` (new imports)
- Test: `tests/aiPure.test.ts`

**Interfaces (produces):**
- `guard.ts`:
  - `type ChatMessage = { role: "user" | "assistant"; content: string }`
  - `MAX_CHARS = 1000`, `MAX_HISTORY = 10`
  - `sanitizeMessages(raw): ChatMessage[] | null` (moved unchanged)
  - `createRateLimiter(max, windowMs)` (moved unchanged)
  - `createDailyCap(max: number): (now?: number) => boolean`. It counts per IST calendar day: the day key is `Math.floor((now + 5.5h) / 24h)`.
- `language.ts`: `detectLanguage(text: string): "ta" | "en"`. Returns `"ta"` when Tamil-block letters (U+0B80–U+0BFF) make up at least 30% of all letters (Unicode `\p{L}`).
- `knowledge.ts`:
  - `buildKnowledge(p: Profile, projects: Project[]): string`. It holds today's profile facts plus a PROJECTS block: per project its name, context, status, intro, scope, work, stack, and outcomes (only if present). It never includes `challenge` while empty.
  - `buildSystemPrompt(knowledge: string, lang: "ta" | "en"): string`. It holds the persona line, the FACTS block, and RULES 1–5 from today.
  - New rules:
    - FACTS-only, with the line "I don't have that detail. Please contact Kalirasu on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."
    - Only the listed outcomes may be stated as results.
    - Never give salary, CTC, rates, prices or quote timelines.
    - Format: 2–5 sentences or up to 5 bullets, with no markdown headings.
  - Language rule:
    - `"ta"`: "Reply in Tamil script. Keep product and technology names in English."
    - `"en"`: "Reply in English."

- [ ] **Step 1: Write the failing tests** in `tests/aiPure.test.ts`:
  - **`detectLanguage`:**
    - `"கலிராசுவின் அனுபவம் என்ன?"` → ta
    - `"What is ASTA Desk?"` → en
    - `"Kalirasu enna velai seiraru"` → en
    - `"ASTA Desk பற்றி சொல்லுங்கள்"` → ta
    - `""` → en
  - **`createDailyCap(2)`:** at t: true, true, false. At t + 24h (next IST day): true. At 18:29 UTC and 18:31 UTC of the same UTC day, the counts land in different IST days.
  - **`buildKnowledge(profile, projects)`:**
    - contains every project name and intro, both `PUBLISHED_OUTCOMES`, and every service title
    - does not contain "Challenge"
  - **`buildSystemPrompt(k, "ta")`** contains "Tamil script"; **`"en"`** does not contain "Tamil script". Both contain "I don't have that detail", "+91 88701 46788" and "never give salary".
  - **`tests/chat.test.ts`:** same assertions, re-pointed to `lib/ai/guard` and `buildSystemPrompt(buildKnowledge(profile, projects), "en")`.
- [ ] **Step 2: Run** `npx vitest run tests/aiPure.test.ts tests/chat.test.ts`. Expected: FAIL (modules missing).
- [ ] **Step 3: Implement** the three modules and delete `lib/chat.ts`. The route's imports are fixed in Task 2; until then update them to `lib/ai/guard` + `knowledge`, so the build stays green.
- [ ] **Step 4: Run** the full checks (`npx vitest run`, `npx tsc --noEmit`). Expected: all pass.
- [ ] **Step 5: Commit:** `feat(ai): grounded knowledge with projects, Tamil detection, daily cap`.

### Task 2: Providers, fallback with breaker, route

**Files:**
- Create: `lib/ai/config.ts`
- Create: `lib/ai/providers/huggingface.ts`
- Create: `lib/ai/providers/groq.ts`
- Create: `lib/ai/index.ts`
- Create: `lib/chatProtocol.ts`
- Create: `tests/stubs/empty.ts`
- Modify: `app/api/chat/route.ts`
- Modify: `vitest.config.ts` (alias `server-only` → `tests/stubs/empty.ts`)
- Modify: `package.json` (`server-only`)
- Modify: `.env.example`
- Test: `tests/aiProviders.test.ts`

**Interfaces:**
- **`chatProtocol.ts`:**
  - `INTERRUPTED_MARKER = "␞"` (a record-separator symbol that never appears in answers)
  - `INTERRUPTED_TEXT = "(The AI was interrupted. Please try again.)"`
- **`config.ts`:**
  - `type ProviderId = "hf" | "groq"`
  - `type AiConfig = { hf?: { token: string; model: string }; groq?: { key: string; model: string }; order: ProviderId[]; dailyCap: number }`
  - `readConfig(env = process.env): AiConfig`
    - `order` comes from `CHAT_PROVIDER_ORDER`, filtered to configured providers; by default `["hf", "groq"]` filtered.
    - `dailyCap` comes from `CHAT_DAILY_CAP`, default 300.
- **Provider shape:** `type Provider = (args: { messages: { role: "system" | "user" | "assistant"; content: string }[]; signal: AbortSignal }) => AsyncIterable<string>`.
- **`huggingface.ts`:**
  - `makeHF({ token, model, fetchImpl = fetch }): Provider`
    - POSTs to `https://router.huggingface.co/v1/chat/completions`, body `{ model, messages, stream: true, temperature: 0.4, max_tokens: 400 }`, header `Authorization: Bearer <token>`.
    - A non-2xx response throws `new ProviderError(status)`.
  - `parseSSE(chunks: AsyncIterable<string>): AsyncIterable<string>`
    - handles `data: {json}` lines split across chunks
    - skips `:` comment lines and blank lines
    - stops at `data: [DONE]`
    - skips malformed JSON
    - yields `choices[0].delta.content` when it is non-empty
- **`groq.ts`:** `makeGroq({ key, model }): Provider`. Uses `new Groq({ apiKey, maxRetries: 0 })` with the same params as today and `{ signal }`.
- **`index.ts`:**
  - `class ProviderError extends Error { status?: number }`
  - `class NoProviderError`, `class AllProvidersFailedError`
  - `createBreaker(now = Date.now)`
    - `trip(id, status)`: a status of 401, 402 or 403 disables until the next IST midnight; 429 disables for 15 min.
    - `isOpen(id)`
  - `chatStream({ order, providers: Record<ProviderId, Provider>, messages, signal, breaker, firstByteMs = 8000 }): Promise<{ provider: ProviderId; stream: ReadableStream<Uint8Array> }>`
    - For each id in order (skipping ids the breaker has open), call the provider with an `AbortSignal.any([signal, timeout])`.
    - Await the first non-empty delta within `firstByteMs`. On a throw or timeout, call `breaker.trip` with the status and try the next.
    - Once the first delta arrives, commit: the stream enqueues it plus the rest. A later throw enqueues `"\n\n" + INTERRUPTED_MARKER` and closes.
    - An empty order throws `NoProviderError`; all providers failing throws `AllProvidersFailedError`.
- **`route.ts`:**
  - `runtime = "nodejs"`, `maxDuration = 30`
  - Order: per-IP limit → parse/sanitize → daily cap → `detectLanguage(last user)` → `chatStream` with `request.signal` → `200` with header `X-Chat-Provider`
  - Errors: `NoProviderError` → 503, `AllProvidersFailedError` → 502
  - All error texts end with " You can also reach Kalirasu on WhatsApp (+91 88701 46788) or email (astakr108@gmail.com)."

- [ ] **Step 1: Write the failing tests** in `tests/aiProviders.test.ts`, with fake providers as async generators:
  - **Fallback order:**
    - hf ok → provider `hf`, stream text equals hf deltas
    - hf throws before its first delta → `groq`, and the text has no hf content
    - hf yields "A" then throws → `hf`, and the text ends with the marker
    - hf never yields (timeout, with `firstByteMs: 20`) → `groq`
    - `order: []` → `NoProviderError`
    - both throw → `AllProvidersFailedError`
  - **Breaker:**
    - hf throws `ProviderError(402)` → the next call skips hf entirely (hf call count stays 1) until IST midnight
    - `ProviderError(429)` → skipped for 15 min, then tried again
  - **`parseSSE`:**
    - `['data: {"choices":[{"delta":{"content":"Hel', 'lo"}}]}\n\n', ': keep-alive\n', 'data: oops\n', 'data: [DONE]\n']` → `["Hello"]`
  - **`readConfig`:**
    - `{GROQ_API_KEY:"k"}` → order `["groq"]`
    - plus `HF_TOKEN` → `["hf","groq"]`
    - plus `CHAT_PROVIDER_ORDER:"groq,hf"` → `["groq","hf"]`
    - `CHAT_DAILY_CAP` default 300
  - **Boundary (source text):**
    - `config.ts`, `index.ts` and both providers start with `import "server-only"`
    - no file under `components/` imports `lib/ai`
    - only `app/api/chat/route.ts` under `app/` does
    - no file contains `NEXT_PUBLIC_HF` or `NEXT_PUBLIC_GROQ`
- [ ] **Step 2: Run** `npx vitest run tests/aiProviders.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Run `npm i server-only`, add the vitest alias, write the modules and the route, and add `HF_TOKEN`, `HF_MODEL`, `CHAT_PROVIDER_ORDER` and `CHAT_DAILY_CAP` to `.env.example` with comments.
- [ ] **Step 4: Run** the full checks and build. Expected: all pass. With no keys, `curl -X POST /api/chat` returns 503 with the contact text.
- [ ] **Step 5: Commit:** `feat(ai): Hugging Face first with Groq fallback, breaker, timeouts`.

### Task 3: Reusable client chat

**Files:**
- Create: `components/chat/chatState.ts`
- Create: `components/chat/suggestions.ts`
- Create: `components/chat/useChat.ts`
- Create: `components/chat/ChatPanel.tsx`
- Modify: `components/chat/ChatWidget.tsx`
- Test: `tests/chatClient.test.tsx`

**Interfaces:**
- **`chatState.ts`:**
  - `type Msg = { role: "user" | "assistant"; content: string; error?: boolean }`
  - `type State = { messages: Msg[]; status: "idle" | "loading" | "streaming" | "error"; queued?: string }`
  - `chatReducer(state, action)`. Actions:
    - `send{text}`: appends the user msg and an empty assistant msg; status `loading`. If status is loading or streaming, it only sets `queued = text` (newest wins).
    - `delta{text}`: appends to the last assistant msg; status `streaming`.
    - `done`: status `idle`.
    - `fail{text}`: sets the last assistant msg to `{content: text, error: true}`; status `error`.
    - `retry`: drops the last assistant msg if it has `error`, re-adds an empty assistant msg; status `loading`.
    - `reset`: `{ messages: [], status: "idle" }`.
    - `dequeue`: clears `queued`.
  - `toHistory(msgs): {role, content}[]`: drops `error` msgs and empty msgs; at most 10.
  - `readStream(body: ReadableStream<Uint8Array>, onDelta: (t: string) => void): Promise<{ interrupted: boolean }>`. Strips `INTERRUPTED_MARKER` and reports it.
  - `loadHistory(storage: Pick<Storage, "getItem">): Msg[]` from `"kk-chat"`. It drops a trailing empty assistant msg, tolerates bad JSON, and keeps at most 20.
  - `saveHistory(storage, msgs)`.
- **`suggestions.ts`:** `suggestionGroups: { label: "Recruiter" | "Technical" | "Projects" | "ASTA products" | "Freelance"; questions: string[] }[]`.
  - Today's 3 recruiter questions go in Recruiter.
  - The firewall/VPN and NAS-for-a-clinic questions go in Freelance; "What is ASTA Desk?" goes in ASTA products.
  - Recruiter also gets the Tamil starter `"Kalirasu-வின் அனுபவம் என்ன?"`.
  - Technical: `"How does he run backup and disaster recovery?"`, `"What network security does he set up for branches?"`.
  - Projects: `"Tell me about his multi-site hospital IT work."`, `"What did he do for 85+ retail stores?"`.
  - ASTA products also gets `"What is ASTA One?"`.
- **`useChat()`:**
  - Returns `{ messages, status, send, retry, reset }`.
  - It uses `useReducer(chatReducer)`, hydrates from `sessionStorage` in an effect, saves on change, and fetches `/api/chat` with an AbortController (aborted on unmount and reset).
  - On a non-OK response → `fail(await res.text())`. On `interrupted` → `fail(INTERRUPTED_TEXT)` with the partial text kept before it.
  - After `done`, if there is a queued question, dispatch `dequeue` then `send`.
- **`ChatPanel({ messages, status, onSend, onRetry })`:**
  - The message list with `aria-live="polite"` and a typing indicator.
  - The error bubble has three links: Retry (button), WhatsApp and email (`emailLink("Question from your website")`).
  - Suggestion groups show when there are no messages; plus the input form and today's action chips.
- **`ChatWidget`:**
  - Keeps today's launcher, dialog, Escape, phone lock, the `open-chat` listener (which now calls `send`, so it queues while busy) and the header.
  - Adds a "New chat" button (`aria-label="Start a new chat"`) that calls `reset`.

- [ ] **Step 1: Write the failing tests** in `tests/chatClient.test.tsx`:
  - **Reducer sequences:**
    - send → delta "Hi" → done gives `[user, assistant "Hi"]`, idle
    - send while streaming sets `queued`, and the messages are unchanged
    - fail then retry removes the error msg, adds an empty assistant, status loading
  - **`toHistory`** drops error and empty msgs.
  - **`readStream`:** a stream of `"Hello"`, `" world\n\n" + INTERRUPTED_MARKER` → deltas `"Hello world\n\n"` and `{ interrupted: true }`.
  - **`loadHistory`** with bad JSON returns `[]`, with 25 msgs returns 20, and drops a trailing empty assistant.
  - **`suggestionGroups`:**
    - labels in order
    - contains today's six questions verbatim plus the Tamil starter
  - **`ChatPanel` markup:**
    - with no messages, it has 5 group labels
    - with an error msg, it has a "Retry" button, a `https://wa.me/918870146788` link and a `mailto:astakr108@gmail.com` link
    - the list has `aria-live="polite"`
- [ ] **Step 2: Run** `npx vitest run tests/chatClient.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks and build. Expected: all pass.
- [ ] **Step 5: Browser check** (prod build):
  - **Error bubble without keys:** the 503 bubble shows with Retry, WhatsApp and email.
  - **Reload and New chat:** reload keeps the conversation; New chat clears it.
  - **Rest of the widget:** Escape closes it; the phone layout has no overflow; a project panel's "Ask the AI" sends its question.
- [ ] **Step 6: Commit:** `feat(chat): reusable chat panel, session memory, retry, queued questions`.

### Task 4: Verify, document, live-test hand-off

- [ ] **Step 1: Secret scan.** After `next build`, add `tests/secretScan.test.ts`. It is skipped when `.next/static` is missing; otherwise it asserts that no file under `.next/static` contains `HF_TOKEN`, `GROQ_API_KEY` or `router.huggingface.co`. Run it. Expected: PASS.
- [ ] **Step 2: Lighthouse** — mobile ×3 and the console checks on the production build. The chat is lazy and client-only, so expect the Stage 5 numbers under the same load; note the machine-speed score.
- [ ] **Step 3: Docs:**
  - README section: "AI chat setup". How Kalirasu creates a fine-grained HF token with "Make calls to Inference Providers", where to put it (`.env.local`, Vercel), `CHAT_PROVIDER_ORDER`, and the free-credit note.
  - `docs/SKILLS_ANALYSIS.md` §11: what was built, the approximate daily cap, and the pending live test list (10 English, 5 Tamil, 5 trap questions, from the spec).
- [ ] **Step 4: Commit** `docs: Stage 6 setup and results`. After the final review and its fix pass, push.
- [ ] **Step 5: Live test** — only once Kalirasu says `HF_TOKEN` is in `.env.local`. Run the 20 questions against the local server, log them in §11, and recommend the provider order.
