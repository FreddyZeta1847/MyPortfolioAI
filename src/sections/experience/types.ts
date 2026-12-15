/**
 * types.ts
 *
 * Types of the Experience section: a job (the content), its logo (a crop of an image file or a
 * monogram) and its sky (the constellation drawing, in a 240 x 200 box).
 */

/** A crop of /images/logos/<file> (background-size zoom%, position x% y%), or a monogram. */
export type Logo = { file: string; zoom: number; x: number; y: number } | { mono: string };

export interface Job {
  company: string;
  role: string;
  period: string;
  description: string;
  competencies: string[];
  logo: Logo;
  current?: boolean;
}

export interface Sky {
  company: string;
  /** Position inside the field: left in %, top in px. */
  left: number;
  top: number;
  /** [x, y, size]; the first star is the main one. */
  stars: [number, number, number][];
  /** Pairs of star indexes, in the order they light up. */
  sticks: [number, number][];
  /** The pale-blue figure (static SVG markup). */
  fig: string;
  /** Part of the drawing to show and a rotation, for figures that do not fill the box. */
  box?: string;
  turn?: string;
}
