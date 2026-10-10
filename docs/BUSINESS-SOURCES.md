# Business research and launch checks

Research dates: 7–9 October 2026. Public listing information can be stale; the business owner should confirm the selected contact details before launch.

## Information used

| Field                         | Selected value                                                                | Source / confidence                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Business name                 | Wadhwa Trophies                                                               | User brief and supplied Google share-link redirect                                        |
| Full public title             | Wadhwa Trophies – Premium Corporate & Sports Awards                           | Title in the supplied share-link redirect                                                 |
| Location                      | G-1/376, Ground Floor, Street 7, Dal Mill Road, Uttam Nagar, New Delhi 110059 | Justdial search listing; Facebook supports Dal Mill Road / 110059. Confirm before launch. |
| Primary phone / WhatsApp      | +91 98731 79389                                                               | Recent Instagram post and public Facebook profile                                         |
| Alternate public phone        | +91 99105 20524                                                               | Instagram profile and other recent posts; not used as primary to avoid confusing buyers   |
| Instagram                     | https://www.instagram.com/wadhwatrophies/                                     | Public business profile                                                                   |
| Facebook                      | https://www.facebook.com/1052971111243245                                     | Public Wadhwa Trophies page                                                               |
| Materials                     | Wooden, fibre, acrylic, crystal                                               | Explicit owner brief                                                                      |
| Cup size / tournament service | Up to 3 feet; coverage from first match to final                              | Explicit owner brief                                                                      |
| Site description              | Original concise description based on the owner brief                         | Not claimed to be the verbatim Google description                                         |

## Could not verify or extract

The supplied URL https://share.google/0uGkosgoOwWBorHGY redirected to a Google page that asked this browser to pass a robot-verification check. It did not expose the full listing. The Google rating, review count, actual review texts, profile description, full opening hours, email and exact map coordinates were **not** verified. None of these missing facts have been fabricated.

The header and footer now use the actual black-and-gold profile logo downloaded from https://www.instagram.com/wadhwatrophies/ on 9 October 2026. It is stored as `public/media/wadhwa-logo.jpg`. The publicly available file is 150×150; a higher-resolution original can replace it later. The favicon retains the simple trophy motif.

The Google Places integration was removed on 10 October 2026. Reviews are now manually copied into data/reviews.json. The shared Google link is retained for customer access. For a Place ID, use the official finder linked from https://developers.google.com/maps/documentation/places/web-service/place-id .

## Source links

- Supplied Google profile: https://share.google/0uGkosgoOwWBorHGY
- Instagram profile: https://www.instagram.com/wadhwatrophies/
- Recent phone evidence: https://www.instagram.com/reel/DeCZWP5pB6C/
- Alternate phone evidence: https://www.instagram.com/reel/DdEAgB7pZBp/
- Facebook profile: https://www.facebook.com/1052971111243245
- Address listing seen in search: https://m.justdial.com/jdmart/Vijayawada/Trophy-Distributors/jdm-1111468-ent-2-332296/page-33
- Google review attribution policies: https://developers.google.com/maps/documentation/places/web-service/policies
- Google attribution assets: https://developers.google.com/static/maps/documentation/images/Google_Maps_Attribution_Assets.zip

## Asset handling

All 39 image files and both MP4s from the supplied ZIP are included. Images are downscaled to at most 1,400 pixels and converted to WebP; source filenames are mapped in `lib/asset-sources.json`. The two supplied videos are reused unchanged. The empty Premium Category folder contains no assets.

Catalogue titles and WT reference codes are website-friendly labels, not verified manufacturer SKUs. Confirm individual sizes/materials and availability when quoting. The site acknowledges that some imagery is conceptual. Third-party logos visible in sample awards are not presented as a customer/client endorsement list.

## What competitor research informed

Public sites from Kapital Awards, Meru Trophy and Delhi Trophy show that buyers commonly need personalisation details, event quantities, timelines, and clear ordering instructions. The website includes these details in the enquiry flow and FAQs, without copying competitor branding, prices, testimonials or fulfilment promises.

Sources:

- https://www.kapitalawards.com/trophy-manufacturer-in-delhi
- https://www.merutrophy.in/pages/trophies-in-delhi
- https://www.delhitrophy.com/

Useful next additions after real business details are ready: a genuine shop photograph, higher-resolution original logo, verified opening hours, a printable catalogue with confirmed specifications, and written shipping/refund terms reflecting your actual process.

## Search visibility

Technical SEO is implemented, but no website can guarantee first position for “trophies”. Broad national queries are much more competitive than local intent such as “trophies in Uttam Nagar” or “custom trophies New Delhi”. Google explains local results through relevance, distance and prominence: https://support.google.com/business/answer/7091 .

After deployment, use consistent business name/address/phone everywhere, connect the final domain to the Google profile, submit the sitemap, add genuine product/shop photos and ask actual customers for honest reviews. Do not create fake testimonials or bulk location pages with duplicated content.

## Revised media and map

Medals and Corporate use the two supplied videos. Sports and Academic use the best matching supplied still images; no video generator was available. Set `video` for those categories in `lib/collections.ts` when new videos are ready. The generic address map embed was removed on 10 October 2026 because no exact business pin was verified. The address and profile link remain.

Nine plain-background/screenshot images (00–05, 36–38) now have AI studio treatments. Originals remain alongside them in `public/media`. New files use `-studio.webp`; `docs/studio-manifest.json` and `docs/studio-prompts.json` record provenance. These are visual presentations, not authoritative specifications. Fine engraving/logo lettering may differ, especially on 00, 37 and 38; confirm actual artwork and product details before production.
