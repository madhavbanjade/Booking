# Phase 01 · Workflow audit

Ready for owner review on `phase/01-workflow-audit`. The phase starts from `87115b0` and delivers the workflow baseline, phase documents, environment examples, and the approval trigger for GitHub pushes.

## Backend

| Workflow | Current contract |
| --- | --- |
| Accounts | `/auth/register` creates a customer and queues a verification email. `/auth/login` sets the HTTP-only `access_token` cookie. `/auth/me` returns the signed-in account. Logout clears the cookie. Verification, resend, forgot-password, and reset-password use the existing `/auth/*` endpoints. |
| Services | `GET /services` and `GET /services/{service_id}` expose active services. Admins list all services, create and edit services, and control visibility. The admin image-upload endpoint uses Cloudinary when configured. |
| Booking intake | `POST /appointments` requires a signed-in, email-verified account and an active service. It accepts `service_id`, `preferred_date`, `preferred_time`, and an optional `message`. Requests start pending and unpaid. The API rejects past dates and caps each account at five pending requests. `GET /appointments/mine` returns the signed-in account's requests. |
| Booking review | Admin APIs provide a paginated list, filters, customer search, details, and counts. Status and paid/unpaid updates use separate endpoints. Status options are pending, approved, rejected, and completed. Admin notes can accompany a decision. |
| Emails | Booking creation queues a receipt for the customer and an alert for the configured admin recipient. An appointment status change to approved or rejected queues an email to the customer. Account emails point at the customer site's verification and password-reset routes. |

The database has users, services, and appointments. Public worker profiles, a work or project collection, and general website content still need approved data models and editor controls. The existing to-do list mentions duplicate prevention, available slots, and location. Each item changes the current booking contract and needs owner review before implementation.

Sources include the [API routers](../../backend/app/routers), [models](../../backend/app/models.py), [email templates](../../backend/app/emailer.py), and [existing to-do list](../../update.txt).

## Admin panel

- `/auth` signs in through the existing account API. The dashboard routes require the admin role.
- `/dashboard` shows booking counts and recent and pending requests. `/bookings` shows the searchable, filterable list and opens booking details for review. Admins record status changes, notes, and paid/unpaid status here.
- `/services` manages service content, visibility, and image uploads. Website content editors will extend the panel alongside those current screens.
- Existing setup gaps include the admin browser API URL pointing at localhost and the login page linking to a forgot-password route that the admin app does not implement.

## Customer website and Figma

- The current home, services, and bookings routes are placeholders. The verification and password-reset landing pages already call their backend endpoints. The website contains 20 WebP images.
- The supplied Figma Make preview opens the BuildCo customer site. Its visible navigation includes Home, Services, About, and Our Team. The preview shows service cards and a team section with photo cards.
- The preview's booking button opens a customer login dialog with an account-creation entry. The real app will use the existing account, verified-email, and booking rules.
- Before page implementation, record the full page and section list, approved responsive views, asset references, and exact editable fields. Confirm the scope of work or project content with the owner as part of that inventory.

## Verification

| Area | Result |
| --- | --- |
| API suite | 21 tests passed using in-memory SQLite and mocked email delivery. |
| API preview | `/health` and `/services` returned HTTP 200. |
| Admin preview | TypeScript passed. Sign-in and dashboard routes responded. The baseline preview redirected a signed-out browser from the dashboard to `/auth`. |
| Website preview | TypeScript passed. Home, services, bookings, verification, and password-reset routes returned HTTP 200. |
| Production builds | In the baseline, the website build passed. The admin build compiled and passed TypeScript before Next.js stopped the build at its security check for version `16.4.3`. |
| Configuration and push | Each app has a tracked `.env.example`. The project push skill passed validation and the GitHub origin responded to a read check. After review, the owner approves a push in Orca by sending only `` `/push` ``, including the backticks. |

The preview checks cover page loading and the API suite covers booking and admin behavior. Full browser verification of booking and content edits, SMTP delivery, and Cloudinary uploads belongs to the implementation phases.
