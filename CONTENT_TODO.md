# Content needed from the owner

This review branch makes no claim it cannot support. Items marked `[ADD ...]` are
missing business facts. The page shows neutral wording until the real answer is
provided. Nothing here is invented.

| Placeholder | What is needed | Where it appears |
| --- | --- | --- |
| `[ADD STARTING RATE]` | Real starting rate for a debut or pre-debut portrait session | `content.js` -> `offer.priceNote` (currently "Starting rates available on request.") |
| `[ADD PACKAGE INCLUSIONS]` | What each package includes: number of looks, outfits, locations, prints or albums | `content.js` -> `offer` or a future packages list |
| `[ADD SESSION LENGTH]` | Typical session length in hours | `content.js` -> `offer.process` or packages |
| `[ADD EDITED IMAGE COUNT]` | Number of edited images delivered | `content.js` -> `offer.process` ("Delivery") |
| `[ADD TURNAROUND TIME]` | Days or weeks until delivery | `content.js` -> `offer.process` ("Delivery") |
| `[ADD DEPOSIT AND CANCELLATION POLICY]` | Deposit amount, payment schedule and rescheduling or cancellation rules | `booking.html` copy and `CONTENT_TODO.md` |
| `[ADD REAL TESTIMONIAL]` | Real client quotes, with consent to publish the client's name | `content.js` -> `testimonials` (the section stays hidden until `[ADD ...]` placeholders are replaced with real quotes) |
| `[ADD FORM ENDPOINT URL]` | URL of a form service (Formspree, Web3Forms, Basin, or a serverless function) that accepts a JSON POST | `BOOKING_ENDPOINT` at the top of `booking.js` |
| `[CONFIRM RESPONSE TIME]` | Confirm or change "I usually reply within one business day." | `content.js` -> `booking.responseNote` |
| `[ADD REAL BLOCKED DATES]` | Real confirmed dates the calendar should block | `bookings.json` (currently empty after removing the past example booking) |
| `[VERIFY FULL GALLERY LINK]` | Confirm the Pixieset gallery link in `content.js` -> Lovely Joy project -> `link` (it redirects to `jhakedoesphotography.pixieset.com/lovelyjoyxviii/` and hits a Cloudflare check for automated visits) | `content.js` -> Lovely Joy project -> `linkLabel` ("Full gallery") |
| `[ADD PROFESSIONAL HEADSHOT]` | A professional headshot, if one exists. The current `images/profile.png` is a casual event photo; it was kept. | `content.js` -> `about.photo` |
| `[REVIEW ALT TEXT]` | Review the 23 descriptive alt texts in `app.js` -> `IMG`. They were written from what is visible in each published photo. | `app.js` -> `IMG` |
| `[CONFIRM SERVICE AREA]` | Confirm the service area wording: "Davao City and the Davao Region" | `content.js` -> `location`, `offer.text`, and the About and Booking copy |

## Notes

- No testimonials, client names, prices, awards, publications, availability or
  credentials were invented.
- The Events page is now linked from About and the footer as "Journal" so the
  `events.html` URL keeps working.
- The Lovely Joy full gallery link is kept. A Cloudflare challenge blocked
  automated verification of the gallery contents.
- The home wall is an edited list in `content.js` -> `highlights` (20 photos).
  The original files stay in `images/`. The desktop editor's Highlights tab still
  lists every file in `images/highlights/`; it no longer overwrites the curated
  list in `content.js` when you save.
