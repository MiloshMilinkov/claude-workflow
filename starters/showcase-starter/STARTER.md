# Showcase starter

Skeleton for a new local-business showcase site. Not a project itself: copy it, fill it in, then delete this file.

## Use

1. Copy the folder (with dotfiles) to `D:\Projects\<NewName>`. Don't copy `node_modules`.
2. Replace every `{{PLACEHOLDER}}`; `grep -rn "{{" .` must come back empty before the first commit.
   Common ones: NAME, SLUG (repo + Worker name), PORT, BUSINESS, CITY, TAGLINE, DESCRIPTION, ADDRESS, PHONE, FONTS.
3. Pick the next free dev port. Used so far: 8790 coffee, 8791 salon, 8792 bakery.
4. Replace the placeholder tokens, fonts and favicon in `styles.css` with a palette and type chosen for this brief. Don't reuse a sibling's look.
5. `npm install`. If install scripts for esbuild/workerd are blocked, add them to `allowScripts` in `package.json` (exact versions from the warning) and run `npm rebuild esbuild workerd`.
6. Add the business-specific sections between the hero and `#visit`, and fill the CLAUDE.md layout and design notes.
7. Delete `STARTER.md`. Then `git init -b main`, commit, create the public view-only repo with the `hardening-new-repos` skill, and `npm run deploy`.

## What's already here

- `LICENSE`, `SECURITY.md`, `README.md`, `CLAUDE.md` with the proprietary view-only wording
- `package.json` (wrangler only, UNLICENSED, private), `wrangler.jsonc`, `.claude/launch.json`, `.gitignore`, `.gitattributes`
- `site/index.html`: demo bar, header with mobile menu, hero, visit section with the hours table, footer credit
- `site/main.js`: open-now badge and today's hours row (Europe/Belgrade), mobile nav, footer year
- `site/styles.css`: base, buttons, demo bar, header and mobile nav, hours, footer, 404, responsive
