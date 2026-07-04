## Deployment Guide

### Required environment variables

Set these in your hosting platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Set these locally for DB-backed verification:

- `TEST_USER_EMAIL`
- `TEST_USER_PASSWORD`

### Pre-deploy checks

Run these from the project root:

```bash
pnpm run verify:release
pnpm run test:integration
```

On this machine, prefer Webpack-based commands because Turbopack has local process-spawn issues.

### Final QA checklist

Before deployment:

1. Sign in with a real user.
2. Open the dashboard and test:
   - `Done today`
   - `Snooze 3 days`
   - `Save next step`
3. Open a prospect and test:
   - quick action update
   - add timeline entry
   - task complete
   - task cancel
   - task reopen
4. Create a new prospect.
5. Edit an existing prospect.
6. Delete a prospect.
7. Import a CSV with:
   - a valid new row
   - a duplicate LinkedIn URL
   - a single-name row
8. Open settings and save changes.
9. Log out and log back in.

After deployment:

1. Repeat login.
2. Open dashboard, prospects, analytics, import, and settings.
3. Verify one write flow works in production:
   - add timeline entry, or
   - dashboard follow-up action

### Database status

The following migrations have already been applied to the current Supabase project:

- `003_single_open_followup_task.sql`
- `004_remove_follow_up_due_status.sql`
- `005_add_task_type.sql`
- `006_timeline_origin.sql`

During migration rollout, one duplicate open `Next follow-up` task was cleaned up so the unique index could be created successfully.

### Known machine-specific note

Local `next build` and `next dev` should use Webpack on this machine when reliability matters:

```bash
pnpm run dev:webpack
pnpm run build:webpack
```
