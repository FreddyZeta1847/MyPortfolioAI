<p align="center">
  <h1 align="center">
    <img src="public/favicon.png" alt="" height="90" align="middle" />
    &nbsp;Federico Santini
  </h1>
  <p align="center"><b>A portfolio you fly through.</b></p>
  <p align="center">My personal site: a dawn that opens into space, with my projects as galaxies, my skills as a solar system, my jobs as constellations and my studies as a horizon.</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/typescript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Azure_Static_Web_Apps-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white" />
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" />
  <img src="https://img.shields.io/badge/Claude-D97757?style=for-the-badge&logo=anthropic&logoColor=white" />
</p>

<p align="center"><b>Live at <a href="https://federicosantini.dev">federicosantini.dev</a></b></p>

---

<p align="center">
  <img src="docs/screenshots/hero.png" alt="The hero of the portfolio: a grainy dawn with the title, a short description and the buttons Explore my universe and Download CV." width="900" />
</p>

## What it is

This is the site at [federicosantini.dev](https://federicosantini.dev). I built it to show my work in a way a plain list of cards could not: you start at dawn, press "Explore my universe", and the page flies you into space.

It is a single page, in the order a visitor meets it:

- **Hero**: the dawn, with stars that follow the pointer; the title, the text and the buttons come in one after the other. A short dawn intro plays on the first visit.
- **Work**: ten projects, each one a galaxy. Click one to fly in to its own page at `/projects/<name>`: one screen with the project's card, its galaxy turning slowly with the tools it uses as moons, and a "How it works" panel.
- **Skills**: five groups of tools (languages, web, cloud and data, AI, tools) as planets, with each tool as a moon and a note on where I used it.
- **Experience**: my jobs, each one a constellation.
- **Education**: my two schools on a horizon.
- **Contact**: a "Copy email" button and links to LinkedIn, GitHub and phone. There is no form and no backend.

The site is static: the copy lives in `src/data/`, and everything you see is drawn in the browser.

I built it together with Claude Code. I decide what it should look and feel like and check every result in the browser; the coding agent writes most of the code.

## Screenshots

| | |
|---|---|
| <img src="docs/screenshots/work.png" alt="The Work section: the ten projects drawn as galaxies in a field of stars." /> | <img src="docs/screenshots/project.png" alt="A project page, here for sift: its card beside its galaxy, with the tools it uses orbiting as moons." /> |
| <img src="docs/screenshots/skills.png" alt="The Skills section: five groups of tools drawn as planets around a sun." /> | <img src="docs/screenshots/experience.png" alt="The Experience section: each job drawn as a constellation." /> |

| | |
|---|---|
| <img src="docs/screenshots/education.png" alt="The Education section: a horizon with a marker for each school." /> | <img src="docs/screenshots/phone.png" alt="The hero on a phone." width="260" /> |

It is built for desktop, laptop, tablet and phone.

## How it's made

| Part | Where | With what |
|---|---|---|
| Sections | `src/sections/` (hero, work, project, skills, experience, education, contact) | React, TypeScript, plain CSS per section |
| Content | `src/data/` | Typed files: projects, skills, experience, education |
| Styling | `src/`, `index.html` | Tailwind CSS, Geist and Instrument Serif fonts |
| Skill logos | `src/data/skills.ts` | simple-icons |
| Tests | `src/**/*.test.ts`, `e2e/` | Vitest, Playwright |
| Hosting | `.github/workflows/` | Azure Static Web Apps, GitHub Actions |

## Run it locally

You need **Node.js 20 or newer**.

```sh
git clone https://github.com/FreddyZeta1847/MyPortfolioAI.git
cd MyPortfolioAI
npm install
npm run dev
```

Open http://127.0.0.1:5173.

## Development

| Command | What it does |
|---|---|
| `npm test` | Unit tests with Vitest |
| `npm run e2e` | End-to-end tests with Playwright, on four screen sizes (desktop, laptop, tablet, phone), in your installed Chrome |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build |

The e2e tests start their own dev server on port 5180; change it with `E2E_PORT`. Run them with `--workers=1`:

```sh
npm run e2e -- --workers=1
```

<details>
<summary><b>Deployment</b></summary>

<br>

The site is hosted on Azure Static Web Apps and deployed by a GitHub Actions workflow in `.github/workflows/`.

- A push to `main` deploys the live site.
- Every pull request gets its own preview, deleted when the PR closes.
- The domain's DNS is on Cloudflare.
- `public/staticwebapp.config.json` sends every unknown route to `index.html`, so `/projects/<name>` opens directly.

</details>

## Rights

All rights reserved. The code is public so you can read it; there is no open-source license, so please do not reuse it or the content without asking.
