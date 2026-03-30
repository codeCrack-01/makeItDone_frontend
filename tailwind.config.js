/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"], // include all React files
  theme: {
    extend: {
      colors: {
        background: "var(--bg)",
        foreground: "var(--text)",
        accent: "var(--accent)",
      },
      fontFamily: {
        sans: ["Geist Variable", "system-ui", "sans-serif"],
      },
    },
  },
  darkMode: "class", // optional
  plugins: [],
};
