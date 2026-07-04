# LinkedIn Outreach CRM Completion Checklist

## Release blockers

- [x] Enforce one open `"Next follow-up"` task per prospect in the database.
- [x] Record all schema changes as ordered SQL migrations in `supabase/migrations`.
- [x] Apply Supabase migrations `003` through `006` in the target project.
- [ ] Validate required production environment variables before deploy.
- [ ] Configure and verify a production deployment target.
- [ ] Run final multi-user RLS acceptance testing with at least two real authenticated users.
- [ ] Run final responsive acceptance testing across dashboard, prospects list, prospect detail, import, analytics, and settings.

## Product readiness

- [ ] Add prospect pagination to keep the list fast with larger datasets.
- [ ] Add active navigation states in the app shell.
- [ ] Polish remaining empty states with clearer calls to action.
- [ ] Add post-launch error monitoring for auth, server actions, and CSV imports.
- [ ] Document backup, migration, and rollback steps.

## Final verification

- [ ] Verify login, logout, and session expiry behavior.
- [ ] Verify create, edit, and delete prospect flows.
- [ ] Verify CSV import, duplicate rejection, skipped-row reporting, and single-word name handling.
- [ ] Verify follow-up creation, completion, cancellation, and reopening flows.
- [ ] Verify timeline entry creation and dashboard updates.
- [ ] Verify anonymous and cross-user access denial for all major tables.
- [x] Run unit validation tests.
- [x] Run TypeScript typecheck.
- [x] Run production build with Webpack on this machine.
- [x] Run `pnpm test:integration` with test credentials.
- [ ] Run browser QA with a real authenticated session.

## Current focus

- [x] Remove temporary DB schema compatibility fallbacks after migration confirmation.
- [ ] Run final browser QA with a real authenticated session.
