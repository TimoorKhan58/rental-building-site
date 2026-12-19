# City Center | Rental search in C1 Markaz, B-17

[Explore the live site](https://rental-building-site.vercel.app/)

Visitors can compare rental options and request photos without filling out a contact form. Try filtering the listings on a phone, opening a property and reviewing the prefilled WhatsApp enquiry. You can close the draft without sending it.

## How the site works

- **Page delivery** — The build generates six indexable HTML routes. Listing content remains readable with JavaScript disabled.
- **Mobile interaction** — JavaScript adds navigation controls and filters to the rendered pages.
- **Maintenance** — Shared property data lives in [site-config.json](site-config.json). The [build script](scripts/build-site.mjs) generates pages from that data.

## Local development

```sh
npm ci
npm run build
npm run validate
npm run check:generated
npm run build -- --publish
python -m http.server 8080 --directory dist
```

Edit shared business data in `site-config.json`, markup in `scripts/build-site.mjs`, and visual styles in `styles.css`. Run `npm run build` and commit the regenerated HTML and sitemap with source changes. The Vercel build publishes only the staged `dist/` directory.

Run `npm run build:media` after replacing one of the source photos. Run `npm run build:analytics` after changing the analytics entry point. See [configuration](docs/CONFIG.md).
