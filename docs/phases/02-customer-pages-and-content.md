# Phase 02 · Customer pages and editable content

Ready for owner review on `phase/02-customer-pages-and-content`, based on the reviewed [Phase 01](01-workflow-audit.md). The design reference is the customer-facing preview in the owner's **Construction Booking Admin Dashboard** Figma Make file.

## Customer pages

| Figma screen | Website route | Content and interactions to review | Admin editing location |
| --- | --- | --- | --- |
| Home | `/` | Hero, metrics, featured services, company introduction, milestones, team with bios, testimonials, project gallery, booking steps and FAQ. View our work jumps to the gallery. Category filters and project details work in place. | **Website → Home, Team, Projects, Reviews** and **Services** |
| Services | `/services` | Service catalogue, category filters and links to service details. | **Services** and **Website → Services** for the page copy and filter labels |
| Service detail | `/services/[key]` | Title, category, image, description, inclusions and a booking link carrying the existing service ID. The Figma routes use editable service slugs. Existing service records without a slug use their numeric IDs. | **Services** and **Website → Services** for shared detail sections |
| About and Our Team | `/about` and `/about#team` | Company story, values, worker photos and roles, and credentials. Our Team links directly to the team section. | **Website → About, Team** |
| Reviews | `/reviews` | Rating summary, category filters and review cards. Load more appears when a category has more than six reviews. | **Website → Reviews** |
| Contact | `/contact` | Business contact details, location caption and inquiry form. The form sends messages to the admin inbox. | **Website → Brand & contact, Contact page** and **Inquiries** |
| Shared header and footer | All routes above | Brand, contact details, navigation and the mobile booking button. | **Website → Brand & contact** |

The supplied WebP assets back the hero, gallery and worker cards. Geist is the implementation font because the Figma Make preview did not expose the source font. The comparison used the visible Figma typography, spacing, colour palette and desktop and narrow layouts. The homepage review strip scrolls manually.

The Figma service slugs are `home-extensions`, `kitchens-bathrooms`, `roofing`, `home-renovations`, `commercial-construction` and `custom-home-building`, in homepage order.

## Backend and admin panel

- The public pages load content from `GET /website/content`, the catalogue from `GET /website/services`, and individual records from `GET /website/services/{key}`. The catalogue uses the existing service records. Existing booking and service responses retain their legacy fields.
- **Website** lets administrators save the published page text, business information, images, and ordered team, project, review and other content lists. Team members, projects and reviews can be hidden from public views. Every save checks the saved revision to protect against concurrent edits.
- **Services** now accepts an optional public slug, category, detail and homepage order. The homepage shows featured services in that order, with the active catalogue as a fallback. The review database uses the six Figma service records. The migration adds optional presentation fields to existing rows and preserves their values and booking IDs.
- **Inquiries** receives submissions from `POST /website/contact`. Administrators can open the reply in their email app and resolve or reopen a message. Public visitors can submit an inquiry. Reading inquiries and editing content both require an administrator session.
- Alembic revision `d5b2874e4a90` adds the content and inquiry tables and the public service fields. The admin API and website origins can be set with the variables documented in the tracked `.env.example` files.

## Verification

| Check | Result |
| --- | --- |
| Backend regression suite | 26 passed, covering the original workflows and the new permission, visibility, revision, catalogue and inquiry checks. |
| Database migration | Upgrade, downgrade and re-upgrade passed in a disposable SQLite database. The browser preview used a separate local SQLite database. |
| Customer website | Reviewed the public pages against the Figma preview. All six reference service detail routes responded. The browser exercised desktop and narrow layouts, the mobile menu, catalogue and review filters, a service booking URL, and the project gallery filter and detail dialog. |
| Admin publishing | Changed a worker's role in **Website → Team**, saved it, and verified the result at `/about#team`. Restored the reference role after the check. |
| Inquiry flow | Submitted a synthetic inquiry from **Contact**, found its message in **Inquiries**, and marked it resolved. The UI displayed **Reopen inquiry**. |
| Frontend checks | Both apps passed TypeScript checks and ESLint on phase files. The customer production build passed. Full customer ESLint still reports the existing effect in `src/app/verify-email/verify-email.tsx`. The admin build compiled and type-checked before the Next.js 16.4.3 security check stopped it. The local admin preview ran in development mode. |

## Owner review

- Use the review website at `http://127.0.0.1:3000/` and the admin panel at `http://127.0.0.1:3001/website` in the Orca worktree. The preview's API runs at `http://127.0.0.1:8002/` against the temporary database.
- Review the prototype business details, rating and review count, ABN and licence line before publication. Confirm social URLs through **Website**. Review the Figma service slugs against the existing booking catalogue before applying presentation fields to the live records.
- Cloudinary uploads and the deployment database migration remain to be verified with the corresponding environment. Customer account and booking screens are scheduled for [Phase 03](03-customer-account-and-booking.md).
