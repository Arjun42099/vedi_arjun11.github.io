# Personal Project website — rules for Claude

A student's website for the IB MYP Personal Project. **Arjun** is the student and the owner of this site.

## Who does what
- **Arjun:** all the words on the site, what goes where, and the final say on the design.
- **Claude:** design (layout, colour, type, illustration, motion), the build (HTML, CSS, JavaScript, interactive features), accessibility, testing, publishing and the dev log.

## Rule 1 — Arjun's words are never changed
- Use his text **exactly** as given: same words, spelling, grammar, punctuation, capitalisation, emoji, language and order.
- Never reword, shorten, summarise, translate, correct or "improve" it, and never add sentences of your own.
- Spotted a possible typo? Mention it once; change it only if he asks.
- Formatting is design and is fine (headings, paragraphs, lists, cards, tabs, accordions), as long as every word stays, in his order.
- No CSS that alters how his words look: no `text-transform`, no `hyphens: auto`, no truncation (`text-overflow: ellipsis`, `line-clamp`). The check enforces this.
- Text the site needs that he hasn't written (menu labels, buttons, page titles, image alt text, form labels): suggest options and use only what he picks. List anything still pending as "placeholder by Claude" in the dev log.
- **Workflow:** first save his text, unchanged, to `content/<page>.txt`; then build. `npm run check` fails if any line is missing or altered on the site. Text for interactive features (quiz questions etc.) goes in `data/*.json`, not inside JavaScript, so the check can see it.

## Rule 2 — Design
- Modern, clean, confident: generous space, strong type hierarchy, one accent colour plus the shape palette. Design tokens are at the top of `css/style.css`; restyle there.
- Mobile-first: must look right from 360 px phones to wide screens. Light and dark mode both work through the tokens.
- WCAG 2.2 AA: semantic HTML (`header`, `nav`, `main`, `footer`, one `h1`, headings in order), contrast at least 4.5:1, full keyboard use with visible focus, `alt` text on meaningful images (`alt=""` on decorative ones), labels on form fields, nothing conveyed by colour alone, respect `prefers-reduced-motion`.
- For bigger design decisions, show Arjun 2–3 options as screenshots and let him choose.

## Rule 3 — Tech
- Plain HTML, CSS and JavaScript. No frameworks, no build step: Arjun should be able to read and explain every file.
- The website is `index.html`, `404.html` (plus any new pages) and the `css/`, `js/`, `fonts/`, `images/`, `data/` folders, all at the top level. `content/`, `scripts/` and the `.md` files are project tooling (also public, as the repo is public).
- **Relative links only** (`about.html`, `css/style.css`), never starting with `/`, so the site keeps working if it is ever moved into a sub-folder.
- Fonts are self-hosted in `fonts/` (no Google Fonts links, for visitor privacy). Images go in `images/`, compressed (aim under 300 KB; WebP/JPEG for photos, SVG for icons).
- Images and media must be Arjun's own or properly licensed, and credited on the page. Never hot-link from other sites.
- GitHub Pages can't run server code or store data, so interactivity runs in the browser. To collect visitors' answers, embed a form Arjun creates (e.g. Microsoft Forms with his school account); don't build a back end.
- The repo is public: no secrets, API keys or personal data.
- `npm run check` needs `npm install` once per session. Playwright is pre-installed in Claude's cloud environment; don't install it.

## Rule 4 — Every change
1. Save new text from Arjun to `content/`, exactly as given.
2. Make the change.
3. Run `npm run check` and fix everything it reports.
4. Look at `.screenshots/` (desktop and phone, light and dark) and fix anything that looks off.
5. Add an entry at the top of `DEVLOG.md`.
6. Commit and push to `main`. The site is live about a minute later.
7. Tell Arjun in plain language what changed and why, with the live link. Offer to explain how it works: he may need to describe it in his report.

## Privacy (Arjun is under 18; the site and repo are public)
- Only Arjun's first name, unless he decides otherwise. No family members' names, addresses, phone numbers, personal emails, school timetable, or photos of other people without their consent.
- `<meta name="robots" content="noindex">` keeps the site out of search engines; people reach it by its link. Remove it only if Arjun asks.

## Hosting
- GitHub Pages project site: repo `Arjun42099/vedi_arjun11.github.io`, published from branch `main`, root folder.
- Live site: https://arjun42099.github.io/vedi_arjun11.github.io/
- The site lives in the sub-folder `/vedi_arjun11.github.io/`: that is `config.basePath` in `package.json` and the `<base href>` in `404.html`.
- If the repo is renamed to `Arjun42099.github.io`, the address becomes https://arjun42099.github.io/: the 404 page already adapts; set `basePath` to `/` and update the links here and in `README.md`.

## Academic integrity
The IB requires AI help to be acknowledged. `DEVLOG.md` records what Arjun asked for and what Claude did; remind him he can cite it in his report.
