/*
 * index.ts (types)
 *
 * The types shared across sections: the top bar items and the projects. Types used by one section live in that section.
 */
export interface NavItem {
  id: string;
  title: string;
}

export interface Project {
  slug: string;            // URL part of its page: /projects/<slug> — shared links depend on it, never rename
  title: string;
  kind: string;            // what it is, in a few words ("WhatsApp bot")
  hook: string;            // one-line pitch shown on the cover
  status: string;
  problem: string;
  how: string;
  methods: string[];       // 3 short lines: "why it's built this way"
  steps: { title: string; text: string }[];   // 4 steps of "how it works"
  facts: { value: string; label: string }[];  // 3 hard, true numbers
  technologies: string[];
  install?: string;        // one command to try it, when there is one
  flagship?: boolean;       // the main project: full-width banner cover and a "Flagship" badge
  // Released projects: the JSON manifest in the repo whose `version` is read when the site is built
  // (build/versions.ts), and the last known version, shown in development or if that fails.
  version?: { file: string; known: string };
  githubUrl: string;
}
