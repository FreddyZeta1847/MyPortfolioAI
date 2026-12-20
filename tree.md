```
.
├── .github/
│   └── workflows/
│       └── azure-static-web-apps-salmon-smoke-012fe4403.yml
├── api/
│   ├── knowledge/
│   │   ├── about.md
│   │   └── cv.md
│   ├── src/
│   │   ├── functions/
│   │   │   └── ask.ts
│   │   ├── address.ts
│   │   ├── answer.test.ts
│   │   ├── answer.ts
│   │   ├── azure.ts
│   │   ├── counter.test.ts
│   │   ├── counter.ts
│   │   ├── knowledge.json
│   │   ├── live.ts
│   │   ├── prompt.test.ts
│   │   ├── prompt.ts
│   │   ├── request.ts
│   │   ├── search.ts
│   │   ├── store.ts
│   │   └── vector.ts
│   ├── host.json
│   ├── package-lock.json
│   ├── package.json
│   └── tsconfig.json
├── build/
│   ├── devApi.ts
│   ├── headers.test.ts
│   ├── podIndex.test.ts
│   ├── podIndex.ts
│   ├── podKnowledge.ts
│   ├── seo.test.ts
│   ├── seo.ts
│   ├── versions.test.ts
│   └── versions.ts
├── docs/
│   └── screenshots/
│       ├── education.png
│       ├── experience.png
│       ├── hero.png
│       ├── phone.png
│       ├── project.png
│       ├── skills.png
│       └── work.png
├── e2e/
│   ├── chat.spec.ts
│   ├── contact.spec.ts
│   ├── edge.spec.ts
│   ├── experience.spec.ts
│   ├── fixtures.ts
│   ├── galaxies.spec.ts
│   ├── hero.spec.ts
│   ├── motion.spec.ts
│   ├── pod.spec.ts
│   ├── project.spec.ts
│   ├── skills.spec.ts
│   └── smoke.spec.ts
├── mockups/
│   └── redesign/
│       ├── logos/
│       │   ├── expertAI.webp
│       │   └── PORINI.jpeg
│       ├── build-scene-styles.cjs
│       ├── constellations.js
│       ├── galaxies.js
│       ├── galaxy-paint.js
│       ├── project-extra.js
│       ├── project.html
│       ├── scene-styles.css
│       ├── solar-system.js
│       └── tone-sample.html
├── public/
│   ├── images/
│   │   ├── logos/
│   │   │   ├── expertAI.webp
│   │   │   └── PORINI.jpeg
│   │   └── profile_pic.jpg
│   ├── apple-touch-icon.png
│   ├── CV.pdf
│   ├── favicon-48.png
│   ├── favicon.png
│   ├── og.png
│   └── staticwebapp.config.json
├── scripts/
│   └── pod-env.mjs
├── src/
│   ├── data/
│   │   ├── education.test.ts
│   │   ├── education.ts
│   │   ├── experience.ts
│   │   ├── navItems.ts
│   │   ├── projects.test.ts
│   │   ├── projects.ts
│   │   └── skills.ts
│   ├── lib/
│   │   ├── brandIcon.test.ts
│   │   ├── BrandIcon.tsx
│   │   ├── galaxy.test.ts
│   │   ├── galaxy.ts
│   │   ├── hop.ts
│   │   ├── mode.ts
│   │   ├── motion.ts
│   │   ├── router.test.ts
│   │   ├── router.ts
│   │   ├── scrollTo.ts
│   │   └── sky.ts
│   ├── pod/
│   │   ├── ask.test.ts
│   │   ├── ask.ts
│   │   ├── Chat.tsx
│   │   ├── engine.ts
│   │   ├── jump.ts
│   │   ├── page.ts
│   │   ├── pod.css
│   │   ├── Pod.tsx
│   │   ├── PodFigure.tsx
│   │   ├── PodGuard.tsx
│   │   ├── spots.test.ts
│   │   └── spots.ts
│   ├── sections/
│   │   ├── contact/
│   │   │   ├── Contact.css
│   │   │   ├── Contact.tsx
│   │   │   ├── links.ts
│   │   │   ├── pillEdge.test.ts
│   │   │   ├── pillEdge.ts
│   │   │   └── useCopyEmail.ts
│   │   ├── education/
│   │   │   ├── Education.css
│   │   │   ├── Education.tsx
│   │   │   ├── topo.test.ts
│   │   │   └── topo.ts
│   │   ├── experience/
│   │   │   ├── Constellation.tsx
│   │   │   ├── Experience.css
│   │   │   ├── Experience.tsx
│   │   │   ├── skies.test.ts
│   │   │   ├── skies.ts
│   │   │   ├── types.ts
│   │   │   └── useLit.ts
│   │   ├── hero/
│   │   │   ├── Hero.css
│   │   │   ├── Hero.tsx
│   │   │   ├── heroSky.test.ts
│   │   │   ├── heroSky.ts
│   │   │   ├── Navbar.css
│   │   │   ├── Navbar.tsx
│   │   │   ├── tunnel.ts
│   │   │   ├── useNavAway.ts
│   │   │   └── warp.ts
│   │   ├── privacy/
│   │   │   ├── Privacy.css
│   │   │   └── Privacy.tsx
│   │   ├── project/
│   │   │   ├── backdrop.test.ts
│   │   │   ├── backdrop.ts
│   │   │   ├── Card.tsx
│   │   │   ├── GalaxyBackdrop.tsx
│   │   │   ├── HowDialog.tsx
│   │   │   ├── moons.test.ts
│   │   │   ├── moons.ts
│   │   │   ├── NotFound.tsx
│   │   │   ├── project.css
│   │   │   ├── ProjectPage.tsx
│   │   │   ├── Stars.tsx
│   │   │   └── useBack.ts
│   │   ├── skills/
│   │   │   ├── centre.ts
│   │   │   ├── flare.ts
│   │   │   ├── geometry.ts
│   │   │   ├── hooks.ts
│   │   │   ├── Lunar.tsx
│   │   │   ├── Planet.tsx
│   │   │   ├── planets.ts
│   │   │   ├── Skills.css
│   │   │   ├── skills.test.ts
│   │   │   ├── Skills.tsx
│   │   │   ├── Sun.tsx
│   │   │   └── sunMarkup.ts
│   │   └── work/
│   │       ├── fieldLayout.test.ts
│   │       ├── fieldLayout.ts
│   │       ├── flight.test.ts
│   │       ├── flight.ts
│   │       ├── GalaxyButton.tsx
│   │       ├── Work.css
│   │       └── Work.tsx
│   ├── styles/
│   │   └── base.css
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .gitignore
├── claude.md
├── eslint.config.js
├── FETCH_HEAD
├── index.html
├── package-lock.json
├── package.json
├── playwright.config.ts
├── postcss.config.js
├── PROGRESS.md
├── README.md
├── tailwind.config.js
├── tree.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```
