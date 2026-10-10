# Wadhwa Trophies

A complete Next.js App Router project with a black-and-gold customer website and a separate authenticated staff CRM. This is source code for deployment to your own hosting account; it is not a published website.

## Start here

The implementation is finished, but launch requires your own database, staff credentials and final domain. No production accounts, API keys or passwords are bundled. Reviews are manually maintained in data/reviews.json; no Google API key or billing is needed. Confirm the contact information in `lib/business.ts` before going live; see `docs/BUSINESS-SOURCES.md`.

Requirements: Node.js 22 or newer and npm.

```bash
npm ci
cp .env.example .env.local
npm run admin:password
```

Choose a strong password of at least 14 characters. The password input is hidden. Copy the printed hash into `ADMIN_PASSWORD_HASH` in `.env.local`, and choose your own `ADMIN_USERNAME`. Do not put the plaintext password in the file. On Windows, copy `.env.example` to `.env.local` using Explorer or PowerShell's `Copy-Item`.

For local development, use localhost for SITE_URL and paste your actual Neon connection string for DATABASE_URL. The example below is a placeholder:

```dotenv
SITE_URL=http://localhost:3000
DATABASE_URL=postgresql://USER:PASSWORD@YOUR-POOLED-NEON-HOST/neondb?sslmode=require
```

Then:

```bash
npm run db:init
npm run dev
```

Open `http://localhost:3000`. Bookmark `http://localhost:3000/studio` for staff access. There is deliberately no admin link on the public website.

## Deploy to Vercel

1. Create a private Git repository from this folder. The included `.gitignore` excludes databases, credentials and generated files. Do not commit `.env.local`.
2. Create a project at https://neon.tech. In Connect, select the database and role, enable Connection pooling, and copy the PostgreSQL connection string. Keep its TLS parameters. Use a separate development branch/database for testing.
3. Put the Neon connection string into `DATABASE_URL` in your local `.env.local`. Run `npm run db:init` once against that remote database. It creates tables and indexes without deleting existing rows.
4. Import the repository into Vercel. The framework is **Next.js**, install command `npm ci`, build command `npm run build`. Use Node.js 22 or newer. Do not select static export: the staff CRM needs server execution.
5. In Vercel's environment settings, add `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, and `SITE_URL` with your final HTTPS origin, for example `https://your-own-domain.in`. Use your actual domain, not this example. Keep credentials server-side; never prefix them with `NEXT_PUBLIC_`.
6. Deploy. If using the initial Vercel domain first, set `SITE_URL` to that exact domain and redeploy. When moving to a custom domain, update it again and redeploy. Staff form submissions deliberately require this exact origin.
7. Open `/studio`, log in, create a small test order, edit it, check the totals and follow-up date, export the CSV, and archive the test order. Confirm a reload preserves your records.
8. Add the final website URL to your Google Business Profile and submit `/sitemap.xml` in Google Search Console.

This version supports PostgreSQL, not local SQLite files or Turso. The public storefront builds without database credentials, but CRM login needs a configured and initialised Neon database. If you already have records in the old database, export and back them up before switching: this refactor does not automatically transfer existing Turso/SQLite records. Do not delete the old database until an explicit data migration has been verified.

### Production environment variables

| Variable              | Purpose                                                | Required    |
| --------------------- | ------------------------------------------------------ | ----------- |
| `SITE_URL`            | Canonical website origin and staff action origin check | Yes         |
| `DATABASE_URL`        | Neon pooled PostgreSQL connection string               | Yes for CRM |
| `ADMIN_USERNAME`      | Your chosen staff username                             | Yes for CRM |
| `ADMIN_PASSWORD_HASH` | Salted scrypt hash from the password script            | Yes for CRM |

## Editing reviews yourself

Open `data/reviews.json`. Paste genuine reviews using this structure:

```json
{
  "reviews": [
    {
      "name": "COPY THE REAL REVIEWER NAME HERE",
      "review": "COPY THEIR EXACT REVIEW TEXT HERE",
      "stars": 5,
      "date": "COPY THE ORIGINAL REVIEW DATE",
      "reviewUrl": "https://YOUR-REAL-GOOGLE-REVIEW-LINK"
    }
  ]
}
```

This is a format example, not a customer testimonial. Replace every placeholder before using it. `name`, `review` and `stars` are required; `date` and `reviewUrl` can be omitted. Stars must be a whole number from 1 to 5. Separate multiple entries with commas; do not use trailing commas. Keep each review inside a JSON string. A JSON-aware editor will highlight missing commas or unescaped quotation marks.

Save, run `npm run build`, commit and redeploy. There is no automatic refresh or API charge. Invalid JSON/review fields fail the build, making mistakes visible before publishing. The JSON starts empty because verified review text has not been supplied. Until you add entries, the existing Google-profile invitation is shown. Once populated, the same glowing scrolling cards appear, including pause and reduced-motion behavior. The label clearly says these are manually updated selections, not a live Google feed. No aggregate Google rating is inferred from a selected subset.

## Splash and location

`components/splash-screen.tsx` animates an existing trophy image and the business name over a translucent dark overlay for 2.2 seconds. It plays once per tab session, can be skipped, dismisses on Escape/Tab, and is omitted for reduced-motion users. It never waits for database or media loading. No-JavaScript users see the normal storefront.

The generic map embed was removed because an exact business pin could not be verified. The address and Google-profile link remain. Its grid row is gone, so the footer follows the contact section without a blank map area.

## What is included

- Responsive, black-and-gold storefront with a centred medals-video hero and the business’s Instagram logo and premium hover states.
- All 39 supplied images, optimised to WebP, organised into four dedicated searchable collection pages: Sports, Corporate, Academic and Medals.
- Nine plain-background product images restyled as dark studio visuals, with original files retained. Sample engraving is illustrative; confirm production artwork.
- Both supplied cinematic videos. They play when visible, pause off-screen, include pause controls, and respect reduced motion/data-saving preferences.
- GSAP scroll fades that replay in both directions and a desktop pinned five-step production story. On mobile and reduced-motion settings, the content remains a normal readable section. This is a scrolling production story, not a 3D trophy assembly simulation.
- Product-specific and custom-enquiry WhatsApp drafts. No automatic message sending or online checkout.
- Fixed WhatsApp button after five seconds, a gentle recurring bounce, rotating Hinglish prompts, click-to-call, address/Google-profile link, Instagram and Facebook links.
- FAQs, personalisation flow, professional footer, privacy and website terms pages.
- Page metadata, canonical URL, Open Graph text, sitemap, robots file, semantic HTML and factual local Store JSON-LD.
- Staff login with salted scrypt password verification, opaque session tokens, HTTP-only cookies and server-side authorisation.
- Persistent CRM: customers, orders, order dates, item suggestions, quantities, statuses, payments, costs, gross profit, filters, CSV export and reversible archive.
- A follow-up queue starting **30 days before an explicitly entered next tournament date**, including overdue items, contacted status and reopening.

## CRM behaviour

Customer phone is the unique customer key. Ten-digit numbers are normalised to `+91`. Select an existing customer to prefill their details. Reusing a phone number updates that customer's name/organisation; it does not create a duplicate. Previous order descriptions appear as suggestions in the new-order form.

`Order total`, `Total cost` and `Total paid` are entered in rupees and stored as integer paise. **Gross profit = order total − cost. Outstanding = order total − paid.** Gross profit is distinct from money received and excludes overheads/tax unless you include them in costs. `Total paid` is the cumulative amount received, not an extra payment to add. This is a small-business CRM, not a GST accounting package or payment ledger.

The workspace has all-time totals by default. Select an order month to see that month's totals; search/status filters also affect the summary. Cancelled and archived orders are excluded from financial summaries. Archive is reversible. Cancel an order only after settling any required refund; refund processing is not implemented.

Follow-ups are evaluated whenever the dashboard loads. They are not automatic background WhatsApp notifications. Click WhatsApp to prepare a draft, send it yourself, then mark contacted. Update the next date to schedule the following tournament. A changed date resets the contacted flag. Overdue items remain visible so they cannot silently disappear.

The staff workspace loads up to 10,000 orders/customers; the full CSV export is not limited. For a substantially larger business, replace this small-business view with paginated database queries.

## Staff security and operations

- No customer accounts. One staff identity configured through server environment variables.
- `/studio` and `/studio/export` check the session on the server. Every mutation checks authentication and request origin. Hiding a link alone is not the security mechanism.
- The workspace sends `noindex`, `nofollow`, `noarchive` and no-store directives. It is absent from public navigation and the sitemap. A URL cannot be guaranteed undiscoverable; private data remains protected even when the path is known.
- Sessions expire after eight hours. Only a digest of each token is stored. Rotating `ADMIN_PASSWORD_HASH` invalidates all existing sessions.
- Login is limited to ten attempts per 15 minutes using a database-backed global bucket. This intentionally simple single-staff limit can also temporarily block the owner after repeated hostile attempts. Reset the `staff-login` row in `login_limits` from your database console if needed.
- Password reset is operational: generate a new hash, update the server environment and redeploy. No public password reset endpoint exists.
- Order writes are transactional. A version check rejects stale edits instead of silently overwriting someone else's changes.
- SQL inputs are parameterised and validated with Zod. CSV output escapes formula-like values.
- Use HTTPS in production. Production cookies are secure-only. Database tokens and customer exports should be treated as confidential.
- Enable database backups with your provider. CSV is a convenient business export, not a full replacement for database backups. Keep only customer details needed for your business and fulfil correction/deletion requests through your controlled database workflow.

## Development commands

```bash
npm run dev          # Development server
npm run typecheck    # TypeScript checks
npm test            # Finance, validation, reminders, password and database checks
npm run format      # Consistent readable formatting
npm run build       # Production build
npm start           # Production server (use HTTPS through your host)
```

`dev.mjs` maps the preview environment's host/port arguments to Next.js; it also runs normally on your machine. No Sites-hosting dependency is required.

## Files to edit first

| File                           | Change here                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| `data/reviews.json`            | Manually copied customer names, review text and stars                                       |
| `lib/schema.ts`                | PostgreSQL table definitions                                                                |
| `components/splash-screen.tsx` | Brief trophy introduction                                                                   |
| `lib/business.ts`              | Business name, phone, WhatsApp, address and socials                                         |
| `lib/collections.ts`           | Category copy, cover images and optional cover videos                                       |
| `components/process-story.tsx` | Five-step pinned scroll story                                                               |
| `components/video.tsx`         | Accessible media playback                                                                   |
| `lib/catalogue.ts`             | Product titles, categories and image mapping                                                |
| `components/brand.tsx`         | Official profile-logo image; replace the 150px source with a larger original when available |
| `app/globals.css`              | Colours, typography, layout, public-page responsive rules                                   |
| `components/motion.tsx`        | Repeatable fades and delayed WhatsApp prompts                                               |
| `app/page.tsx`                 | Main website copy, FAQs and local business schema                                           |
| `components/studio/`           | Staff order form and dashboard                                                              |
| `app/studio/actions.ts`        | Validated staff writes                                                                      |
| `lib/db.ts`                    | Database connection and schema                                                              |

See `docs/ARCHITECTURE.md` for the beginner-friendly code map, `docs/BUSINESS-SOURCES.md` for research and verification gaps, and `docs/QA.md` for checks performed.
