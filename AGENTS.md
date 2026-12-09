# Booking project (BuildCo)

This file is the **single source of truth for every coding agent** (Codex reads `AGENTS.md`; Claude Code reads
`CLAUDE.md`, which only imports this file). Edit project knowledge here, never in an agent-specific file.

## Shared rules for Claude and Codex

- Read [WORKFLOW.md](WORKFLOW.md) and the active phase document in [docs/phases/](docs/phases/) before changing the project.
- Read [docs/handoff.md](docs/handoff.md) at the start of a session. Update it before you finish or when the owner
  switches agents: branch, what is done, what is half-done, the next step, and open questions.
- Put lasting project facts, decisions, and conventions in this file or the phase docs, not in an agent's private
  memory. The other agent cannot see that memory.
- Skills live in [.agents/skills/](.agents/skills/) (Codex). For each skill, `.claude/skills/<name>/SKILL.md` is a
  short pointer with the same frontmatter so Claude finds it too. Add both when you create a skill.
- `admin/AGENTS.md` and `website/AGENTS.md` are rewritten by `next dev`; their `CLAUDE.md` siblings just import them.
- Work in this one checkout (`C:\Users\Admin\booking_project`) for both agents; do not create separate worktrees.
- Run all three apps locally: in Claude Code type `/start`; in Codex run the three commands listed in
  `.claude/commands/start.md`. Backend :8000, website :3000, admin :3001. Use `localhost`, not `127.0.0.1`.
- An exact `/push` message from the project owner invokes the [project push skill](.agents/skills/push/SKILL.md).
  In Orca, send `` `/push` `` as the entire message, including the backticks. Follow the skill's review and
  destination checks before running Git.

## Project map

Appointment booking system for a construction/renovation business ("BuildCo").
Three apps in one repo:

| Folder     | What                         | Stack                                                                 | Port |
|------------|------------------------------|-----------------------------------------------------------------------|------|
| `backend/` | REST API                     | FastAPI 0.162, SQLAlchemy 2.1, Alembic, Postgres (psycopg 3), PyJWT, argon2 (pwdlib) | 8000 |
| `admin/`   | Admin dashboard              | Next.js 16.4.3, React 19.3, Tailwind 4, shadcn/ui, TanStack Query + Table, react-hook-form + zod, sonner | 3001 |
| `website/` | Customer-facing site         | Next.js 16.4.6, React 19.3, Tailwind 4 (early stage — mostly empty)   | 3000 |

> Next.js 16 has breaking changes vs. older versions. Before writing Next code, read the docs in
> `<app>/node_modules/next/dist/docs/` (see `admin/AGENTS.md`). Both apps use `cacheComponents` +
> `partialPrefetching` and the `@tailwindcss/turbopack` CSS loader in `next.config.ts`.

## Backend (`backend/`)

- Entry: `app/main.py` — CORS allows `settings.frontend_url` (website, :3000) and `settings.admin_url` (admin, :3001), credentials on. Health: `/`, `/health`, `/health/db`.
- Config: `app/config.py` (pydantic-settings, reads `backend/.env`; template in `.env.example`).
  Required: `DATABASE_URL`, `SECRET_KEY`. Optional: `BREVO_API_KEY` (email over HTTPS; used in production because
  Render's free plan blocks SMTP ports), SMTP (Gmail, fallback when the key is empty), `ADMIN_NOTIFY_EMAIL`,
  `TURNSTILE_SECRET_KEY` (empty = captcha skipped), Cloudinary keys.
- DB: `app/database.py` (`get_db` dependency), models in `app/models.py`, schemas in `app/schemas.py`.
- Auth: JWT in an **httpOnly cookie** `access_token` (`app/security.py`, `app/deps.py`).
  Deps: `get_current_user`, `get_verified_user` (email must be verified), `require_admin`.
- Emails: `app/emailer.py`, sent via FastAPI `BackgroundTasks` (Brevo API if `BREVO_API_KEY` is set, else SMTP) (copy values out of the ORM
  objects before commit — background tasks must not touch the DB session). With no SMTP creds, emails print locally.
- Other: `app/captcha.py` (Cloudflare Turnstile), `app/routers/uploads.py` (Cloudinary, `POST /admin/uploads`).
- Admin user: `python -m scripts.create_admin`.

### Models
- `Service`: title, description, image_url, is_active, timestamps.
- `User`: name, email (unique), phone, password_hash, role (`customer`|`admin`), is_email_verified.
- `Appointment`: user_id, service_id, preferred_date, preferred_time, message, status
  (`pending|approved|rejected|completed`), admin_note, payment_status (`unpaid|paid`), timestamps.
- Enums stored as strings (`native_enum=False`).

### Routes
- `/auth/*`: register, login, logout, me, verify-email, resend-verification, forgot-password, reset-password.
- `/services` (public list/detail) + admin create/update.
- `/appointments` (POST, verified users; max 5 pending per user), `/appointments/mine`,
  admin list (paginated `AppointmentAdminPage`), stats, status/payment PATCH.

### Tests & migrations
- `cd backend && DISABLE_SQLALCHEMY_CEXT_RUNTIME=1 .venv/Scripts/python -m pytest -p no:cacheprovider` — tests use in-memory SQLite
  and blank the Cloudinary/SMTP env vars (`tests/conftest.py`). The env var is needed because Windows Application Control blocks
  SQLAlchemy's compiled DLLs; `-p no:cacheprovider` because `.pytest_cache` is access-denied.
- Alembic: `alembic upgrade head`; single migration `f413dbdcca86` (initial schema, despite its name "add company to users").

## Admin (`admin/`)
- Routes: `src/app/auth` (login), `src/app/(dashboard)/{dashboard,bookings,bookings/[slug],services}`.
- API client: `src/utils/apiService.ts` → `fetchAPI({ endPoint, method, data, id, slug })`,
  returns `{ success, data, error }`, sends cookies, auto-converts File data to FormData.
  `API_BASE` is hard-coded to `http://localhost:8000`.
- Server-side session: `src/lib/session.ts` → `getMe()` (react `cache`, forwards cookies to `/auth/me`; env `API_URL`).
- Server actions in `src/lib/actions/booking.ts`; hooks in `src/hooks/`.
- UI components: `src/components/ui/` (shadcn). Note duplicate status badges: `ui/staus-badge.tsx` (typo) and `ui/shared/status-badge.tsx`.

## Website (`website/`)
- Early stage: `page.tsx`, `services/page.tsx`, `bookings/page.tsx` are placeholders.
- Done: `verify-email/` and `reset-password/` pages (targets of the email links `{FRONTEND_URL}/verify-email?token=` and
  `/reset-password?token=`; client components under `<Suspense>` because they read `useSearchParams`).
- API client: `src/utils/apiService.ts` → `fetchAPI<T>(endPoint, { method, data })`, returns `{ success, data, error }`,
  base URL `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`). Import alias is `@/src/...` (tsconfig `@/*` → `./*`).
- Images (`.webp`) live in `website/public/images/` → served at `/images/<name>.webp`.

## Repo quirks (be careful)
- `admin/` used to be a nested git repo; on 2026-11-28 it was merged into the root repo (one repo for all three apps).
- `backend/.venv/` is git-ignored (untracked since commit 87115b0). Recreate with `python -m venv .venv` + `pip install -r requirements.txt`.
- `backend/.env` holds real secrets — never commit or print it.
- `backend/requirements.txt` is UTF-16 encoded (from `pip freeze` in PowerShell).
- Commit messages so far are informal ("chnaged").
- Localhost cookies are shared across ports, so logging in on the website replaces the admin session in dev.
- Dev on Windows 11; shell is PowerShell (Git Bash also available).

## Planned work (from `update.txt`)
1. Appointments: a user may book **multiple services on the same day**, but **no duplicate**
   appointments (same user + service + date/time) — enforce with a DB unique constraint + API check.
2. Show **available dates and times** when booking.
3. Add a **location** to appointments.
4. Convert images/assets to **WebP**.
5. **Email messages to customers** (booking/status emails).
6. **Performance optimization** across the stack.
