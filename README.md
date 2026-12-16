<p align="center">
  <h1 align="center">Federico Santini — Portfolio</h1>
  <p align="center"><b>A portfolio told as a journey from dawn into space.</b></p>
  <p align="center">A static React site where projects are galaxies, skills a solar system and jobs constellations.</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/typescript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Azure_Static_Web_Apps-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white" />
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" />
  <img src="https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" />
</p>

<p align="center"><b><a href="https://federicosantini.dev">Visit the site: federicosantini.dev</a></b></p>

**Contents:** [About](#about) · [Install](#install) · [Usage](#usage) · [Features](#features) · [Reference](#reference) · [Development](#development) · [License](#license)

## About

This is the personal site of Federico Santini, a software engineer in Milan studying Computer Engineering at Politecnico di Milano. He works on AI agents, cloud on Azure and developer tools.

The page starts at dawn and ends in space. The site was built together with coding agents (Claude Code).

## Install

Requires Node.js 20 or newer.

```bash
git clone https://github.com/FreddyZeta1847/MyPortfolioAI.git
cd MyPortfolioAI
npm install
```

Start the dev server:

```bash
npm run dev
```

It opens on `http://127.0.0.1:5173`. To update, pull and run `npm install` again.

## Usage

Build and preview the production bundle:

```bash
npm run build     # output in dist/
npm run preview
```

Content lives in `src/data/` (projects, skills, experience, education, nav items). Edit it and the sections update.

## Features

**Hero.** A grainy dawn sky with stars that follow the pointer. On the first visit of a session a short dawn intro plays, then the top bar, title, description and buttons come in one after the other. "Explore my universe" launches a warp tunnel into space; "Download CV" downloads a PDF.

**Selected work.** Ten projects drawn as galaxies on a canvas. Hovering shows a short note. Clicking flies the galaxy, which turns once in its own plane, to the project page at `/projects/<slug>`.

**Project pages.** Four chapters on one grid: "Why it exists", "How it works", "In numbers" and "Under the hood". Each has small looping animated scenes. Links to GitHub and the latest version are read live from GitHub, with a fallback.

**Skills.** A solar system. Groups of tools are planets around a sun, and the tools are moons with their brand logos.

**Experience.** Jobs drawn as constellations that link up on hover.

**Education.** A horizon with contour lines.

**Contact.** A mailto link and a copy-email button. There is no backend and no form.

The site is dark only, works on desktop, laptop, tablet and phone, and respects reduced motion.

## Reference

<details>
<summary>Folder layout</summary>

| Path | Contents |
|---|---|
| `src/sections/` | One folder per section: `hero/` (dawn, tunnel), `work/` (galaxy field and the flight), `project/` (project pages and their scenes), `skills/`, `experience/`, `education/`, `contact/` |
| `src/data/` | The content: projects, skills, experience, education, nav items |
| `src/lib/` | Galaxy painting, router (history API, no router library), mode (hero vs space), motion helpers, brand icons |
| `e2e/` | Playwright tests |
| `public/` | CV, icons, social image, Static Web Apps config |
| `index.html` | Entry page; also holds the dawn intro |

</details>

<details>
<summary>Other libraries</summary>

| Library | Used for |
|---|---|
| lucide-react | Icons |
| simple-icons | Tool logos |
| @fontsource (Instrument Serif, Geist Sans, Geist Mono) | Fonts |
| react-intersection-observer | Scroll visibility |

</details>

<details>
<summary>Deployment</summary>

The site runs on Azure Static Web Apps (Free plan). The workflow `.github/workflows/azure-static-web-apps-salmon-smoke-012fe4403.yml` builds with Vite and deploys `dist/` on every push to `main`. Every pull request to `main` gets its own preview environment, deleted automatically when the PR closes.

`public/staticwebapp.config.json` rewrites every route to `index.html`, so `/projects/<slug>` opens directly. The domain `federicosantini.dev` uses Cloudflare DNS pointing to the app.

</details>

## Development

| Command | What it does |
|---|---|
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright end-to-end tests |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

The e2e tests run on four screen sizes (desktop 1920×1080, laptop 1366×768, tablet 820×1180, phone 390×844). They use the installed Google Chrome and start their own dev server on port 5180 (set `E2E_PORT` to change it). The project runs them one browser at a time:

```bash
npm run e2e -- --workers=1
```

## License

All rights reserved. The code is public to read; ask before reusing the content. To get in touch, use the contact section of the [site](https://federicosantini.dev).
