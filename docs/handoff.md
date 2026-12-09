# Handoff

Shared notes so Claude and Codex can pick up each other's work. Whoever stops working updates this file.
Keep it short and current. Replace old notes; Git history keeps the old ones.

## Now

- **Updated:** 2026-12-09 by Claude
- **Branch / worktree:** `phase/02-customer-pages-and-content` in `C:\Users\Admin\booking_project`. This is now the only
  checkout; the Orca worktree `stickleback` was unregistered from Git (its folder may still exist on disk; it holds
  no unsaved work).
- **Done:** Phase 02 commit `f79b135` (Codex). Database migrated to `d5b2874e4a90`. Shared agent setup (uncommitted):
  `AGENTS.md` as the single instruction file, `CLAUDE.md` imports, `CODEX.md` renamed to `WORKFLOW.md`,
  `.claude/skills/push` pointer, `.claude/commands/start.md`. Admin login: admin@admin.com (password set by owner).
- **Branch now:** `phase/03-customer-account-and-booking` (from phase 02).
- **Phase 03 (Claude, uncommitted):** Log in / Create account are a dialog (`website/src/components/site/auth-modal.tsx`)
  built from the owner's screenshots of the Figma screens. Opens on any page with `?auth=login` or `?auth=signup`
  (header "Log in", and `/bookings` when signed out). `/bookings` = booking form + "My bookings" for verified users,
  verify-email prompt otherwise. `/forgot-password` page exists but the Figma login has no link to it.
  The "I'm not a robot" box is design-only until `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (+ backend `TURNSTILE_SECRET_KEY`) is set;
  with the key it renders real Cloudflare Turnstile.
- **Half-done:** All of the above is uncommitted. Not clicked through in a browser yet.
- **Next step:** Owner sends the `/book` (booking form) screenshot so it can be matched; then test
  register → verify → book → admin approve end to end.
- **Open questions:** Next.js reports a known security vulnerability in the installed version; owner to decide on upgrade.
