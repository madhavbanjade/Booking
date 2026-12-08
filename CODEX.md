# BuildCo website delivery

## Working agreement

- Start each phase on its own `phase/...` branch. Base later branches on the last reviewed phase. Keep implementation and commits off `main`.
- Use the owner's Figma design for the customer website. Record the source screen, responsive layouts, interactions, and content for each page. Ask the owner when a design decision or business rule is missing.
- Preserve the existing API contracts, role checks, verified-email booking requirement, booking review, payment-status tracking, and notification behavior. Bring any proposed workflow change to the owner for review.
- Build approved website features across all three apps. Reuse existing API and admin capabilities where they fit. For new editable content, add the data model and API, admin editing controls, and website rendering together. This includes the approved worker and work content.
- Put configuration examples in [backend/.env.example](backend/.env.example), [admin/.env.example](admin/.env.example), and [website/.env.example](website/.env.example). Keep the owner's `.env` files outside the work.
- Close each phase with a local review commit and an audit covering behavior, checks, and open decisions for all three apps. Give the owner the branch and commit and pause for review before starting the next phase.
- Treat the owner's exact `/push` chat message as authorization to publish the reviewed phase commit to its phase branch on GitHub. In Orca, send the command with backticks as `` `/push` `` so it reaches the chat. Use the [project push skill](.agents/skills/push/SKILL.md) for that operation.

## Phases

| Phase | Review scope |
| --- | --- |
| [01 · Workflow audit](docs/phases/01-workflow-audit.md) | Record the existing workflow and Figma evidence, verify the three apps, and set up the review and push process. |
| [02 · Customer pages and editable content](docs/phases/02-customer-pages-and-content.md) | Map the Figma pages and build the approved public pages with admin-managed content. |
| [03 · Customer account and booking](docs/phases/03-customer-account-and-booking.md) | Connect the Figma account and booking screens to the existing workflow. |
| [04 · End-to-end review](docs/phases/04-end-to-end-review.md) | Verify the website, content management, and booking flow together. |

The phase documents record the relevant design decisions and acceptance checks. Fill in the audit for each phase before passing it to the owner for review.
