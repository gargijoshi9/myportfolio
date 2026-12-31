# Gargi Joshi — Developer Portfolio

[Visit the portfolio](https://gargijoshi9.github.io/myportfolio/)

Gargi Joshi’s portfolio brings together AI and machine learning projects, full-stack applications, professional experience, and original artwork.

## Features

- Browse featured projects, filter the archive, and open individual project pages.
- Explore experience cards, an interactive skills keyboard, achievements, and certifications.
- Open artwork in a lightbox, preview or download the résumé, and send a message through Web3Forms.
- Follow Mochi, a pixel-art cat who moves between sections. Click or tap her to interact, or use the navigation control to put her to sleep. The site remembers this preference and respects reduced motion.

## Development

The site uses React 19, React Router with hash routes, Vite 8, Tailwind CSS 4, Framer Motion, Lucide React, and React Icons.

Use Node.js 20.19+ on the 20.x line or 22.12+ and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally [localhost:5173/myportfolio/](http://localhost:5173/myportfolio/).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the source with Oxlint |
| `npm run build` | Generate the production site in `dist/` |
| `npm run preview` | Serve the latest production build locally |

The contact form uses a live endpoint. Mock Web3Forms when testing submissions.

## Source layout

- `src/App.jsx` and `src/main.jsx` define the home page, routes, and scroll restoration.
- `src/components/` contains the sections and shared UI. Mochi’s sprites, anchors, and motion logic are configured in `src/components/mochi/`.
- `src/pages/` contains the project archive, project details, and art gallery.
- `src/data/` contains portfolio content, web-ready artwork, and the résumé. Project cover paths are relative to `public/`. Projects without screenshots use icon placeholders.
- `src/assets/`, `src/styles/`, and `src/index.css` contain bundled assets and styles. Static files and keyboard icons live in `public/`.
- `scripts/portfolio-seo.js` generates structured data and fallback HTML during the build.

## Deployment

Pushes to `main` trigger [the GitHub Pages workflow](.github/workflows/deploy.yml). It installs locked dependencies, builds the site, and publishes `dist/`. Vite uses the `/myportfolio/` base path so assets resolve under the project URL.

See the [keyboard icon sources](public/skills/SOURCES.txt), [Devicon license](public/skills/DEVICON-LICENSE.txt), and [Caveat font license](src/assets/art/Caveat-LICENSE.txt).
