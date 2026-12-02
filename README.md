# City Center · C1 Markaz, B-17

Static rental site with six indexable routes. The HTML renders with JavaScript disabled. JavaScript adds mobile menu controls and rental filters. Enquiry links open drafts in WhatsApp.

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
