# Validation — 10 October 2026 refactor

## Current checks

- Eight automated tests passed: money/phone validation, invalid inputs, tournament follow-up dates, financial totals, password hashing, CSV safety, PostgreSQL storage behavior and local review validation.
- The database test runs a local PostgreSQL engine through PGlite. It checks the production schema and database adapter, idempotent initialization, parameter binding, large paise values, foreign keys, overpayment rejection, rollback, batch atomicity, stale versions, successful commit, session timestamps and connection release.
- No cloud account, customer records or credentials were used.
- Production build and TypeScript checks are run before packaging.
- The generic map iframe and its layout row are removed. Contact details remain.
- The splash is time-bounded, skippable, non-blocking, session-scoped and disabled for reduced motion.
- Reviews are empty until genuine content is added; no invented testimonial ships.

## Verification limits

Browser QA was not available for this refactor under the current managed-preview workflow. Previous screenshots describe the earlier version, not the new splash. Test the splash on desktop/mobile after deployment: it should exit after 2.2 seconds, skip on Escape/Tab, not replay in the same tab session, and remain absent with reduced motion.

Neon connectivity, actual staff login, live order writes and CSV export need a smoke test after the owner configures DATABASE_URL and runs db:init. Local PostgreSQL testing is not a verification of a live Neon connection. Back up and explicitly migrate any old CRM records before switching databases.

Manually enter genuine review data, build, and check the scrolling cards, star values, source links, pause behavior and empty state. Business address/phone and AI-rendered sample engravings still need owner confirmation.
