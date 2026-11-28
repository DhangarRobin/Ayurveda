/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'] },
      colors: {
        navy: {
          50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 600: '#059669',
          700: '#047857', 800: '#065f46', 900: '#064e3b',
        },
        gold: { 300: '#f8d98a', 400: '#f5c451', 500: '#e8a914', 600: '#c68a07' },
      },
    },
  },
  plugins: [],
};
