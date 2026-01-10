# Wordstash ☁️


**Build Your Personal Word Stack.**

Most people look up the same word 5 times and still forget it. Wordstash solves **Vocabulary Amnesia**.
*   **Google** is for looking up.
*   **Wordstash** is for keeping.

Turn your daily reading into a permanent knowledge asset.

## 🧠 The Philosophy: Don't just Read. Collect.
*   **Frictionless:** One click to define IS one click to save.
*   **Compound Interest:** Your vocabulary should grow automatically as you browse.
*   **The Moat:** Your personal collection of words is unique to your life and interests.

## 🛠️ Stack
*   **Web & API**: Next.js 14 (App Router)
*   **Database & Auth**: Supabase
*   **AI**: Groq (Llama-3)
*   **Extension**: React + Vite (Manifest V3)

## 🚀 Quick Start

### 1. Prerequisites
*   Node.js 18+
*   Supabase Account (Free Tier)
*   Groq API Key (Free)

### 2. Environment Setup
Create `web/.env.local` with:
```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
GROQ_API_KEY=...
```

### 3. Database Setup (SQL)
Run this in your **Supabase SQL Editor**:
```sql
create table words (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  term text not null,
  definition text not null,
  example text,
  srs_stage int default 0,
  next_review timestamptz default now(),
  created_at timestamptz default now()
);
alter table words enable row level security;
create policy "Users can view own words" on words for select using (auth.uid() = user_id);
create policy "Users can insert own words" on words for insert with check (auth.uid() = user_id);
create policy "Users can update own words" on words for update using (auth.uid() = user_id);
```

### 4. Run Locally

**Terminal 1 (Web App)**:
```bash
npm run dev --workspace=web
# Opens http://localhost:3000
```

**Terminal 2 (Extension)**:
1.  `npm run build --workspace=extension`
2.  Open Chrome -> `chrome://extensions` -> Load Unpacked -> Select `extension/dist`.
