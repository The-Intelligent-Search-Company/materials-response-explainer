# Material-response research explainer

Open `index.html` in a browser. All styles, scripts and drawings are local: no build step, external font, analytics, library or network request is required. References link to primary research sources.

The page includes:

- An interactive material/interaction illustration.
- A four-stage architecture walkthrough.
- A local-feature comparison with separate video-time and denoising-stage controls.
- A comparison of physical twins, visual priors plus physics, learned dynamics and generator readout.
- The three proposed contributions, current development evidence and a reading map.

`overview.md` is the corresponding written explanation. `evidence.json` records the development numbers and their provenance. `index.html` contains static initial illustrations for readers with JavaScript disabled; `app.js` supplies interactions. Controls are native buttons and sliders with labels, focus indicators and pressed states. The page supports light/dark preferences and reduced motion; no automatic animation is used.

This is a research-in-progress explanation. Do not replace the pending-study language with success claims without checking the final experiment artifacts. The illustrations are deliberately labeled as conceptual, and published scores from incompatible protocols are not ranked against the pilot.

The page is published through GitHub Pages from the `main` branch, repository root:

**https://the-intelligent-search-company.github.io/materials-response-explainer/**

The page can also be served as an ordinary static site. It contains no private cloud configuration, access credentials or raw experimental media. `.nojekyll` keeps GitHub Pages from processing the files as a Jekyll project.
