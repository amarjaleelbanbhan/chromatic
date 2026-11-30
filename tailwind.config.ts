import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      "surface-0": "var(--surface-0)",
      "surface-1": "var(--surface-1)",
      "surface-2": "var(--surface-2)",
      "surface-3": "var(--surface-3)",
      outline: "var(--outline)",
      ink: "var(--ink)",
      bone: "var(--bone)",
      "text-primary": "var(--text-primary)",
      "text-muted": "var(--text-muted)",
      accent: "var(--accent)",
      "accent-light": "var(--accent-light)",
      "accent-dark": "var(--accent-dark)",
      "accent-text": "var(--accent-text)",
      "world-red": "var(--world-red)",
      "world-orange": "var(--world-orange)",
      "world-yellow": "var(--world-yellow)",
      "world-green": "var(--world-green)",
      "world-blue": "var(--world-blue)",
      "world-purple": "var(--world-purple)",
      "world-pink": "var(--world-pink)",
      "world-brown": "var(--world-brown)",
      "world-grey": "var(--world-grey)",
      "world-white": "var(--world-white)",
      "world-black": "var(--world-black)",
    },
    fontFamily: {
      display: ["var(--font-display)", "sans-serif"],
      body: ["var(--font-body)", "sans-serif"],
      mono: ["var(--font-mono)", "monospace"],
    },
    fontSize: {
      xs: ["0.8rem", { lineHeight: "1.4" }],
      sm: ["0.875rem", { lineHeight: "1.45" }],
      base: ["1rem", { lineHeight: "1.55" }],
      lg: ["1.25rem", { lineHeight: "1.35" }],
      xl: ["1.563rem", { lineHeight: "1.25" }],
      "2xl": ["1.953rem", { lineHeight: "1.18" }],
      "3xl": ["2.441rem", { lineHeight: "1.12" }],
      "4xl": ["3.052rem", { lineHeight: "1.06" }],
    },
    extend: {
      boxShadow: {
        hard: "0 4px 0 0 var(--outline)",
        "hard-sm": "0 2px 0 0 var(--outline)",
        "hard-lg": "0 6px 0 0 var(--outline)",
      },
      borderWidth: {
        3: "3px",
      },
      transitionTimingFunction: {
        chromatic: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
