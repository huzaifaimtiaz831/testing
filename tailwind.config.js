/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F7F2E7",
        "cream-soft": "#EFE8D8",
        espresso: "#2B2318",
        "espresso-muted": "#7A6F5C",
        "border-light": "#E2D9C4",
        tomato: "#C1440E",
        "tomato-soft": "#F3D9C9",
        forest: "#3F6D33",
        charcoal: "#171D14",
        moss: "#222A1D",
        "moss-soft": "#2B3524",
        "border-dark": "#3A4531",
        amber: "#E08A3E",
        "amber-soft": "#4A3320",
        sage: "#8FBC8F",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "sans-serif"],
        tag: ["Caveat", "cursive"],
      },
    },
  },
  plugins: [],
};
