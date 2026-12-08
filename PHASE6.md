# Phase 6
1. Unzip over your project. 2. `npx prisma db push` (adds the Profile table). 3. `npm run dev`.
## New
- **Admin > Profile:** edit your name, Home headline and intro, About page (Markdown), public email, X and LinkedIn. No code edits.
- **Public profile:** GitHub avatar, @username and links on Home and /about. Only login and avatar are read, never the token.
- **Data charts on Home:** published work by category, and languages across your visible public repos.
- **Tag pages:** every tag on a project links to /tags/<tag>. **Related projects** appear on each project page.
- **RSS feed** at /feed.xml. **Auto-generated share image** per project (title + category) when it has no cover image.
- Safety: profile URLs must start with http(s)://, so `javascript:` links are rejected.
