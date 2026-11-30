# shivanluca.com

Source for shivanluca.com. Static Astro site; Cloudflare Pages builds and deploys on every push to `main`.

## Layout
- `src/data/site.json` – all content that changes: album, shows, releases, rates, interviews, science projects, links
- `src/pages/` – one file per page (home, music, album, live, science, epk, rxiv, 404)
- `src/pages/rxiv/*.md` – blog posts (frontmatter: title, date, summary, draft)
- `src/layouts/Base.astro` – header, nav, footer, SEO tags
- `src/styles/global.css` – colors, type, spacing
- `public/_redirects` – old Wix URLs → new pages

## Run locally
```
npm install
npm run dev
```

## Rules
- Changes go live only after Shivan approves
- Content edits happen in `site.json` or markdown, not in layout code
