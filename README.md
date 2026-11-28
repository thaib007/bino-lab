<p align="center">
  <img src="docs/banner.svg" alt="বিজ্ঞানাগার · BigyanLab BD" width="100%" />
</p>

<p align="center">
  <strong>এনসিটিবি ৯ম–১২শ শ্রেণির পদার্থ, রসায়ন ও জীববিজ্ঞান ব্যবহারিক — ব্রাউজারে।</strong><br />
  A gamified virtual science lab for Bangladesh’s NCTB practicals. Bangla and English.
</p>

<p align="center">
  <a href="https://gamified-virtual-science-lab.vercel.app"><img src="https://img.shields.io/badge/Live_lab-open-10b981?style=for-the-badge" alt="Open the live lab" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/NCTB-SSC%20%2F%20HSC-0f172a?style=for-the-badge" alt="NCTB SSC and HSC" />
</p>

<p align="center">
  <a href="https://gamified-virtual-science-lab.vercel.app">Launch the lab</a>
  ·
  <a href="#labs">Six practicals</a>
  ·
  <a href="#run-locally">Run locally</a>
</p>

---

## Why this exists

School practicals are hard to repeat at home. BigyanLab BD lets a student change the length of a pendulum, drip a burette, or focus a microscope, then write the reading in a digital lab notebook. Mistakes open a coach instead of a red mark. XP, streaks, and scientist badges keep the session going.

The interface is Bangla first, with an English toggle.

## Labs

| Lab | What the student does | Idea they check |
| --- | --- | --- |
| সরল দোলক · Simple pendulum | Set length, mass, gravity (Dhaka, Earth, Moon, Jupiter) and time 20 oscillations | `g = 4π² L / T²` |
| ওহমের সূত্র · Ohm’s law | Sweep voltage and rheostat, watch the V–I line, catch a short | `V = IR` |
| অম্ল-ক্ষারক টাইট্রেশন | Drop titrant, swirl, watch pH and the indicator change | `S₁V₁ / n₁ = S₂V₂ / n₂` |
| শিখা পরীক্ষা · Flame test | Set the Bunsen collar, clean the wire, hold a salt in the flame | Cation colours |
| যৌগিক অণুবীক্ষণ | Stain onion cells, change objective and fine focus | Eyepiece × objective |
| হাইড্রিলা সালোকসংশ্লেষণ | Move the lamp and change bicarbonate, count oxygen bubbles | Rate vs light and CO₂ |

Each bench has a stopwatch or live meter, a reset, and **ল্যাব খাতায় পাঠ যোগ করুন**. A wrong move can open **Safe Mistake Coach** with the cause and a safer next step.

## Around the bench

- **ডিজিটাল ল্যাব খাতা** keeps readings, result, and percentage error.
- **পদক ও এক্সপি** tracks streak, level, and badges named for Bangladeshi scientists (S. N. Bose, Qudrat-i-Khuda, J. C. Bose, Jamal Nazrul Islam, and others).
- **সাপ্তাহিক রিপোর্ট** summarizes the week for a student, parent, or teacher.
- **API console** and **deploy guide** sit in the same app, so the calculation engine is visible.
- **Flutter blueprint** is an in-app plan for a future mobile client. The shipped product is this web lab.

The leaderboard on `/api/leaderboard` is a sample roster for the demo. Profile, notebook, badges, and the weekly report need Postgres.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Drizzle ORM · Postgres · canvas on the benches

## Run locally

```bash
npm install
cp .env.example .env
# put a real DATABASE_URL in .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The six benches render without a database. Register and login live at `/login`. Profile, notebook, badges, weekly report, and `/api/health` answer only after `DATABASE_URL` points at Postgres and the tables exist. The first register also creates the `users` table, including `password_hash`, when that URL is set:

```bash
npx drizzle-kit push
```

`drizzle.config.json` currently points at a local database. Point `dbCredentials.url` at the same database as `DATABASE_URL` before pushing the schema.

| Variable | Required | Use |
| --- | --- | --- |
| `DATABASE_URL` | For saved progress and accounts | Neon or Supabase Postgres URL |
| `AUTH_SECRET` | For the login cookie in production | Long random string. A dev fallback exists, but production should set its own |
| `SMTP_USER` `SMTP_PASS` | To email the 6-digit code | Gmail or another SMTP account. `SMTP_HOST` defaults to `smtp.gmail.com` and `SMTP_PORT` to `465` |
| `RESEND_API_KEY` | Alternative to SMTP | Sends the same code through Resend |
| `NEXT_PUBLIC_APP_URL` | No | Canonical URL in `robots.txt` and `sitemap.xml` |

## API

| Method | Path | Role |
| --- | --- | --- |
| `GET` `POST` | `/api/simulation` | Formulas and a calculation for one practical |
| `POST` | `/api/auth/email-code` | Email a 6-digit code for register or login |
| `POST` | `/api/auth/register` | Create the account after the email code matches |
| `POST` | `/api/auth/login` | Sign in after the email code matches |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/me` | Current student, or `authenticated: false` |
| `GET` `POST` | `/api/profile` | Signed-in student card, XP, language |
| `GET` `POST` `DELETE` | `/api/notebook` | Lab-notebook rows |
| `GET` | `/api/experiments` | Practical catalog (seeds on first read) |
| `GET` | `/api/badges` | Badge catalog |
| `GET` `POST` | `/api/weekly-report` | Week summary |
| `GET` `POST` | `/api/mistake-coach` | Cause and a safer next step |
| `GET` | `/api/leaderboard` | Sample ranking |
| `GET` | `/api/health` | `select 1` against Postgres |

## Deploy

Production: [gamified-virtual-science-lab.vercel.app](https://gamified-virtual-science-lab.vercel.app)

```bash
npx vercel --prod
```

Set `DATABASE_URL` on the host before expecting notebook or XP to stick. `vercel.json` installs with `npm ci` and builds with `npm run build`. A container build is in `Dockerfile`.

## Layout

```
src/app/page.tsx          lab shell
src/app/login/page.tsx    register and login
src/components/AuthScreen.tsx
src/components/labs       six practical benches
src/components            notebook, rewards, coach, API explorer
src/app/api               calculation and progress routes
src/db                    Drizzle schema and seed
src/lib/translations.ts   Bangla and English copy
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local lab |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
