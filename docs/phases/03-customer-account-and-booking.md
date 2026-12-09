# Phase 03 · Customer account and booking

Begin after review of [Phase 02](02-customer-pages-and-content.md) on a new phase branch. Use the approved Figma account and booking screens and the existing workflow in the Phase 01 audit.

| App | Work and review |
| --- | --- |
| Backend | Verify registration, login, email verification, password reset, booking creation, customer booking history, and admin decisions. Implement approved additions alongside the existing contracts. |
| Admin panel | Verify a website booking reaches the existing admin list and detail views. Exercise approval, rejection, completion, notes, and paid/unpaid recording. Add admin controls for any approved new booking data. |
| Customer website | Connect the approved forms and screens to the live APIs. Verify validation, sign-in and verification requirements, submission feedback, booking history, and existing email-link routes. |

The owner decides any change to duplicate handling, availability, location, or the steps a customer follows to book. The review audit records the tested customer-to-admin flow and checks for each affected contract.

## Audit · checkpoint 2026-12-09 (Claude)

Review covers `1ce973d..` the branch head given to the owner at push time (main work in `6b2af21`).

| App | Behaviour changed | Checks |
| --- | --- | --- |
| Backend | `PATCH /auth/me` (name; email only with the current password, then email re-verification), `POST /auth/change-password` (current password required), `GET /admin/website-inquiries?resolved=` (optional, existing calls unchanged), `content.admin` (admin logo, time zone; validated against tzdata; excluded from public `/website/content`). Website content drops milestones, credentials, reviews, ratings; older saved content still loads. | 28 pytest tests pass, incl. new profile/password and settings-privacy tests. Auth, role and verified-booking checks unchanged. |
| Admin panel | Light-only redesign on `shared/tokens.css`; shadcn collapsible Sidebar; header clock, mailbox, bell; Settings page; simpler Website editor; one status badge. | `next build` passes; lint: 0 errors (1 existing TanStack Table warning). |
| Deploy prep | Optional `COOKIE_DOMAIN` (`.env`) adds `Domain=` to the login cookie set/cleared in `auth.py`, so `admin.<domain>` sees the cookie from `api.<domain>`. Unset/empty = unchanged host-only cookie. Plus `.gitignore` for root `.next/` and `.hallmark/`. | Reviewed `a61ef51..` head; 28 pytest tests pass. Cross-subdomain login not testable locally: check on the live site. |
| Customer website | Light-only redesign; website logo from content; metrics row only when the owner enters figures. | `next build` passes; lint: 1 existing error in `verify-email.tsx` (setState in effect), not from this work. |

Not yet done for phase 03 acceptance: the customer-to-admin flow (register → verify → book → admin approve/reject/complete/paid)
was not clicked through in a browser, and admin screens after login were not viewed by Claude.

Open decisions for the owner: Next.js security upgrade (the build shows the notice); admin settings stored in website content
vs. a settings table; sidebar collapse state not remembered.
