# Phase 04 · End-to-end review

Begin after review of [Phase 03](03-customer-account-and-booking.md) on a new phase branch.

| App | Work and review |
| --- | --- |
| Backend | Run the regression suite and verify any new migrations against a test database. Record the verification status for email, uploads, and permissions. |
| Admin panel | Check content edits and booking operations through the admin UI. Check the production build and record any remaining build issue. |
| Customer website | Compare all implemented screens with the approved Figma references. Check navigation, responsive layouts, keyboard access, forms, production build, and measured performance. |

The final audit records the verified page list, regression results, end-to-end checks, and any outstanding owner decisions or environment gaps.

## Audit · checkpoint 2026-12-09 (Claude)

Review covers `6575100..` the branch head given to the owner at push time: deployment and phone layout. Not the full phase 04 audit.

| App | Behaviour changed | Checks |
| --- | --- | --- |
| Deployment | API on Render; website and admin on Vercel (`*.vercel.app`, no custom domain). Each Next app rewrites `/api/*` to `API_URL`; the browser uses `NEXT_PUBLIC_API_URL=/api`, so the login cookie is first-party. Website server code now calls `API_URL` directly, as the admin already did. `.vercelignore` keeps `backend/` and `.env` files out of CLI uploads. | Both production builds pass. Live: `/api/health`, `/api/health/db` OK through both apps; wrong-password login returns 401; logged-out `/dashboard` redirects to `/auth`. Every frontend endpoint matches a backend route exactly (no trailing-slash redirect that would bypass the proxy). 28 pytest tests pass. |
| Customer website | Phone menu: orange toggle whose bars fold into an X, full-screen navy panel with numbered links, booking, log in and contact; page scroll locked, Escape closes. Every page banner has a photo (per-page defaults). Phone heroes: photo on top, text on a darker fade; opaque header on scroll; filter chips in one swipeable row; "why us" cards one per row. | Screenshots at 390px (phone emulation) and 1280px: no horizontal overflow; desktop unchanged apart from banner photos. ESLint clean on changed files. |

Not yet checked: a real login, booking and admin approval on the live site (needs the owner's credentials); Figma comparison,
keyboard pass and measured performance from the phase plan. Banner photos are fixed in code, not editable in the admin.

Follow-up `2b6176e` (reviewed): on phones the sticky "Book a service" bar is hidden at the top of every page (the hero
has its own button) and slides up after 32px of scroll, using the header's existing scroll state. Hidden state uses
`visibility`, so it is out of the tab order and the accessibility tree; reduced motion turns the slide off. Desktop
unaffected (bar is phone-only). Checked at 390px locally and live: hidden at top, shown after scroll, hidden again at top.
ESLint clean. Note: a page too short to scroll 32px never shows the bar; the menu and hero still offer booking.

Follow-up `8db1ee7` (reviewed): customer and admin emails redesigned (brand header with logo, orange table button,
eyebrow labels). The "copy this link" fallback that printed the full URL and token is removed; the token is only in the
button's `href`, and the plain-text part carries the link for text-only mail apps. "Completed" status is green (was red).
Checks: 28 pytest tests pass, incl. a new assertion that the verification token is not visible text; names and URLs stay
HTML-escaped (`<b>` and `&` in a name, `&` in a token); the reset token is also absent from visible text; the logo URL
`/brand/logo-mark.png` returns 200 on the live website; rendered at 700px and 375px. Live after Render redeploys `main`;
links and logo need `FRONTEND_URL` set on Render (otherwise links point to localhost and an orange "B" replaces the logo).
