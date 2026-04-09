/**
 * Tailwind CSS v4 uses CSS-first configuration via @theme in app/globals.css.
 * This config file is kept for compatibility with tools that expect it,
 * but all theming (colours, spacing, radius, typography) is defined in globals.css.
 */
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
