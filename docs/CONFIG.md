# Site configuration

`site-config.json` supplies the public origin, address, phones, rental categories and indicative monthly rents. The first phone entry is the WhatsApp destination. Any additional phone in the contact section is labelled as a call option.

Set `origin` to the verified public HTTPS host and regenerate the site. All canonical URLs, the sitemap, robots, social metadata and structured data use this value. The current value is the working Vercel production host. If a custom domain is confirmed, configure and verify it in Vercel before changing `origin`.

The cards describe rental types and use indicative rents. Publish unit-level availability after leasing confirms the unit, rent and last-checked date. The Maps button opens the City Center C1 Markaz place listing. Its coordinates identify the listing, not a verified entrance. Keep leasing contacts separate from the Maps listing phone.

## Media

The site uses labelled AI-generated architectural and interior illustrations. Confirm the rights and property details of replacement photos. Replace the full-width WebP masters listed in `scripts/build-media.mjs`, or update those paths, then run `npm run build:media` for the smaller sizes and social card. Update alt text and captions in `scripts/build-site.mjs` or `site-config.json` when genuine property photos are available.

## Enquiry measurement

The Vercel Web Analytics entry point sends a WhatsApp enquiry click event on the canonical host with its placement and rental-type ID. It sends no enquiry message, phone input or user-entered fields. Verify the event in the Vercel project after a production release. A click measures a handoff to WhatsApp. Leasing can confirm incoming messages and booked viewings.
