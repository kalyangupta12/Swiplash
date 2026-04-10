# 📰 Swiplash — Inshorts-like News App · Full Project Plan

> Web3 + Web2 news, summarized in 60 words, delivered to your pocket.
> Stack: React Native · Next.js · Express · Clerk · Prisma · PostgreSQL · Expo Push

---

## 🗂️ Project Structure (Monorepo)

```
Swiplash/
├── apps/
│   ├── mobile/          # React Native (Expo) — public app
│   ├── web/             # Next.js — public web + admin dashboard
│   └── api/             # Express backend
├── packages/
│   ├── db/              # Prisma schema + migrations
│   ├── types/           # Shared TypeScript types
│   └── config/          # Shared env/config
├── .env                 # Root env (shared secrets)
├── turbo.json           # Turborepo config
└── package.json
```

---

## 🧱 Tech Stack

| Layer              | Technology                              |
|--------------------|------------------------------------------|
| Mobile App         | React Native (Expo SDK 51+)              |
| Web (Public)       | Next.js 14 App Router                    |
| Web (Admin)        | Next.js 14 — `/admin` route group        |
| Backend API        | Express.js (TypeScript)                  |
| Auth               | Clerk (Express middleware + React hooks) |
| Database           | PostgreSQL (Neon)                        |
| ORM                | Prisma                                   |
| Push Notifications | Expo Push Notification Service (free)    |
| News Sources       | Google News RSS, Guardian API, NewsAPI.org, CryptoPanic, free-crypto-news |
| Summarization      | Google Gemini API (free tier)            |
| Deployment         | Coolify (VPS) for API + Web              |

---

## 📡 Free News Sources Utilized

### Web2
| Source            | Type         | Limit           | Usage                        |
|-------------------|--------------|-----------------|------------------------------|
| Google News RSS   | RSS Feed     | Unlimited        | Tech, World, Business, Sports |
| The Guardian API  | REST API     | Free (unlimited) | Long-form quality content     |
| NewsAPI.org       | REST API     | 100 req/day dev  | Dev + early prod              |
| NewsData.io       | REST API     | 200 credits/day  | Category-filtered news        |

### Web3
| Source               | Type         | Limit         | Usage                        |
|----------------------|--------------|---------------|------------------------------|
| CryptoPanic API      | REST API     | Free tier      | Crypto/DeFi news feed         |
| free-crypto-news     | REST API     | No key needed  | BTC, ETH, Solana, NFT news    |
| Cointelegraph RSS    | RSS Feed     | Unlimited      | Web3 market updates           |
| The Block RSS        | RSS Feed     | Unlimited      | DeFi, NFT, on-chain news      |
| Decrypt RSS          | RSS Feed     | Unlimited      | Web3 culture + markets        |

---

## 🗃️ Prisma Schema

```prisma
// packages/db/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id              String   @id @default(cuid())
  clerkId         String   @unique
  email           String   @unique
  name            String?
  role            Role     @default(USER)
  pushToken       String?  // Expo push token
  preferences     Json?    // { categories: [], sources: [] }
  bookmarks       Bookmark[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

enum Role {
  USER
  ADMIN
}

model Article {
  id            String    @id @default(cuid())
  title         String
  summary       String    // 60-word Gemini summary
  originalUrl   String    @unique
  imageUrl      String?
  source        String    // "guardian", "cryptopanic", "gnews", etc.
  category      Category
  subCategory   String?   // "DeFi", "Solana", "AI", "Politics", etc.
  publishedAt   DateTime
  isApproved    Boolean   @default(false) // Admin approval gate
  isFeatured    Boolean   @default(false)
  viewCount     Int       @default(0)
  bookmarks     Bookmark[]
  notifications NotificationLog[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum Category {
  TECHNOLOGY
  BUSINESS
  WORLD
  SPORTS
  SCIENCE
  CRYPTO
  WEB3
  DEFI
  NFT
  ENTERTAINMENT
}

model Bookmark {
  id        String   @id @default(cuid())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    String
  article   Article  @relation(fields: [articleId], references: [id], onDelete: Cascade)
  articleId String
  createdAt DateTime @default(now())

  @@unique([userId, articleId])
}

model NotificationLog {
  id        String   @id @default(cuid())
  article   Article  @relation(fields: [articleId], references: [id])
  articleId String
  sentAt    DateTime @default(now())
  count     Int      // number of devices notified
}

model FetchLog {
  id        String   @id @default(cuid())
  source    String
  fetched   Int      // articles fetched
  saved     Int      // new articles saved
  errors    Int      @default(0)
  ranAt     DateTime @default(now())
}
```

---

## 🔌 Express API — Routes

### Auth Middleware (Clerk)
```
apps/api/src/middleware/auth.ts
  → clerkMiddleware() on all routes
  → requireAuth() on protected routes
  → requireAdmin() custom middleware checking User.role
```

### Public Routes (`/api/v1`)
```
GET  /articles              → paginated feed (filter: category, source, page)
GET  /articles/:id          → single article + increment viewCount
GET  /articles/featured     → featured/trending articles
GET  /categories            → list of categories
POST /users/register        → sync Clerk user to DB, save push token
PUT  /users/preferences     → update category preferences       [requireAuth]
POST /users/push-token      → save/update Expo push token       [requireAuth]
POST /bookmarks/:articleId  → add bookmark                      [requireAuth]
DELETE /bookmarks/:articleId → remove bookmark                  [requireAuth]
GET  /bookmarks             → user's bookmarks                  [requireAuth]
```

### Admin Routes (`/api/v1/admin`) — `[requireAdmin]`
```
GET    /articles/pending    → unapproved articles queue
PATCH  /articles/:id/approve
PATCH  /articles/:id/reject
PATCH  /articles/:id/feature
POST   /articles/trigger-fetch  → manually trigger news fetch job
POST   /notifications/send      → send push to all users or by category
GET    /stats                   → total users, articles, notifications sent
GET    /fetch-logs              → history of fetch jobs
```

---

## ⚙️ News Aggregator Service

### Flow
```
Cron Job (every 15 min)
  ↓
fetchFromAllSources()
  ├── fetchGoogleNewsRSS(categories[])
  ├── fetchGuardianAPI()
  ├── fetchNewsDataIO()
  ├── fetchCryptoPanicAPI()
  ├── fetchFreeCryptoNews()
  └── fetchRSSFeeds([cointelegraph, decrypt, theblock])
  ↓
deduplicateByURL()
  ↓
summarizeWithGemini(article.fullText) → 60-word summary
  ↓
saveToPostgres() — isApproved: false (admin reviews)
  ↓
(Optional) auto-approve trusted sources like Guardian
```

### File: `apps/api/src/jobs/newsFetcher.ts`
```typescript
// Runs via node-cron: '*/15 * * * *'
import cron from 'node-cron';

cron.schedule('*/15 * * * *', async () => {
  await fetchAndProcessNews();
});
```

---

## 🔔 Push Notifications (Expo)

### How it works
1. On app launch, `Notifications.getExpoPushTokenAsync()` is called
2. Token sent to `POST /api/v1/users/push-token`
3. Saved in `User.pushToken` in Postgres
4. When admin approves + features an article → push sent to all users
5. Category-targeted pushes: only users whose `preferences.categories` match

### Push Service: `apps/api/src/services/pushNotification.ts`
```typescript
// Uses Expo's free push API: https://exp.host/--/api/v2/push/send
// No paid service needed — Expo handles FCM/APNs routing for free

async function sendPushToUsers(article: Article, category?: string) {
  const users = await prisma.user.findMany({
    where: category
      ? { pushToken: { not: null }, preferences: { path: ['categories'], array_contains: category } }
      : { pushToken: { not: null } }
  });

  const messages = users.map(u => ({
    to: u.pushToken,
    title: '📰 Breaking News',
    body: article.title,
    data: { articleId: article.id }
  }));

  // Batch send in chunks of 100 to Expo push API
}
```

---

## 📱 React Native App (Expo)

### Screens
```
(tabs)/
  ├── index.tsx         → Home feed (swipe cards, Inshorts style)
  ├── explore.tsx       → Browse by category
  ├── bookmarks.tsx     → Saved articles     [auth required]
  └── profile.tsx       → Preferences, push settings [auth required]

article/[id].tsx        → Full article view + share button
auth/
  ├── sign-in.tsx
  └── sign-up.tsx
```

### Key Libraries
```json
{
  "expo": "~51.0.0",
  "expo-notifications": "*",
  "expo-router": "^3.0.0",
  "@clerk/clerk-expo": "*",
  "react-native-reanimated": "*",
  "react-native-gesture-handler": "*",
  "axios": "*",
  "zustand": "*"
}
```

### Swipe Card UX (Inshorts style)
- Vertical swipe → next article
- Swipe right → bookmark
- Swipe left → skip/hide
- Tap → expand to full summary + "Read Original" button
- Bottom tab for category switching

---

## 🖥️ Next.js Web App

### Public Routes (`/`)
```
/                     → Landing + latest feed
/category/[slug]      → Category-filtered feed
/article/[id]         → Article detail page (OG tags for sharing)
/bookmarks            → User bookmarks [auth]
/profile              → User settings [auth]
```

### Admin Routes (`/admin`) — Clerk `role: ADMIN` check
```
/admin                → Dashboard: stats, fetch logs
/admin/articles       → Pending approval queue
/admin/articles/[id]  → Review + approve/reject/feature
/admin/notifications  → Send push notification blast
/admin/sources        → Toggle news sources on/off
/admin/users          → User list + role management
```

### Clerk Setup (Next.js)
- `@clerk/nextjs` wrapping app with `<ClerkProvider>`
- `middleware.ts` with `clerkMiddleware()` protecting `/admin/*`
- Role check via `auth().sessionClaims.metadata.role`

---

## 🔐 Security

### API Security
- All routes behind Clerk Express middleware: `clerkMiddleware()`
- Protected routes use `requireAuth()` — rejects if no valid Clerk session token
- Admin routes use custom `requireAdmin()` — checks `User.role === 'ADMIN'` in DB
- Rate limiting: `express-rate-limit` — 100 req/15min per IP
- Helmet.js for HTTP security headers
- CORS whitelist: only web app domain + localhost

### Clerk Middleware Setup
```typescript
// apps/api/src/middleware/auth.ts
import { clerkMiddleware, requireAuth } from '@clerk/express';
import { prisma } from '../db';

export const clerkAuth = clerkMiddleware();
export const protect = requireAuth();

export const requireAdmin = async (req, res, next) => {
  const { userId } = req.auth;
  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
};
```

---

## 🌍 Environment Variables

```env
# Database
DATABASE_URL=postgresql://...

# Clerk
CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...

# News APIs
GUARDIAN_API_KEY=
NEWS_API_KEY=
NEWSDATA_API_KEY=
CRYPTOPANIC_API_KEY=

# AI
GEMINI_API_KEY=

# App
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
EXPO_PUBLIC_API_URL=https://api.yourdomain.com
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
```

---

## 📦 Dependencies per App

### `apps/api`
```
express @clerk/express prisma @prisma/client
node-cron axios rss-parser helmet cors
express-rate-limit zod typescript ts-node
@google/generative-ai
```

### `apps/web`
```
next @clerk/nextjs axios swr
tailwindcss shadcn/ui lucide-react
```

### `apps/mobile`
```
expo expo-router expo-notifications
@clerk/clerk-expo react-native-reanimated
react-native-gesture-handler zustand axios
expo-linking expo-constants
```

---

## 🚀 Development Phases

### Phase 1 — Foundation (Week 1)
- [ ] Init monorepo with Turborepo
- [ ] Set up Prisma schema + Neon DB + run migrations
- [ ] Express skeleton with Clerk middleware applied
- [ ] Clerk project setup (separate instances for web + native)
- [ ] Next.js + Expo shells connected to API

### Phase 2 — News Pipeline (Week 2)
- [ ] RSS parser for Google News + all Web3 RSS feeds
- [ ] Guardian API + CryptoPanic + free-crypto-news connectors
- [ ] Gemini summarization service (60-word constraint prompt)
- [ ] node-cron wiring (every 15 min) + FetchLog tracking
- [ ] `GET /articles` paginated endpoint working end-to-end

### Phase 3 — Mobile App (Week 3)
- [ ] Expo Router file structure + Clerk auth screens
- [ ] Home feed swipe card UI (react-native-reanimated)
- [ ] Category browsing tab
- [ ] Expo Push Notifications — token registration on app open
- [ ] Bookmarks feature with optimistic UI

### Phase 4 — Admin Dashboard (Week 4)
- [ ] Admin route group in Next.js with role guard
- [ ] Pending articles queue with approve/reject/feature actions
- [ ] Stats dashboard (users, articles, push logs)
- [ ] Manual push notification sender (all users or by category)
- [ ] Source toggle controls + manual fetch trigger

### Phase 5 — Polish + Deploy (Week 5)
- [ ] Deploy API + Web on Coolify VPS
- [ ] Expo EAS build for TestFlight / Play Store internal testing
- [ ] OG meta tags on `/article/[id]` for social sharing
- [ ] Add `express-rate-limit` + security audit
- [ ] Sentry free tier for error monitoring

---

## 📊 Architecture Diagram

```
┌────────────────────────────────────────────────────────────┐
│                       NEWS SOURCES                         │
│  Google RSS · Guardian · NewsAPI · NewsData · CryptoPanic  │
│  free-crypto-news · Cointelegraph RSS · Decrypt RSS        │
└─────────────────────────┬──────────────────────────────────┘
                          │ every 15 min (cron)
                          ▼
┌────────────────────────────────────────────────────────────┐
│               EXPRESS API (Coolify VPS)                    │
│  ┌───────────────┐  ┌─────────────┐  ┌──────────────────┐ │
│  │  News Fetcher │→ │   Gemini    │→ │  PostgreSQL/Neon  │ │
│  │  (node-cron)  │  │ Summarizer  │  │  (Prisma ORM)    │ │
│  └───────────────┘  └─────────────┘  └──────────────────┘ │
│                                                            │
│  @clerk/express middleware (auth + admin role guard)       │
│  Helmet · CORS · Rate Limiting                             │
│  REST API → /api/v1/*                                      │
└──────────┬───────────────────────────┬─────────────────────┘
           │                           │
           ▼                           ▼
┌──────────────────────┐    ┌───────────────────────────┐
│    Next.js Web       │    │   React Native (Expo)     │
│                      │    │                           │
│  / Public Feed       │    │  Swipe Card Feed          │
│  /article/[id]       │    │  Push Notifications       │
│  /admin/* Dashboard  │    │  Bookmarks                │
│  Clerk Auth          │    │  Clerk Auth               │
└──────────────────────┘    └──────────┬────────────────┘
                                       │ push token reg
                                       ▼
                             ┌──────────────────────┐
                             │   Expo Push API      │
                             │   (100% free)        │
                             │   ↓ FCM   ↓ APNs     │
                             │  Android   iOS       │
                             └──────────────────────┘
```

---

## 💰 Cost Breakdown (at launch)

| Service              | Cost              |
|----------------------|-------------------|
| Neon PostgreSQL      | Free (0.5 GB)     |
| Clerk Auth           | Free (10k MAU)    |
| Google News RSS      | Free              |
| The Guardian API     | Free              |
| free-crypto-news     | Free              |
| CryptoPanic API      | Free tier         |
| NewsData.io          | Free tier         |
| Gemini API           | Free tier         |
| Expo Push            | Free              |
| Coolify VPS          | ~₹500/mo          |
| **Total**            | **~₹500/mo**      |

---

*Built by Kalyan · Deveplexity · #BuildInPublic*