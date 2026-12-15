/**
 * education.ts
 *
 * The two schools shown in the Education section (the "horizon"): text, years, map coordinates,
 * the height of the sight line up to the school's star, and the colour of its crosshair dot.
 */
export interface School {
  name: string;
  blurb: string;
  years: string;
  yearsShort: string;
  coords: string;
  sightHeight: number;
  dot: string;
}

export const education: School[] = [
  {
    name: 'ITIS P. Hensemberger',
    blurb: 'High school diploma, Computer Science and Telecommunications. Monza.',
    years: '2021 – 2025',
    yearsShort: '2021 – 2025',
    coords: '45.5845° N · 9.2744° E',
    sightHeight: 276,
    dot: '#f6efe4',
  },
  {
    name: 'Politecnico di Milano',
    blurb: 'BSc Computer Engineering, in progress.',
    years: '2025 – now',
    yearsShort: '2025 – now',
    coords: '45.4781° N · 9.2273° E',
    sightHeight: 446,
    dot: '#f2a35f',
  },
];
