# How the project works

## The two sides

The customer side includes the home page and four statically generated collection pages. It shows awards and helps visitors prepare WhatsApp enquiries. Browsing does not touch the customer database.

The staff side lives at `/studio`. The server checks the staff cookie before loading private records. After login, the dashboard reads customers and orders from your database. The customer website never loads those records.

## Folder map

- `app/`: Next.js routes. A `page.tsx` makes a page. A `layout.tsx` wraps pages with common styles and metadata. A `route.ts` handles a server HTTP request.
- `components/`: Reusable pieces of the screen. Separating navigation, catalogue, animation, enquiries and reviews keeps the home page readable.
- `components/studio/`: The private dashboard and its add/edit dialog.
- `lib/`: Shared business data, validation, finance calculations, database access and security logic.
- `public/`: Files served directly to the browser, including your optimised catalogue and videos.
- `scripts/`: One-time database setup, password hashing and the development launcher.
- `tests/`: Important behaviour checks, especially money, follow-up dates and database consistency.
- `docs/`: Deployment/research explanations and validation notes.

## Public page files

`app/page.tsx` lays out the home page in order. Most content renders on the server so search engines can read it without waiting for browser JavaScript. It also creates structured business data using confirmed fields.

`lib/collections.ts` defines four categories. `app/collections/[slug]/page.tsx` generates their routes and SEO metadata. `components/collection-grid.tsx` renders the four home tiles. `components/catalogue.tsx` filters the current category by name or reference code. Each product's link contains its name and reference code in a WhatsApp draft.

`components/enquiry-form.tsx` reads form fields, creates an encoded WhatsApp message and displays a continuation link. Clicking Prepare does not send anything or store customer information. The customer presses Send in WhatsApp themselves.

`components/motion.tsx` ties section fades to scroll progress in both directions. `components/process-story.tsx` pins and animates five production steps on sufficiently large screens; smaller screens and reduced-motion settings show all steps normally. `components/video.tsx` observes whether it is on-screen to control playback. It avoids automatic playback for reduced-motion and data-saving preferences. Cleanup removes listeners and animation contexts when components leave the page.

`data/reviews.json` is the manually maintained review source. `lib/reviews.ts` validates it using Zod during the build. `components/reviews.tsx` keeps the scrolling card design; it displays the profile invitation when the JSON is empty. No Google API request exists.

`components/splash-screen.tsx` shows a 2.2-second trophy introduction once per tab session, with skip and reduced-motion support. The generic map embed has been removed.

`lib/business.ts` is the single place for contact details. `components/brand.tsx`, `navigation.tsx` and `footer.tsx` share the brand and navigation. `app/globals.css` supplies the design tokens and responsive layouts.

`app/robots.ts` and `app/sitemap.ts` generate the search-engine files. Staff pages are deliberately absent from the sitemap and carry noindex metadata and headers. Privacy/terms pages explain the actual implemented data flow.

## Database explained simply

`lib/db.ts` creates a reusable database client, similar to creating and reusing a MongoDB client. It uses a small node-postgres (`pg`) connection pool with the pooled Neon PostgreSQL URL. `lib/schema.ts` defines the tables. Each transaction reserves one connection until commit/rollback, then releases it. Parameters use PostgreSQL $1, $2 placeholders.

The `clients` table stores one customer per normalised phone number. `orders` stores an order and links to its customer using `client_id`. Every order has money values, dates, status, notes and flags for archive/follow-up. `sessions` holds hashed temporary login tokens. `login_limits` holds the shared sign-in attempt counter.

`npm run db:init` runs `CREATE TABLE IF NOT EXISTS` statements. It creates the first schema but leaves existing data intact. Future schema changes should use explicit migrations; do not delete the database to update it.

## Saving an order

1. The order dialog collects the fields.
2. `saveOrder` in `app/studio/actions.ts` runs on the server.
3. It checks the staff session and request origin.
4. Zod validates the fields through `lib/crm.ts`.
5. A database transaction updates the customer and creates/updates the order together.
6. If an error occurs, the transaction rolls back. Partial saves are not committed.
7. Next.js refreshes the dashboard data, and Sonner shows feedback.

The hidden version number prevents an older editor from overwriting a newer save. The server validates that too; the browser is never trusted to enforce it alone.

## Authentication

The password script uses Node's built-in scrypt function with a random salt. The environment stores that hash rather than your plaintext password.

On a valid login, the server generates a random token. The browser receives it in an HTTP-only cookie; the database stores only its digest. Each private read/write checks the digest and expiry. Changing the configured password hash also invalidates older sessions. No default staff password or test customer records ship with the project.

## Money and follow-ups

Money is stored as whole paise to avoid floating-point currency errors. For example, ₹12.50 becomes 1,250. Display formatting converts it back to rupees.

The next tournament date is explicitly entered. Subtracting 30 days gives the follow-up date, including across month/year boundaries. A due item stays in the queue until marked contacted. There is no assumption that every tournament repeats monthly or yearly.

`app/studio/export/route.ts` authenticates the request and exports the database rows to CSV. It escapes formula-like text so customer-entered content is not interpreted as a spreadsheet formula.

## Library choices

- Next.js / React / TypeScript: rendering, routing, server actions and type checking.
- GSAP + ScrollTrigger: coordinated scroll-driven product storytelling.
- Sonner: unobtrusive toast notifications.
- Lucide React: consistent lightweight interface icons.
- Zod: runtime server validation.
- `pg`: PostgreSQL connection pool and parameterised queries for Neon.
- PGlite (development tests only): local PostgreSQL engine for schema/transaction checks without cloud credentials.
- Node crypto: password hashing and random session tokens.
- Prettier: readable, consistent source formatting.

Extra animation libraries are not stacked on top of GSAP: that would add downloads without improving this experience.
PostgreSQL BIGINT is used for money and millisecond session expiry. Money fields are bounded to the CRM input range and explicitly converted to numbers before reaching the dashboard. Existing date strings are retained to avoid timezone changes. Order edits lock the row and check its version before committing. No automatic migration of records from the former database is included.
