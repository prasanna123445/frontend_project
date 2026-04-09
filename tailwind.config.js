/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        secondary: '#ec4899',
        dark: '#0f172a',
        darkSecondary: 'rgba(30, 41, 59, 0.9)',
      }
    },
  },
  plugins: [],
}
