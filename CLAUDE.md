# CLAUDE.md - AI Assistant Guide to Wordstash

> **Last Updated**: 2026-01-19
> **Purpose**: Comprehensive reference for AI assistants working on the Wordstash codebase

---

## 📋 Quick Reference

**Project**: Wordstash - Build Your Personal Word Stack
**Architecture**: Monorepo (npm workspaces)
**Primary Goal**: Help users understand unfamiliar words in the moment and retain them over time
**Core Loop**: Highlight → Understand → Save → Revisit

**Key Command**: Always reference `.agent/rules/guideline.md` for product philosophy and engineering principles

---

## 🏗️ Architecture Overview

### Project Structure
```
/Wordstash/
├── /web/                    # Next.js web app + API (PORT 3000)
│   ├── /app/               # App Router pages & API routes
│   ├── /lib/               # Supabase & LLM clients
│   └── /types/             # TypeScript definitions
├── /extension/             # Chrome extension (Manifest V3)
│   ├── /src/
│   │   ├── /content/      # Content scripts (word selection, tooltip)
│   │   ├── /background/   # Service worker
│   │   ├── App.tsx        # Extension popup UI
│   │   └── main.tsx       # React entry point
│   └── /public/
│       └── manifest.json  # Extension manifest
├── /.agent/
│   └── /rules/
│       └── guideline.md   # **READ THIS FIRST** - Product principles
├── README.md              # User-facing setup guide
├── task.md               # Development task list
└── package.json          # Root workspace config
```

### Tech Stack

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| **Frontend** | React | 19.2.0+ | Used in both web and extension |
| **Framework** | Next.js | 16.1.1 | App Router (Server & Client Components) |
| **Styling** | Tailwind CSS | 4.x | With PostCSS, dark mode support |
| **Language** | TypeScript | 5.x | Strict mode enabled throughout |
| **Database** | Supabase | PostgreSQL | With Row Level Security (RLS) |
| **Auth** | Supabase Auth | - | Google OAuth integration |
| **AI/LLM** | Groq | Llama-3.1-8b-instant | For word definitions |
| **Extension Build** | Vite + CRXJS | 7.2.4 | Manifest V3 support |
| **Validation** | Zod | 4.3.5 | Schema validation |
| **Icons** | lucide-react | - | UI icons |

---

## 🎯 Core Concepts

### 1. The Core Loop (Non-Negotiable)
Every feature must strengthen one of these steps:
1. **Highlight** - User selects word on any webpage
2. **Understand** - AI provides definition + example instantly
3. **Save** - User saves word to personal collection
4. **Revisit** - Spaced Repetition System (SRS) for review

### 2. Spaced Repetition System (SRS)
```typescript
srs_stage: 0-5 (integer)
  - 0: New word
  - 1-5: Progressively longer review intervals

Review intervals logic:
  - "Easy": srs_stage++, next_review = now() + (2^srs_stage) days
  - "Good": srs_stage stays, next_review = now() + (1.5^srs_stage) days
  - "Hard": srs_stage = 0, next_review = now()
```

### 3. Authentication Sync Bridge
The extension and web app maintain auth state via:
- **Web app** emits custom events: `wordstash-auth`, `wordstash-logout`
- **Web app** creates `#wordstash-user-data` DOM element with user info
- **Extension** listens via `auth-listener.ts` content script
- **Extension** stores in `chrome.storage.local`: `{ userId, email }`
- Bidirectional sync on storage changes

---

## 📁 Key Files Reference

### Web App (`/web/`)

| File | Purpose | Key Points |
|------|---------|-----------|
| `app/page.tsx` | Dashboard - displays saved words | Fetches user words, shows extension status |
| `app/revise/page.tsx` | SRS review interface | Implements Easy/Good/Hard rating system |
| `app/layout.tsx` | Root layout | Applies global styles, fonts, dark mode |
| `app/api/explain/route.ts` | **AI endpoint** - word definitions | Calls Groq LLM, CORS-enabled |
| `app/api/words/route.ts` | **CRUD endpoint** - save/retrieve words | Supabase integration, RLS enforced |
| `app/api/me/route.ts` | User auth check | Returns current user session |
| `lib/supabase.ts` | Client-side Supabase instance | Browser auth |
| `lib/supabase-server.ts` | Server-side Supabase client | API routes, SSR |
| `lib/llm.ts` | Groq API integration | JSON-structured definitions |
| `types/database.ts` | Database schema types | Generated from Supabase |

### Extension (`/extension/`)

| File | Purpose | Key Points |
|------|---------|-----------|
| `src/content/index.tsx` | Main content script | Detects word selection, mounts tooltip |
| `src/content/Tooltip.tsx` | Floating definition popup | Calls `/api/explain`, shows Save button |
| `src/content/auth-listener.ts` | Auth sync listener | Monitors DOM for auth events |
| `src/App.tsx` | Extension popup UI | Shows user status, login/logout |
| `src/background/index.ts` | Service worker | Currently minimal |
| `public/manifest.json` | Extension manifest (V3) | Permissions, content scripts |

---

## 💻 Development Workflows

### Initial Setup
```bash
# 1. Install dependencies (run from root)
npm install

# 2. Create web/.env.local
NEXT_PUBLIC_SUPABASE_URL=<your-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-key>
GROQ_API_KEY=<your-key>

# 3. Set up Supabase database (see README.md for SQL)
```

### Development Mode
```bash
# Terminal 1: Start web app
npm run dev:web
# → http://localhost:3000

# Terminal 2: Build extension
npm run build:ext
# → extension/dist/

# Terminal 3 (optional): Extension dev mode with HMR
cd extension && npm run dev
```

### Load Extension in Chrome
1. Navigate to `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `/extension/dist` folder

### Common Commands
```bash
npm run dev:web          # Start Next.js dev server
npm run build:ext        # Build extension for production
npm run lint             # Run ESLint (in extension workspace)
```

---

## 🎨 Coding Conventions

### General Principles (from `.agent/rules/guideline.md`)
1. **Scope Discipline**: Build the smallest possible system that fully delivers the core loop
2. **Prefer clarity over cleverness**
3. **Defer complexity until user behavior demands it**
4. **Avoid building features "just in case"**

### TypeScript Standards
- ✅ Always use TypeScript strict mode
- ✅ Define interfaces for all API responses
- ✅ Use Zod for runtime validation where needed
- ✅ Avoid `any` type - use `unknown` if truly dynamic

### React Patterns
- ✅ Use `'use client'` directive when client-side state is needed
- ✅ Keep components focused and single-purpose
- ✅ Extract reusable logic to custom hooks
- ❌ Avoid deeply nested component trees
- ❌ Don't over-optimize with React.memo unless profiled

### API Design
- ✅ All API routes must include CORS headers (extension access)
- ✅ Validate inputs with Zod or manual checks
- ✅ Return consistent JSON structure
- ✅ Handle errors gracefully with user-friendly messages
- ❌ Never expose secrets in client-side code

### Extension Development
- ✅ Use Shadow DOM for tooltip to prevent CSS conflicts
- ✅ Always check auth state before API calls
- ✅ Clean up event listeners on unmount
- ❌ Never block page interaction
- ❌ Don't assume DOM structure of host page

### Styling
- ✅ Use Tailwind utility classes
- ✅ Use CSS variables for theme colors
- ✅ Mobile-first responsive design
- ❌ Avoid inline styles unless dynamic
- ❌ Don't use `!important` (refactor specificity instead)

---

## 🔒 Security Best Practices

### Authentication
- ✅ Always validate user session server-side
- ✅ Use Supabase RLS policies for data isolation
- ✅ Never trust client-provided `userId`
- ❌ Don't store auth tokens in extension local storage

### Data Access
```typescript
// ✅ CORRECT: RLS automatically filters by auth.uid()
const { data } = await supabase.from('words').select('*')

// ❌ WRONG: Never trust client userId
const { data } = await supabase
  .from('words')
  .select('*')
  .eq('user_id', clientProvidedUserId) // Vulnerable!
```

### API Security
- ✅ Validate all inputs (never trust client data)
- ✅ Rate limit API endpoints (future consideration)
- ✅ Sanitize LLM outputs before displaying
- ❌ Never log sensitive user data

---

## 🗄️ Database Schema

### `words` Table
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
```

### Row Level Security (RLS) Policies
```sql
-- Users can only view their own words
create policy "Users can view own words"
  on words for select
  using (auth.uid() = user_id);

-- Users can only insert their own words
create policy "Users can insert own words"
  on words for insert
  with check (auth.uid() = user_id);

-- Users can only update their own words
create policy "Users can update own words"
  on words for update
  using (auth.uid() = user_id);
```

**CRITICAL**: Never bypass RLS in API routes. Always use authenticated Supabase client.

---

## 🌐 API Endpoints

### POST `/api/explain`
**Purpose**: Get AI-generated definition for a word

**Request**:
```json
{
  "text": "ephemeral"
}
```

**Response**:
```json
{
  "term": "ephemeral",
  "definition": "lasting for a very short time",
  "pronunciation": "ih-FEM-er-uhl",
  "example": "The beauty of cherry blossoms is ephemeral, lasting only a week."
}
```

**Implementation Notes**:
- Calls Groq LLM with JSON format request
- Fallback template if API fails
- No auth required (definitions are public)
- CORS-enabled

### POST `/api/words`
**Purpose**: Save a word to user's collection

**Request**:
```json
{
  "userId": "uuid-string",
  "term": "ephemeral",
  "definition": "lasting for a very short time",
  "example": "..."
}
```

**Response**:
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "term": "ephemeral",
  "definition": "...",
  "example": "...",
  "srs_stage": 0,
  "next_review": "2026-01-19T12:00:00Z",
  "created_at": "2026-01-19T12:00:00Z"
}
```

**Implementation Notes**:
- Server-side validates auth session
- RLS policy enforces user_id matching
- Initial srs_stage = 0, next_review = now()

### GET `/api/me`
**Purpose**: Get current authenticated user

**Response**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

**Implementation Notes**:
- Returns `null` if not authenticated
- CORS-enabled for extension

---

## 🧩 Extension Architecture

### Content Script Lifecycle
```
1. User selects text on webpage
   ↓
2. mouseup event fires → content/index.tsx
   ↓
3. Validation:
   - Max 50 chars
   - Single word only (no spaces)
   - Not inside existing tooltip
   ↓
4. Mount Tooltip component via Shadow DOM
   ↓
5. Tooltip calls /api/explain
   ↓
6. User clicks "Save" → calls /api/words
   ↓
7. Tooltip shows success, auto-closes after 2s
```

### Auth Sync Flow
```
Web App (Login):
  1. User logs in via Google OAuth
  2. Supabase auth session created
  3. DOM element created: <div id="wordstash-user-data" data-user-id="..." data-email="...">
  4. Custom event dispatched: 'wordstash-auth'

Extension:
  1. auth-listener.ts detects event/DOM change
  2. Extracts userId + email
  3. Stores in chrome.storage.local
  4. Extension popup updates UI
```

### Tooltip Behavior Rules (from guideline.md)
- ✅ Readable within a few seconds
- ✅ Auto-dismiss on scroll, outside click, new selection
- ✅ Interaction (hover, click) pauses dismissal
- ❌ Never stack or overlap tooltips
- ❌ Never block page interaction

---

## 🧪 Testing Philosophy

**Current State**: No formal testing framework yet

**From `.agent/rules/guideline.md`**:
- Test core logic that can break user trust:
  - Word validation
  - Save flows
  - Rate limits
- Prefer a few meaningful tests over exhaustive coverage
- Avoid brittle UI snapshot tests for fast-moving MVPs

**Recommended Test Priorities** (when implementing tests):
1. API route integration tests (`/api/explain`, `/api/words`)
2. SRS calculation logic
3. Word validation (single word, length limits)
4. Auth sync edge cases
5. LLM response parsing

---

## 🚨 Common Gotchas

### 1. CORS Issues
**Problem**: Extension can't call API
**Solution**: Ensure all API routes include:
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
}
```

### 2. Extension Not Loading
**Problem**: Changes not reflected in Chrome
**Solution**:
- Click "Reload" button in `chrome://extensions`
- Rebuild extension: `npm run build:ext`
- Check for manifest.json errors in console

### 3. Auth Not Syncing
**Problem**: Extension doesn't detect login
**Solution**:
- Verify web app creates `#wordstash-user-data` element
- Check browser console for auth-listener.ts logs
- Ensure manifest.json includes web app URL in host_permissions

### 4. Supabase RLS Blocking Queries
**Problem**: API returns empty results even with valid data
**Solution**:
- Verify RLS policies are correct
- Use server-side Supabase client in API routes
- Check user session is valid with `supabase.auth.getUser()`

### 5. Tooltip CSS Conflicts
**Problem**: Host page styles override tooltip
**Solution**:
- Always use Shadow DOM for style isolation
- Don't rely on global CSS in content scripts

### 6. Single Word Validation
**Problem**: Tooltip allows phrases or paragraphs
**Solution**:
```typescript
// Current validation in content/index.tsx
if (text.length > 50 || /\s/.test(text)) {
  return; // Reject
}
```

---

## 🔄 Git Workflow

### Branch Strategy
- **Main branch**: `` (stable production code)
- **Feature branches**: `claude/claude-md-mklgx27ywzl0c2zy-KDQbf` (current)
- Always develop on designated feature branches
- Never push directly to main without permission

### Commit Conventions
- ✅ Use descriptive commit messages (imperative mood)
- ✅ Prefix with type: `feat:`, `fix:`, `refactor:`, `docs:`
- ✅ Reference issue numbers if applicable
- ❌ Don't commit secrets or `.env` files

### Example Commits (from git log)
```
feat: Restrict tooltip to single word selections
Update positioning to Personal Word Stack
Update project name to Wordstash
Fix logout sync between web app and extension
Fix auth sync race condition
```

### Push Commands
```bash
# Always use -u flag for feature branches
git push -u origin claude/claude-md-mklgx27ywzl0c2zy-KDQbf

# CRITICAL: Branch must start with 'claude/' and match session ID
# Otherwise push will fail with 403 error
```

---

## 🎯 Common Tasks Guide

### Adding a New API Endpoint
1. Create route file in `/web/app/api/<endpoint>/route.ts`
2. Export `GET`, `POST`, or other HTTP method handlers
3. Add CORS headers for extension access
4. Validate inputs with Zod or manual checks
5. Use `lib/supabase-server.ts` for authenticated queries
6. Return consistent JSON structure

**Example**:
```typescript
// app/api/example/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: corsHeaders }
      )
    }

    // Your logic here

    return NextResponse.json(
      { success: true },
      { headers: corsHeaders }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500, headers: corsHeaders }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders })
}
```

### Modifying the SRS Algorithm
1. Locate logic in `/web/app/revise/page.tsx`
2. Update interval calculation in rating button handlers
3. Consider backwards compatibility for existing words
4. Test with various srs_stage values (0-5)

### Adding Extension Features
1. Determine if feature belongs in:
   - Content script (page interaction)
   - Popup (user-initiated action)
   - Background (persistent logic)
2. Update manifest.json permissions if needed
3. Rebuild extension: `npm run build:ext`
4. Test in Chrome and reload extension

### Updating Database Schema
1. Write SQL migration in Supabase SQL Editor
2. Update `/web/types/database.ts` types
3. Test with RLS policies enabled
4. Consider data migration for existing users

---

## 🌍 Deployment

**Web App**: Hosted on Vercel
**URL**: https://wordstash-web-geeths-projects-3b56fd43.vercel.app

**Extension**: Manual distribution (not on Chrome Web Store yet)

**Environment Variables** (Vercel):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GROQ_API_KEY`

---

## 📚 Key References

1. **Product Philosophy**: `.agent/rules/guideline.md` - Read this first!
2. **Setup Guide**: `README.md` - User-facing documentation
3. **Task List**: `task.md` - Current development tasks
4. **Supabase Docs**: https://supabase.com/docs
5. **Next.js App Router**: https://nextjs.org/docs/app
6. **Chrome Extension Manifest V3**: https://developer.chrome.com/docs/extensions/mv3/

---

## 🤝 AI Assistant Guidelines

### When Making Changes
1. ✅ **Always read `.agent/rules/guideline.md` first** - Contains core product principles
2. ✅ Ask: "Does this strengthen the core loop?" before adding features
3. ✅ Prioritize simplicity and clarity over cleverness
4. ✅ Validate all user inputs and handle errors gracefully
5. ✅ Test changes in both web app and extension contexts
6. ❌ Don't add features "just in case" - defer complexity
7. ❌ Don't break the core loop for edge cases
8. ❌ Don't compromise security for convenience

### Communication Style
- Be concise and direct
- Reference specific files with line numbers (e.g., `app/page.tsx:42`)
- Explain trade-offs when suggesting changes
- Ask clarifying questions before making assumptions

### When Uncertain
- Check existing patterns in the codebase
- Refer to `.agent/rules/guideline.md` for guidance
- Ask user for clarification on product decisions
- Prefer smaller, reversible changes over large refactors

---

## 🔄 Document Maintenance

**This document should be updated when**:
- New major features are added
- Architecture changes significantly
- New conventions are established
- Dependencies are upgraded (major versions)
- Deployment process changes

**Version History**:
- 2026-01-19: Initial creation (comprehensive codebase analysis)

---

## ❓ Quick FAQ

**Q: Why is there no testing framework?**
A: Per guideline.md, the MVP prioritizes few meaningful tests over exhaustive coverage. Core logic (word validation, save flows) should be tested when implemented.

**Q: Why use Groq instead of OpenAI?**
A: Cost-effective AI inference with fast response times. Llama-3.1-8b-instant is sufficient for dictionary-style definitions.

**Q: Why Manifest V3?**
A: Future-proof extension architecture. Manifest V2 is deprecated by Chrome.

**Q: Why separate workspaces instead of monolith?**
A: Clear separation of concerns. Extension and web app have different build processes and deployment targets.

**Q: Why Shadow DOM for tooltip?**
A: Prevents CSS conflicts with host page styles. Ensures consistent tooltip appearance across all websites.

**Q: Can I add analytics/tracking?**
A: Only if it "informs product decisions" (guideline.md §11). Avoid invasive tracking. Prioritize privacy.

---

**Remember**: The guiding question for all changes is:
> **Does this make it easier for a user to understand and remember words?**

If the answer is unclear, don't build it.
