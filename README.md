# MADAD - One Sky

MADAD's "One Sky" website is an interactive, responsive showcase for a private, offline-first study workspace. Live at [https://madad-edu.vercel.app/](https://madad-edu.vercel.app/). It turns the idea of a degree into a navigable night sky, with a guided study workflow and a 3D course universe.

> This repository contains the website showcase. The offline study application described on the page is a separate product; the site itself does not import or process your study files.

## What's inside

- A cosmic landing page with a gently drifting, draggable astronaut.
- A guided workflow covering course organization, source-grounded questions, focused study, and exam recall.
- An interactive Three.js course universe with course details and viewing controls.
- Responsive navigation, accessible page structure, and reduced-motion support.
- A custom animated footer and locally stored artwork.

## Run locally

The site is plain HTML, CSS, and JavaScript. It has no build step or package installation. Serve the project directory over HTTP so JavaScript modules and the import map load correctly.

### Python

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

### Node.js

If you already have Node.js installed, you can use a static server such as `serve`:

```bash
npx serve .
```

Open the local URL printed by the server. Opening `index.html` directly as a `file://` URL is not supported because the site uses JavaScript modules.

## Project layout

```text
.
|-- index.html       # Page content and Three.js import map
|-- styles/
|   |-- tokens.css   # Shared design tokens
|   `-- main.css     # Layout, components, and responsive styles
|-- js/
|   |-- main.js      # Page interactions and initialization
|   |-- universe.js  # Interactive Three.js course visualization
|   `-- footer-dots.js
|-- assets/          # Supporting artwork and interface images
`-- vendor/          # Local Three.js modules and OrbitControls
```

Some hero artwork and the logo are stored in the repository root and referenced directly by `index.html`.

## Browser notes

Use a modern browser with JavaScript modules and WebGL enabled for the full interactive experience. The page loads its display fonts from Google Fonts, so those fonts require an internet connection; the core HTML, CSS, scripts, Three.js files, and imagery are served locally.

## Credits and licensing

Three.js is distributed under the MIT License; see [`vendor/LICENSE`](vendor/LICENSE). No separate license for the MADAD website source or artwork is included in this repository.
