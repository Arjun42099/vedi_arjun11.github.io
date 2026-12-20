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

## The website: The Brain Explained
Arjun's project covers six major structures of the brain. For each one: anatomy, location, interactions with other parts, and one disease.

**Pages**
- `index.html`: home. Introduction, the 3D brain (click a part to open its page), "The lobe journey", "Cerebellum and brainstem", "Test yourself".
- **The lobe journey**, always in this order: `frontal-lobe.html` → `temporal-lobe.html` → `parietal-lobe.html` → `occipital-lobe.html`. Each page shows a "Lobe N of 4" stepper under the title and ends with a large "Move on" link to the next lobe; the occipital page ends the journey instead. Arjun asked for this order and these links.
- **Beyond the cerebrum**: `cerebellum.html` and `brainstem.html`. These are deliberately styled apart (dark hero, "Beyond the cerebrum" label, no stepper or "Move on" chain). Arjun asked for them to feel separate.
- Every structure page has the same sections: `#anatomy`, `#location`, `#interactions`, `#disease`, `#diagram`, `#test` (a short quiz for that part).
- `quiz.html` (every question, with a topic filter; `quiz.html?topic=frontal` opens one topic), `label-the-brain.html` (drag-and-drop game), `glossary.html`, `about.html`, `feedback.html` (waits for Arjun's form), `404.html`.

**Parts**: these ids are used in file names, `data-part` attributes, the quiz and the CSS colour tokens (`--frontal`, `--frontal-ink`, …). The colours are the Okabe–Ito palette, chosen so people with colour blindness can tell the parts apart. Parts always carry a name or number as well as a colour.

| id | Name | Colour |
|---|---|---|
| `frontal` | Frontal lobe | `#0072B2` |
| `temporal` | Temporal lobe | `#009E73` |
| `parietal` | Parietal lobe | `#E69F00` |
| `occipital` | Occipital lobe | `#D55E00` |
| `cerebellum` | Cerebellum | `#CC79A7` |
| `brainstem` | Brainstem | `#56B4E9` |

**Editing**
- Pages are plain HTML, edited directly (no templates). The header, footer and accessibility panel are repeated on every page: change them on all pages at once and keep them identical.
- Arjun's research replaces the `<p class="placeholder">` blocks. Save it to `content/<page>.txt` first (for example `content/frontal-lobe.txt`).
- Quiz questions are in `data/quiz.json`. Each one is `{ "topic": "<part id>", "question": "…", "options": ["…", "…"], "answer": <index of the right option, starting at 0>, "explanation": "…" }`. `ui` holds the quiz's buttons and messages.
- Glossary words are in `data/glossary.json`: `{ "term": "…", "definition": "…", "match": ["other spellings", …] }` (`match` is optional). On each page, the first mention of a term inside `[data-glossary-scope]` becomes a pop-up automatically. The six structure pages have this attribute on their main text; add it to other text that should get pop-ups.
- Labelled diagrams (`#diagram`) are clickable drawings: select a label, or a part of the drawing, to highlight it and show Arjun's note (`.ldiagram` markup, `js/diagram.js`; see `frontal-lobe.html`). The drawing is an inline SVG built on the site's brain map, with parts in the `--rg-1` to `--rg-4` colours. The labels are Arjun's (also in `content/<page>.txt`), and his note for each label replaces the placeholder in its `data-note` block. Pages without one yet still show the `.diagram-frame` placeholder.
- Diagrams Arjun finds online go on the site only if their licence allows reuse, credited underneath (Wikimedia Commons and OpenStax are good sources). Otherwise draw an original version in the site's style with his labels, as was done for the frontal lobe (he found that one on Simply Psychology).
- Feedback: when Arjun has made his form, embed it as an `<iframe>` in place of the `.form-frame` placeholder on `feedback.html`.
- `js/brain3d.js` builds the 3D brain in code (no model file). If WebGL is missing or slow, the clickable 2D map underneath stays in place. Add `?software3d` to the address to force 3D when testing. `js/vendor/three.min.js` is a trimmed three.js build: see `js/vendor/README.md`.
- Page transitions: `@view-transition` in `css/style.css`, plus a `pagereveal` script in each page's `<head>` that slides forward or back along the lobe order. Turned off by "Reduce motion".
- Visitors' accessibility settings are saved in the browser (`localStorage` key `tbe-settings`) and applied by the first script in each page's `<head>`.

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
