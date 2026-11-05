import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1d2622",
        cream: "#f7f2e8",
        paper: "#fffdf8",
        terracotta: "#a84f35",
        gold: "#c5933a",
        sage: "#6f7b65",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "sans-serif"],
        display: ["var(--font-cormorant)", "serif"],
      },
      boxShadow: {
        soft: "0 24px 70px rgba(44, 38, 29, 0.13)",
      },
    },
  },
  plugins: [],
} satisfies Config;
