# {{NAME}} (showcase site)

Demo website for a fictional {{BUSINESS}} in {{CITY}}. Used as a sales showcase for local-business websites. Proprietary (see LICENSE), owner {{OWNER_NAME}}. Made from `../_showcase-starter`; sibling showcases: `../CoffeBarShowcase`, `../HairSalonShowcase`, `../LovelyBakery`.

## Stack

- Plain static site in `site/`: `index.html`, `styles.css`, `main.js`. No framework, no build step.
- Fonts from Google Fonts: {{FONTS_ROLES}}.
- Hosting: Cloudflare Workers static assets (`wrangler.jsonc`, assets dir `./site`, `404-page` handling).
- Live: https://{{SLUG}}.{{WORKERS_SUBDOMAIN}}.workers.dev
- Repo: https://github.com/MiloshMilinkov/{{SLUG}} (public, view only)

## Commands

```bash
npm install        # only dependency is wrangler
npm run dev        # wrangler dev on http://127.0.0.1:{{PORT}} (also .claude/launch.json "site")
npm run deploy     # wrangler deploy (wrangler is already logged in on this machine)
```

No tests, lint or typecheck. Verify in the browser at desktop and 375px mobile width (no horizontal scroll).

## Layout

```
site/
  index.html   {{SECTIONS}}
  styles.css   design tokens on :root, then sections in page order, responsive at the end
  main.js      open-now badge + today's hours row (Europe/Belgrade), mobile nav
  404.html, favicon.svg
```

## Rules and gotchas

- Opening hours live only in the hours table in `index.html` (`data-days`, `data-open`/`data-close`; no `data-open` = closed). Update the visible text in the same row too.
- Keep the demo notice bar and footer credit: they link prospective clients to the portfolio (milos-milinkov.{{WORKERS_SUBDOMAIN}}.workers.dev).
- Design: {{DESIGN_NOTES}}. Avoid cream + terracotta, all-caps eyebrows and decorative 01/02/03 numbering.
- `[hidden] { display: none !important }` in the base CSS is needed when a form or panel uses grid/flex.
- After edits the browser pane may serve cached CSS/JS; refetch with `fetch(url, {cache: "reload"})`, then reload.
- A brand-new Worker can answer "error code: 1042" on workers.dev for a minute or two after the first deploy; it clears on its own.
- Copyright header goes only in `index.html`, `styles.css`, `main.js`.
