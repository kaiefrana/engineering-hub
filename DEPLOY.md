# Phase 4 setup and deployment
## 1. New packages
`npm i @supabase/supabase-js react-markdown remark-gfm server-only`
## 2. Storage bucket (uploads)
Supabase > Storage > New bucket: name `media`, **Public bucket ON**, file size limit 50 MB,
allowed MIME types: image/png, image/jpeg, image/webp, image/gif, image/avif, video/mp4, video/webm.
(The bucket limits are a second line of defence; the server also validates type and size before issuing an upload URL.)
Copy Project URL, anon key and service_role key (Settings > API) into .env.local (see .env.example).
The service_role key must never get a NEXT_PUBLIC_ prefix.
## 3. Auto-sync
`vercel.json` runs /api/cron/sync daily at 03:00 UTC (Vercel Hobby allows once per day; Pro allows more often).
Set CRON_SECRET in Vercel env vars. Vercel sends it automatically. Test: curl -H "Authorization: Bearer $CRON_SECRET" https://YOURDOMAIN/api/cron/sync
## 4. Deploy (Vercel)
1. Push to GitHub, import the repo in Vercel.
2. Add every variable from .env.example. Set APP_URL to the real https domain.
3. GitHub OAuth: create a second OAuth App for production (callback https://YOURDOMAIN/api/auth/github/callback) or change the existing one's URLs.
4. Run `npx prisma db push` once against the production DATABASE_URL/DIRECT_URL.
5. Visit /admin, sign in, press Sync now.
## 5. Production checklist
- [ ] /admin redirects to GitHub login when signed out; a different GitHub account gets 403
- [ ] Create project, upload cover, publish, then open /projects/slug
- [ ] Unpublish: public page returns 404
- [ ] Delete shows the confirmation dialog
- [ ] Hide a repo: it disappears from Home and My Work
- [ ] Cron endpoint returns 401 without the secret, JSON with it
## Not included
3D CAD viewer (upload CAD as images/video for now), orphaned-file cleanup in storage when a project is deleted, content-security-policy header, login rate limiting.
