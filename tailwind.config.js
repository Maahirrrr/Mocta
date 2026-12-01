/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        backdrop: "#0c0c0b",
        paper: "#171716",
        surface: "#20201e",
        skyBlue: "#2b8bf2",
        skyBlueHover: "#1f78dc",
        ember: "#d9603a",
        ink: "#f7f6f2",
        mutedInk: "#a3a29a",
        hairline: "#2d2d2a",
      },
      fontFamily: {
        sans: ["'Inter Tight'", "'Helvetica Neue'", "Arial", "sans-serif"],
        serif: ["'Newsreader'", "'Iowan Old Style'", "Georgia", "serif"],
      },
      transitionTimingFunction: {
        sky: "cubic-bezier(.2, .8, .2, 1)",
      },
    },
  },
  plugins: [],
}
