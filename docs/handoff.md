# Handoff

Shared notes so Claude and Codex can pick up each other's work. Whoever stops working updates this file.
Keep it short and current. Replace old notes; Git history keeps the old ones.

## Now

- **Updated:** 2026-12-09 by Claude
- **Branch / worktree:** `phase/03-customer-account-and-booking` in `C:\Users\Admin\booking_project` (only checkout).
  Not pushed yet: the owner chose "commit, review, then `/push`".
- **Done (phase 03, committed):**
  - Customer auth dialog, booking flow, brand logo (`1ce973d`).
  - Redesign "Site signage" on one token file, `shared/tokens.css`, imported by both apps (each `next.config.ts` sets
    `turbopack.root` to the repo root for this). Fonts: Archivo / Public Sans / JetBrains Mono (`src/lib/fonts.ts`).
    **Light mode only** (owner removed dark mode); admin `dark:` variant can never match.
  - Website: shadcn-style `Button`/`Input`; home metrics ship empty (owner-entered only).
  - Website content trimmed to what the site shows: milestones, credentials, reviews, ratings removed
    (`backend/app/website.py` drops those keys from older saved content). New `identity.logo_url` (website logo).
  - Admin: shadcn `Sidebar` (collapsible, Ctrl/Cmd+B), header clock / mailbox / bell, branded loader,
    simpler Website editor (foldable sections, plain labels, sticky publish bar), new `/settings` page.
  - Backend: `PATCH /auth/me` (name, email; email change needs current password and re-verification),
    `POST /auth/change-password`, `?resolved=` filter on admin inquiries, `content.admin` (admin logo, time zone),
    hidden from the public `/website/content`. 28 tests pass.
- **Deploy prep (committed `57922f2`, reviewed):** new optional `COOKIE_DOMAIN` setting (`config.py`, `auth.py`, `.env.example`) so
  admin.<domain> sees the login cookie set by api.<domain>. Plan: Neon DB, Render (API), Vercel (website + admin), one custom domain.
- **Deployed 2026-12-09 (branch `deploy/vercel-api-proxy`, not pushed):** API on Render `https://booking-sthp.onrender.com`;
  website `https://buildco-website-two.vercel.app`, admin `https://buildco-admin.vercel.app` (Vercel projects
  `buildco-website` / `buildco-admin`, root dirs `website` / `admin`, deployed with the CLI from the repo root, no Git link).
  Each Next app rewrites `/api/*` to `API_URL`; browser uses `NEXT_PUBLIC_API_URL=/api` so the login cookie is first-party.
  Render must have `COOKIE_DOMAIN` empty. Redeploy: `vercel deploy --prod` from the repo root with that project linked.
- **Half-done:** Admin screens after login were not seen in a browser by Claude (no credentials); owner checks visually.
- **Reviewed:** branch head = the commit that records this line (docs only on top of `57922f2`). Owner sends `/push`.
- **Next step after push:** merge to `main`, then deploy (Neon → Render API → Vercel website + admin, custom domain,
  `COOKIE_DOMAIN=.<domain>`, `COOKIE_SECURE=true`).
- **Open questions:** Admin settings live inside the website content JSON (no migration); a small settings table would
  avoid edit conflicts with the Website editor. Sidebar collapse state is not remembered across reloads.
  Next.js security notice: owner decides on upgrade. `.hallmark/` (design-tool notes) is intentionally untracked.
