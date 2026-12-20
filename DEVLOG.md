# Development log

A dated record of every change: who asked, what changed, and who did the work.
Useful for the process journal, and for acknowledging AI help in the report.

<!-- New entries go at the top, in this format:
## YYYY-MM-DD — short title
- **Asked for:** "the request, in the words used"
- **Changed:** pages/files and what changed
- **Arjun's decisions:** text supplied (content/...), design choices made
- **Done by:** Claude (AI) / Arjun
- **Placeholder text by Claude still on the site:** list, or "none"
-->

## 2026-12-20 — Clickable labelled diagram of the frontal lobe
- **Asked for (Arjun):** "Here is the labelled diagram for the frontal lobe. I got this from the website: https://www.simplypsychology.org/anatomy-of-the-brain.html" (with the image "Frontal lobe substructures").
- **Changed:**
  - The Simply Psychology image itself is not on the site. It is their own artwork, and a licence allowing reuse on another public website could not be confirmed (Claude could not open their site from its cloud computer).
  - Instead, Claude drew an original diagram in the website's style, with the same four labels in the same order: premotor cortex, motor cortex, prefrontal cortex, Broca's Area. Selecting a label, or that part of the drawing, highlights it and shows a note. On phones, the parts are numbered and the labels sit under the drawing.
  - New files: `js/diagram.js` (the clicking); styles in `css/style.css`; the labels saved in `content/frontal-lobe.txt`.
  - Glossary pop-ups no longer link words inside drawings, and "Cerebral cortex" now matches only "cerebral cortex" (not "cortex" on its own, which split names like "premotor cortex").
- **Arjun's decisions:** the four labels, from the diagram he chose.
- **Done by:** Claude (AI)
- **Waiting for Arjun:** a short note for each label; whether he prefers this drawing or wants to ask Simply Psychology for permission to use theirs.
- **Placeholder text by Claude still on the site:** the four diagram notes; "Select a label to highlight that part of the frontal lobe."; the caption "The frontal lobe, seen from the left. Diagram drawn for this website."; the drawing's description for screen readers.

## 2026-12-20 — "ridges" changed to "grooves"
- **Asked for (Arjun):** "change it", in reply to Claude's note that sulci are usually called grooves, not ridges.
- **Changed:** in the cerebrum introduction, "ridges/pits called sulci" is now "grooves/pits called sulci" (`content/home.txt` and `index.html`). The word "grooves" was Claude's suggestion, accepted by Arjun.
- **Arjun's decisions:** approved the change.
- **Done by:** Claude (AI)
- **Placeholder text by Claude still on the site:** unchanged.

## 2026-12-20 — Arjun's introduction to the cerebrum
- **Asked for (Arjun):** "This is for the introduction to the cerebrum/cerebral cortex:" followed by his text, saved unchanged in `content/home.txt`. He also asked whether he can send text and diagrams one block at a time (yes).
- **Changed:**
  - Home page, "The lobe journey" section: his introduction replaces the placeholder. On wide screens it sits beside the heading, with a thin bar in the four lobe colours. It is split into three paragraphs to make it easier to read on screens; no words were changed.
  - Glossary pop-ups now work in this text ("Cerebral Cortex", "cerebrum", "neurons"; definitions still placeholders). The placeholder glossary word "Cortex" is now "Cerebral cortex", and "Neuron" also matches "neurons".
  - Fix: the pop-up is always on the first mention of a glossary word.
- **Arjun's decisions:** the text (`content/home.txt`). Claude placed it where the cerebrum introduction placeholder was.
- **Done by:** Claude (AI)
- **Noted, not changed:** Claude pointed out that "ridges" usually describes gyri, while sulci are usually called grooves. Arjun decides whether to change it.
- **Placeholder text by Claude still on the site:** as listed on 2026-12-17, except the cerebrum introduction; the glossary word "Cortex" is renamed "Cerebral cortex".

## 2026-12-17 — The Brain Explained: the full website
- **Asked for (Arjun, in his words):**
  > In my project, I have researched about 6 different major structures of the brain, including the 4 lobes of the cerebrum, cerebellum, and the brainstem. The research for each parts includes things like the structures anatomy, location, interaction with other parts, and i have selected 1 major/interesting disease that affects each structure. In the website, I want a home page with an introduction, and if possible, I was thinking if we could have a nice large 3D interactive brain model, where users click on a structure listed above, and get sent to that respective page to read about it. For the other pages, I want a page on the cerebellum, one on brainstem, and I am unsure how to divide up the lobes, because the amount of information on one lobe is not much less than that of cerebellum, so maybe 2 pages with 2 lobes in each. And in each of those pages, would go my research and information that I will send to you once I am fully finished with it, but for now maybe you could add some short placeholder texts/paragraphs. In each page, a labelled diagram of each structure containing labels for the minor structures i have talked about within the major structures, for example broca's area, and in the diagram, broca's area would be labelled, but we can get to that later, especially because I already have some that I have found. Myabe an about page could be good so just add that in for now and I will tell you what to add in there, we can change it later. The website I want it to be educational, informative, accessible, and interactive. I am not sure about what colours would help with that though, but also think of it as a medical website. Other interactive elements will be a quiz, which I will create the questions and answers and you can create the format and add it where appropriate. A feedback form sounds good too, but if you can give suggestions on other interactive elements that would be very nice.

  His answers to Claude's questions: lobe pages "One page per lobe (Recommended)"; site name "The Brain Explained"; extra features "Clickable diagrams", "Label-the-brain game", "Accessibility tools", "Medical term pop-ups".

  > I was thinking for the lobes, smooth ways to transition between the pages would be nice, like maybe at the end of the page for frontal lobe there is a button that says something like move on or move forward and it sends you to the temporal lobe, to make the lobes feel more connected, and separate the cerebellum and brainstem a bit more.
- **Changed:**
  - **Home page** (`index.html`): introduction, then a large 3D brain the visitor can turn, zoom and click; each part opens its page. Labels (which move apart so they never overlap on small screens), a legend, reset, auto-turn and zoom buttons. If a device can't show 3D, a clickable 2D brain map is shown instead.
  - **Six structure pages**, one per part, each with the sections Anatomy, Location, Interactions with other parts, Disease spotlight, Labelled diagram and Test yourself, plus a small brain map showing where the part is.
  - **The lobe journey:** frontal → temporal → parietal → occipital. Each lobe page shows "Lobe N of 4" and ends with a large "Move on" button to the next lobe; the last lobe ends the journey. Pages slide forward or back as you move along the journey (in browsers that support it; off when "Reduce motion" is on).
  - **Cerebellum and brainstem** set apart as "Beyond the cerebrum": their own section on the home page and in the menu, a dark page style, and no journey chain.
  - **Quiz** (`quiz.html`, plus a short quiz on each structure page): pick an answer to see straight away if it's right, then a score at the end. Topic filter. Questions live in `data/quiz.json`.
  - **Label the brain** game (`label-the-brain.html`): drag names onto numbered labels (or tap a name, then a label), then check answers.
  - **Glossary** (`glossary.html`, words in `data/glossary.json`) with search; glossary words on the structure pages open a pop-up definition.
  - **Accessibility settings** on every page: text size, light/dark colours, easier reading (more spacing), reduce motion, and read aloud. Choices are remembered on the device.
  - **About**, **Feedback** and **404** pages; a new menu with "Brain parts" and "Test yourself" sections; new footer with a "for learning only, not medical advice" note.
  - **Look:** a clean medical style: white and soft blue-grey pages, a deep navy "scanner" stage for the 3D brain, a strong blue accent. Each part has its own colour from the Okabe–Ito palette, which people with colour blindness can tell apart; parts are always named or numbered too.
  - **Files:** all `.html` pages, `css/style.css`, `js/main.js`, `js/brain3d.js`, `js/quiz.js`, `js/label-game.js`, `js/vendor/` (three.js), `data/`, `images/favicon.svg`; `content/site.txt`; checks updated (`scripts/check-site.cjs`).
- **Arjun's decisions:** site name "The Brain Explained" (`content/site.txt`); one page per lobe; the four extra features; the lobe order and "Move on" buttons; the cerebellum and brainstem set apart. Arjun wasn't sure about colours, so Claude chose them (he can change them).
- **Done by:** Claude (AI)
- **Waiting for Arjun:** his research text for each page and the home page introduction; his labelled diagrams (the clickable diagrams will be built when they arrive); quiz questions and answers; glossary words and definitions; About page text and sources; a feedback form (for example Microsoft Forms with his school account).
- **Placeholder text by Claude still on the site:**
  - Every paragraph that starts with "Placeholder:", the 12 quiz questions and answers in `data/quiz.json`, and the 4 glossary entries in `data/glossary.json` (Broca's area, Cerebrum, Cortex, Neuron).
  - Menu and buttons: "Skip to content", "Home", "Brain parts", "The four lobes", "Beyond the cerebrum", "Test yourself", "Quiz", "Label the brain", "Glossary", "About", "Feedback", "Menu", "Accessibility", "Start the lobe journey", "Take the quiz", "Start here", "Open", "Explore the cerebellum", "Explore the brainstem", "Move on", "Back to the 3D brain", "Back: [lobe]", "Next: lobe N of 4", "Back to the home page", "Start with the frontal lobe", "Go to the home page", "Check answers", "Start again".
  - Headings and labels: "An interactive guide to the human brain", "3D brain model", "The cerebrum", "The lobe journey", "Lobe N of 4", "The cerebrum · Lobe N of 4", "Cerebellum and brainstem", "Major structure", "Outside the cerebrum", "Interactive", "On this page", "Anatomy", "Location", "Interactions with other parts", "Disease spotlight", "Labelled diagram", "Labelled diagram coming soon.", "[Part], seen from the left", "You have explored all four lobes", "Keep exploring", "The other major structure", "3D brain", "Choose a topic", "All topics", "Names", "Words to know", "Search the glossary", "About this project", "About me", "My goal", "Sources", "Credits", "Share your feedback", "Error 404", "Page not found".
  - Short descriptions: the 3D brain hints ("Drag to turn · Click a part to open it", "Swipe sideways to turn · Tap a part"); the four "Test yourself" card lines; the introductions on the Quiz, Label the brain and Glossary pages; "Test yourself on the lobes, or go beyond the cerebrum."; "Your feedback helps make this website better."; "The feedback form is coming soon."; "This page doesn't exist. Try one of these instead."; the About page credits.
  - Quiz, game, glossary and 3D messages: `ui` in `data/quiz.json` and `data/glossary.json`, the `data-` texts in `label-the-brain.html` and on the 3D brain stage in `index.html`.
  - The accessibility panel wording; the footer ("An interactive guide to six major structures of the brain. An IB MYP Personal Project.", "For learning only. This website does not give medical advice.", "Made with HTML, CSS and JavaScript"); page titles and descriptions; descriptions of the brain maps for screen readers.

## 2026-12-17 — Published to Arjun's GitHub
- **Asked for:** put the starter site on Arjun's own GitHub repository, `Arjun42099/vedi_arjun11.github.io`, and publish it.
- **Changed:** site uploaded; GitHub Pages switched on (in the repository settings); live at https://arjun42099.github.io/vedi_arjun11.github.io/. The 404 page works at this address and at https://arjun42099.github.io/.
- **Arjun's decisions:** none yet.
- **Done by:** Claude (AI)
- **Placeholder text by Claude still on the site:** holding page and 404 page wording.

## 2026-12-17 — Starter design and hosting set-up
- **Asked for:** a free, public website host and a starting design, requested on Arjun's behalf by a parent. Arjun will supply all the text; Claude does the design.
- **Changed:** site structure; holding page ("Coming soon"); 404 page; design foundations (colour palette, Plus Jakarta Sans font, type scale, light and dark mode); automatic checks (`npm run check`).
- **Arjun's decisions:** none yet. Topic, text and look still to come.
- **Done by:** Claude (AI)
- **Placeholder text by Claude still on the site:** holding page and 404 page wording.
