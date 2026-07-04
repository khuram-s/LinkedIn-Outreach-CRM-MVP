# LinkedIn Outreach CRM MVP

Manual-first LinkedIn outreach CRM built with `Next.js 15/16 style App Router`, `TypeScript`, `Tailwind CSS`, and `Supabase`.

## What it includes

- Supabase Auth login/signup flow
- Protected app shell and server-side session checks
- Prospect CRUD with filters
- Follow-up dashboard with a `Do This Today` list
- Prospect detail view with quick actions and timeline entries
- CSV import with lightweight field mapping
- Basic analytics
- Supabase SQL migration with RLS policies

## Local setup

1. Copy `.env.example` to `.env.local`
2. Add your Supabase project URL and anon key
3. Apply the SQL migrations in order from [supabase/migrations/001_linkedin_crm.sql](/Users/khuram/Documents/Codex/CRM%20-%20Linkedin%20/supabase/migrations/001_linkedin_crm.sql) through [supabase/migrations/006_timeline_origin.sql](/Users/khuram/Documents/Codex/CRM%20-%20Linkedin%20/supabase/migrations/006_timeline_origin.sql)
4. Install dependencies with `pnpm install`
5. Start the app with `pnpm run dev:webpack`

## Notes

- This MVP is intentionally manual-first
- No LinkedIn scraping or messaging automation is included
- Duplicate import prevention is based on `linkedin_url` per user
- This machine currently needs Webpack for local `dev` and `build` flows because Turbopack can fail with CSS pooled-process spawn errors

## Release checklist

1. Add `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` to `.env.local` for the integration suite.
2. Run `pnpm run verify:release`.
3. Run `pnpm run test:integration`.
4. Smoke-test the live app flows: login, dashboard follow-up actions, quick actions, timeline add, task status changes, prospect CRUD, CSV import, settings.
