# Reclaim — Lost & Found (demo)

A small demo of a lost & found platform: people report lost or found items, and the app scores
every report against the others (description, photo colours, category, colour, distance, timing)
and explains each match.

It's **one Next.js project**: the frontend pages and the backend API live in the same app and
deploy together as **one Vercel project**. No second server, no URLs to connect.

```
lostfound/
├── src/app/                     ← FRONTEND (pages)
│   ├── page.tsx                   /            home
│   ├── browse/page.tsx            /browse      list + search
│   ├── report/page.tsx            /report      report lost / found
│   ├── items/[id]/page.tsx        /items/:id   one report + its matches
│   └── api/[[...path]]/route.ts ← BACKEND (API routes, run as a serverless function on Vercel)
├── src/server/                  ← backend logic: in-memory store + matching
├── src/components/              ← UI components
└── src/lib/constants.ts         ← shared by both (campus locations, categories)
```

### How the frontend talks to the backend

Both are served from the same domain, so the browser just calls a relative path:

```ts
// src/components/api.ts  (frontend)
fetch("/api/items")            // → handled by src/app/api/[[...path]]/route.ts
```

```ts
// src/app/api/[[...path]]/route.ts  (backend)
export async function GET(req, { params }) { ... }   // GET  /api/items, /api/items/:id, /api/health, /api/stats
export async function POST(req, { params }) { ... }  // POST /api/items
```

Locally that's `http://localhost:3000/api/...`. On Vercel it's `https://your-app.vercel.app/api/...`.
There's no CORS and no environment variable needed, because it's the same origin.

---

## 1. Run it locally

You need Node.js 18 or newer.

```powershell
npm install
```
```powershell
npm run dev
```

Open http://localhost:3000. The pill in the top bar says **API connected · local**, which means
the page reached the API route. Check the API directly at http://localhost:3000/api/health.

---

## 2. Push to GitHub

1. Create an empty repository on GitHub (no README), e.g. `reclaim-lost-found`.
2. In the project folder:
```powershell
git init
```
```powershell
git add .
```
```powershell
git commit -m "Reclaim lost & found demo"
```
```powershell
git branch -M main
```
```powershell
git remote add origin https://github.com/<your-username>/reclaim-lost-found.git
```
```powershell
git push -u origin main
```
`.gitignore` already excludes `node_modules`, `.next` and `.env*`.

---

## 3. Deploy on Vercel

1. Go to https://vercel.com/new and sign in with GitHub.
2. **Import** the `reclaim-lost-found` repository.
3. Vercel detects **Next.js** automatically. Leave every setting at its default
   (Root Directory `./`, build command `next build`). No environment variables are needed.
4. Click **Deploy**. In about a minute you get a URL like `https://reclaim-lost-found.vercel.app`.
5. Open it. The top bar should say **API connected · vercel**. Also try `/api/health`.

On Vercel, the pages are served as static/edge content, and `src/app/api/[[...path]]/route.ts`
becomes a **serverless function** automatically. That's the "backend" running on Vercel.

From now on, every `git push` to `main` redeploys automatically, and each pull request gets its own
preview URL.

---

## Troubleshooting

| What you see | Cause | Fix |
|---|---|---|
| Build fails on Vercel | Usually a TypeScript error | Run `npm run build` locally, fix the error, push again |
| “API unreachable” pill | The API route crashed | Vercel → your project → **Logs** (or the terminal locally) |
| Reports I added disappeared | The demo keeps data **in memory**, and serverless instances restart | Expected for a demo. For real use, add a database (e.g. MongoDB Atlas or Vercel Postgres) |

---

## API reference

| Method | Path | Description |
|---|---|---|
| GET  | `/api/health` | Status, environment (`local`/`vercel`) and item count |
| GET  | `/api/stats` | Lost / found counts |
| GET  | `/api/items?type=lost\|found&q=&category=` | List and search reports |
| GET  | `/api/items/:id` | One report and its ranked matches |
| POST | `/api/items` | Create a report. Runs Intake → Matcher → Notifier and returns the trace and matches |

## How matching works

`src/server/matcher.ts` scores each lost/found pair from 0 to 1:

| Signal | Weight | How |
|---|---|---|
| Description | 30% | Word overlap after removing filler words and mapping synonyms (mobile → phone, purse → wallet) |
| Photo | 20% | Colour-histogram overlap. The browser fingerprints the photo on upload |
| Category | 15% | Exact or related category (Phone ↔ Electronics) |
| Colour | 10% | Same colour family (navy = blue) |
| Place | 12% | Distance between campus zones |
| Timing | 13% | Found soon after it was lost. Found before it was lost scores low |

Pairs above 40% are shown, with plain-language reasons for each.
