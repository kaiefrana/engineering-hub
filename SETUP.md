# Setup (Phase 1: backend)
1. `npm install`
2. Database: create a free Supabase project. Settings > Database > Connection string.
   Put the pooled URL (port 6543, add `?pgbouncer=true`) in DATABASE_URL and the direct URL (port 5432) in DIRECT_URL.
3. GitHub OAuth App: github.com/settings/developers > New OAuth App.
   Homepage URL = APP_URL. Callback URL = APP_URL/api/auth/github/callback. Copy Client ID and generate a Client Secret.
4. `cp .env.example .env.local` and fill in every value. ADMIN_GITHUB_LOGIN is your GitHub username (only you can sign in).
   Generate SESSION_SECRET and TOKEN_ENC_KEY with `openssl rand -base64 32` (two different values).
5. `npx prisma db push` then `npm run dev`. Open /admin and GitHub login starts automatically.
6. Test sync: POST /api/admin/github (from the signed-in browser console: `fetch('/api/admin/github',{method:'POST'}).then(r=>r.json())`).
Never commit .env.local. On Vercel, add the same variables in Project Settings and set APP_URL to your real domain (and update the OAuth callback).
Not done yet: media upload (Supabase Storage), UI pages, scheduled auto-sync, detail pages, 404 page.
