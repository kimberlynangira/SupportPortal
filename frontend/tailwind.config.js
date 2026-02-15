/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // In Tailwind v4, theme customization is done via @theme in index.css
  // This file only needs content paths
  theme: {
    extend: {},
  },
  plugins: [],
}