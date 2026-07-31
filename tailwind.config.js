import baseConfig from "./tailwind/index.js";

/** @type {import('tailwindcss').Config} */
export default {
  presets: [baseConfig],
  content: ["./playground/**/*.{js,ts,jsx,tsx}", "./src/**/*.{js,ts,jsx,tsx}"],
};
