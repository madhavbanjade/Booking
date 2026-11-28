# Booking Project — Claude memory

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
  Required: `DATABASE_URL`, `SECRET_KEY`. Optional: SMTP (Gmail), `ADMIN_NOTIFY_EMAIL`,
  `TURNSTILE_SECRET_KEY` (empty = captcha skipped), Cloudinary keys.
- DB: `app/database.py` (`get_db` dependency), models in `app/models.py`, schemas in `app/schemas.py`.
- Auth: JWT in an **httpOnly cookie** `access_token` (`app/security.py`, `app/deps.py`).
  Deps: `get_current_user`, `get_verified_user` (email must be verified), `require_admin`.
- Emails: `app/emailer.py`, sent via FastAPI `BackgroundTasks` (copy values out of the ORM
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
- `backend/.venv/` is **committed** to the root repo (~4.7k files). `.venv/` is now in `backend/.gitignore`, but the files stay
  tracked until `git rm -r --cached backend/.venv` is run.
- `backend/.env` holds real secrets — never commit or print it.
- `backend/requirements.txt` is UTF-16 encoded (from `pip freeze` in PowerShell).
- Commit messages so far are informal ("chnaged"); `website/` is currently untracked.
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
