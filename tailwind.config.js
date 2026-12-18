/** @type {import('tailwindcss').Config} */
// tailwind.config.js — Tailwind, kept only for its reset (preflight) under the site's own styles; no utilities are used.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
