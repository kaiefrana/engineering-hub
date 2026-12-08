# Phase 7: reliability and security
1. `npm i` (adds vitest) then `npx prisma db push` (adds RateLimit table).
2. **Run `npm run typecheck` now.** I could only syntax-check; this is the first real type check. Send me any errors.
3. `npm test` runs 13 unit tests (slugs, token encryption, README rewriting, admin session checks).
## New
- **Login rate limiting:** 10 attempts per 10 min per IP on /api/auth/github/*, 120 uploads/hour. Stored in Postgres so it works on Vercel.
- **Orphan upload cleanup:** weekly cron deletes bucket files older than 24h that no project uses. Test first: `curl -H "Authorization: Bearer $CRON_SECRET" "https://YOURDOMAIN/api/cron/cleanup?dry=1"`. It aborts if its safety checks fail (no URL matches the bucket, or more than 50 deletions unless you add &force=1).
- **Content-Security-Policy:** shipped as *Report-Only* so it cannot break the site. Browse every page, open the browser console, and look for "Content Security Policy" violations. When clean, set `CSP_ENFORCE=1` in Vercel to enforce it.
- **CI:** GitHub Actions runs typecheck + tests on every push.
- Bug found while writing the tests (confirmed: the test fails without the fix): slugs from accented titles ("Café") are now "cafe", not "caf-".
