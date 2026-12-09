# Kalirasu K: Personal Website

Next.js + 3D (React Three Fiber) + cinematic scroll + a Groq-powered "Ask my AI" chat.

## Edit content
All text, numbers, services and the AI's knowledge live in **`lib/profile.ts`**. Edit it, and both the site and the AI update.
- Photo: replace `public/kalirasu.jpg`
- Resume: replace `public/Kalirasu_K_IT_Manager_Resume.pdf`

## Run locally
```
npm install
copy .env.example .env.local    # then paste your Groq key into .env.local
npm run dev                     # open http://localhost:3000
```

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. On vercel.com: **Add New → Project** and import the repo. If the repo contains the parent folder, set **Root Directory** to `site`.
3. **Settings → Environment Variables:** add `GROQ_API_KEY` = your key (Production + Preview).
4. Deploy. Add a custom domain later under **Settings → Domains**.

The Groq key stays on the server (`app/api/chat/route.ts`) and is never sent to the browser.

## Tests
```
npx vitest run
```
