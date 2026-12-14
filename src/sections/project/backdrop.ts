/**
 * backdrop.ts
 *
 * Pure arithmetic of the project page backdrop (the mockup's paintGalaxy): how far the page is
 * scrolled, where the galaxy box sits, how big its bitmap is and how many stars it gets.
 */
export const scrollProgress = (scrollY: number, innerHeight: number): number =>
  Number(Math.min(1, scrollY / (innerHeight * .9)).toFixed(3));

export const galaxyBox = (st: { x: number; y: number; size: number }) =>
  ({ left: st.x - st.size / 2, top: st.y - st.size / 2, width: st.size, height: st.size });

export const bitmapSize = (side: number): number => Math.min(1600, Math.round(side * 1.4));

/** Many more, much finer stars than in the field, where the same galaxy is a few hundred pixels wide. */
export const starCount = (side: number): number => Math.min(10000, Math.max(3500, side * side * .0075));
