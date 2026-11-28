/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { obsidian: "#050609", midnight: "#080F1E", ultra: "#2438D8", soft: "#F5F5F7" },
    fontFamily: { display: ['"Oswald"', "Impact", "sans-serif"], sans: ['"Inter Variable"', "system-ui", "sans-serif"] },
  } },
  plugins: [],
};
