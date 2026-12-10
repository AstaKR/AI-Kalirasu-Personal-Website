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

## Tests
```
npx vitest run
```
