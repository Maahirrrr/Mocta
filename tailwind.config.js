/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        backdrop: "#bdbdbd",
        paper: "#ffffff",
        skyBlue: "#2b8bf2",
        skyBlueHover: "#1f78dc",
        ink: "#14161c",
        mutedInk: "#7b7f8a",
        hairline: "#e6e7ea",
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
