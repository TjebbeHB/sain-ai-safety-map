import tailwindcssAnimate from "tailwindcss-animate";

/**
 * SAIN (Safe AI Netherlands) design tokens.
 * Brand colours follow safeainetherlands.org: navy #021c4d, orange #ff6025, cream #f7f5f2.
 */
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Direct SAIN brand tokens
        "sain-orange": "#ff6025",
        "sain-navy": "#021c4d",
        "sain-glow": "#ff8a5c",
        "sain-cream": "#f7f5f2",
        "sain-soft-orange": "#fff4ef",
        "sain-soft-glow": "#fff1ea",
        // Semantic dark-mode tokens (navy-tinted, no pitch black)
        dark: {
          base: "#1c1c1e",
          surface: "#25272e",
          elevated: "#2e313a",
          hover: "#383b46",
          border: "rgba(255, 255, 255, 0.10)",
          muted: "#8b949e",
        },
        "sain-dark-bg": "#1c1c1e",
        "sain-dark-surface": "#25272e",
        "sain-dark-border": "rgba(255, 255, 255, 0.10)",
        // Nested palette (e.g. bg-sain-orange-hover, text-sain-navy-dark)
        sain: {
          orange: "#ff6025",
          "orange-hover": "#e65620",
          "orange-ink": "#c13f10",
          "orange-light": "#fff4ef",
          "orange-soft": "#ffe7dd",
          "orange-border": "#ffc4ab",
          "orange-dark": "#7a2a0b",
          glow: "#ff8a5c",
          "glow-light": "#fff1ea",
          "glow-border": "#ffc9b0",
          navy: "#021c4d",
          "navy-dark": "#03173d",
          "navy-light": "#eef2f9",
          "navy-border": "#c7d2e6",
          cream: "#f7f5f2",
          "dark-bg": "#1c1c1e",
          "dark-surface": "#25272e",
        },
      },
      fontFamily: {
        sans: ["Poppins", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        ui: ["Poppins", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        heading: ["League Spartan", "Poppins", "sans-serif"],
        spartan: ["League Spartan", "Poppins", "sans-serif"],
      },
      boxShadow: {
        "2xs": "0 1px 2px 0 rgba(15, 23, 42, 0.04)",
        xs: "0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)",
        glass: "var(--glass-shadow)",
        "glass-sm": "var(--glass-shadow-sm)",
        card: "var(--surface-card-shadow)",
        "card-hover": "var(--surface-card-shadow-hover)",
        pill: "0 2px 10px rgba(15, 23, 42, 0.08)",
      },
      backgroundImage: {
        "sain-spectrum":
          "linear-gradient(90deg, #ff6025 0%, #ff8a5c 30%, #3d6cb3 70%, #021c4d 100%)",
        "sain-sunrise": "linear-gradient(to right, #ff6025, #ff8a5c)",
      },
      transitionTimingFunction: {
        apple: "cubic-bezier(0.16, 1, 0.3, 1)",
        capsule: "cubic-bezier(0.2, 1, 0.3, 1)",
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
        "spring-soft": "cubic-bezier(0.34, 1.35, 0.64, 1)",
      },
      transitionDuration: {
        250: "250ms",
        400: "400ms",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
