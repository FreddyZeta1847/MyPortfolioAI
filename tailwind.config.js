/** @type {import('tailwindcss').Config} */
// tailwind.config.js — Tailwind, kept for its reset (preflight) under the site's own styles; colours match the mockup.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Dark only: <html class="dark"> keeps any dark: variant on.
  darkMode: 'selector',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef4ea',
          100: '#fce4cd',
          200: '#f9cfa8',
          300: '#f6b983',
          400: '#f2a35f',
          500: '#e2763a',
          600: '#c75f2c',
          700: '#a0461e',
          800: '#7d3718',
          900: '#5a2812',
        },
        accent: {
          50: '#f0f4fc',
          100: '#e4ebfa',
          200: '#d7e1f8',
          300: '#becdf0',
          400: '#9fb3e6',
          500: '#6f84bd',
          600: '#4f66aa',
          700: '#2f4c92',
          800: '#1e3778',
          900: '#12245a',
        },
        // Light-mode section backgrounds alternate white / cream
        cream: '#f6efe4',
        surface: {
          50: '#eceef6',
          100: '#f0f2f8',
          200: '#dce0ec',
          300: '#cdd2e4',
          400: '#a5acc8',
          500: '#7882a5',
          600: '#505c82',
          700: '#303e69',
          800: '#142046',
          900: '#0a122e',
          950: '#050a1c',
        },
      },
      fontFamily: {
        sans: ['"Geist Sans"', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'serif'],
        mono: ['"Geist Mono"', 'monospace'],
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.06)',
        'glass': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'accent-glow': '0 0 16px rgba(217, 117, 70, 0.25)',
      },
      animation: {
        'marquee': 'marquee 30s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-25%)' },
        },
      },
    },
  },
  plugins: [],
};
