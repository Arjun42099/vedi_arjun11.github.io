# The Brain Explained

An interactive guide to six major structures of the brain: the four lobes of the cerebrum, the cerebellum and the brainstem. An IB MYP Personal Project website: plain HTML, CSS and JavaScript, hosted free on GitHub Pages.

**Live site:** https://arjun42099.github.io/vedi_arjun11.github.io/

## What's on the site
- **Home:** an introduction and a 3D brain you can turn and click to open each part.
- **The lobe journey:** frontal → temporal → parietal → occipital lobe, one page each, linked by "Move on" buttons.
- **Beyond the cerebrum:** the cerebellum and the brainstem, on their own pages.
- **Labelled diagrams:** select a label to highlight that part of the brain.
- **Test yourself:** a quiz and a label-the-brain game.
- **Glossary:** medical words, which also pop up where they appear on the pages.
- **Accessibility settings:** text size, light or dark colours, easier reading, reduced motion and read aloud.
- **About** and **Feedback** pages.

## How it works
- The website is the `.html` pages at the top level and the `css/`, `js/`, `fonts/`, `images/` and `data/` folders. Every change pushed to `main` is live within about a minute.
- **`content/`** holds Arjun's text, saved exactly as he wrote it. **`data/`** holds the quiz questions and glossary words.
- **`DEVLOG.md`** is a dated record of every change: what was asked for and what was done.
- **`npm run check`** runs automatic checks: accessibility (WCAG 2.2 AA), broken links, missing files, phone layout, and that the site's text matches `content/` word for word.

## Credits
- Design and build with Claude, an AI assistant by Anthropic: see `DEVLOG.md`.
- 3D graphics: [three.js](https://threejs.org), MIT License (`js/vendor/`).
- Font: Plus Jakarta Sans, SIL Open Font License (`fonts/`).
- Part colours: the Okabe–Ito colour-blind-safe palette.
