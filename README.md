# Swiplash

> Web2 + Web3 news summarized in 60 words, Inshorts-style.

## Setup

### 1. Environment variables

```bash
cp .env.example .env
# Fill in DATABASE_URL, CLERK keys, API keys
```

### 2. Install dependencies

```bash
npm install
```

### 3. Database setup

```bash
cd packages/db
npx prisma generate
npx prisma db push   # or prisma migrate deploy in production
```

### 4. Run development

```bash
npm run dev          # starts all apps via Turborepo
```

Or individually:

```bash
# API only
cd apps/api && npx ts-node-dev src/index.ts

# Web only  
cd apps/web && npx next dev

# Mobile only
cd apps/mobile && npx expo start
```

## Architecture

```
apps/
  api/     — Express backend (port 4000)
  web/     — Next.js web + admin (port 3000)
  mobile/  — Expo React Native app

packages/
  db/      — Prisma schema + client
  types/   — Shared TypeScript types
  config/  — Shared constants
```

## Key Features

- **Inshorts-style swipe feed** — vertical swipe through articles
- **60-word AI summaries** via Google Gemini
- **15-min news cron** from 8 sources (Google News, Guardian, CryptoPanic, etc.)
- **Admin dashboard** — approve/reject/feature articles, send push blasts
- **Expo Push Notifications** — free, no third-party required
- **Apple-inspired UI** — rounded cards, smooth animations, dark mode
- **Clerk authentication** — sign in/up on both web and mobile
