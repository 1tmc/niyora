# Niyora

Niyora is a Next.js App Router application for AI-powered document intelligence. It supports authenticated document upload, extraction, grounded Q&A, summaries, simplification, and secure per-user storage with Supabase.

## Tech Stack

- Next.js 16 (App Router)
- TypeScript + React
- Supabase (Auth, Postgres, Storage, RLS)
- Google Gemini API via `@google/genai` (server-side only)

## Environment Variables

Create a local `.env.local` file:

```bash
cp .env.example .env.local
```

Required variables:

- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional variables:

- `NEXT_PUBLIC_SUPPORT_EMAIL`

## Supabase Setup

1. Create a Supabase project.
2. In project settings, copy:
- Project URL -> `NEXT_PUBLIC_SUPABASE_URL`
- Anon public key -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Run the SQL migration in your Supabase SQL editor:
- File: `supabase/migrations/202612090001_init.sql`
- File: `supabase/migrations/202612110001_support_and_preferences.sql`
4. Confirm tables exist:
- `profiles`
- `documents`
- `conversations`
- `messages`
- `usage_records`
- `user_preferences`
- `support_tickets`
- `support_ticket_replies`
5. Confirm storage bucket exists:
- Bucket name: `documents`
- Private bucket with policies from the migration.
- Bucket name: `support-attachments`
- Private bucket with image-only policies from the migration.

## Local Development

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Auth and Route Protection

- Public routes: `/`, `/login`, `/signup`, `/forgot-password`, `/reset-password`
- Protected routes: `/dashboard` and children
- Middleware redirects unauthenticated users from `/dashboard` to `/login`.

## API Surface (Supabase-backed)

- `POST /api/documents/ingest`
- `GET /api/documents`
- `GET|PATCH|DELETE /api/documents/:id`
- `GET /api/documents/:id/download`
- `GET /api/dashboard/stats`
- `GET|POST /api/conversations`
- `DELETE /api/conversations/:id`
- `GET|POST /api/conversations/:id/messages`
- `GET|PATCH /api/profile`
- `GET|PATCH /api/preferences`
- `GET /api/account/subscription`
- `POST /api/account/delete`
- `GET|POST /api/support/tickets`
- `GET /api/support/tickets/:id`
- `POST /api/support/tickets/:id/replies`
- `POST /api/ai/ask`
- `POST /api/ai/summaries`
- `POST /api/ai/simplify`
- `POST /api/ai/extract`
- `POST /api/ai/rewrite`
- `POST /api/ai/trial` (one-time guest trial)

## Security Notes

- Never expose Supabase service role keys in the browser.
- Gemini calls are server-side only.
- RLS is enabled for all app tables.
- Storage access is constrained to object paths prefixed by authenticated user UUID.

## Validation

Run checks:

```bash
npm run lint
npm run build
```

If build fails due to missing env vars, ensure `.env.local` is populated before running.
