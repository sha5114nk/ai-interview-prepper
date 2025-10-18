# AI Interview Helper — Week 1 MVP

Minimal, monetization-ready base for role-based question generation.

## Create & Run

```bash
# 1) Create a Next.js app WITH src-dir, Tailwind, TS
pnpm create next-app ai-interview-helper --ts --eslint --tailwind --src-dir --import-alias "@/*"
cd ai-interview-helper

# 2) Install OpenAI SDK
pnpm add openai

# 3) Add files above to the repo (keep paths the same)

# 4) Env
cp .env.example .env.local
# put your OPENAI_API_KEY in .env.local

# 5) Dev
pnpm dev
```

Visit http://localhost:3000 → pick a role → **Generate Questions**.

## To Do
1. Test local run
2. Setup git
3. Add favicon
4. Understand 
    - _app.tsx
    - what does pnpm do
    - what is the option src/lib/api/client.tsx file doing?
5. Update README.md to have only the relevant instructions

## Next (Week 2+)
- Add answer box and `/api/feedback` endpoint.
- Add real-time hint panel (debounced partial answer → `/api/hints`).
- Gate usage for free vs paid.
