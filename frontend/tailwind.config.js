/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        /*
         * Design system — Talent Trade v2
         *
         * Primary:    Deep Indigo   — primary actions, nav active states, CTAs
         * Secondary:  Emerald       — success, completed, positive states
         * Neutral:    Slate         — text, borders, backgrounds (Tailwind built-in)
         * Accent:     Violet        — admin panel, special highlights
         * Danger:     Rose          — errors, block, destructive actions
         *
         * All shades follow the same 50→900 scale so Tailwind utilities
         * like bg-primary-50, text-primary-700 work consistently throughout.
         */

        // ── Primary — Deep Indigo ─────────────────────────────────────────
        primary: {
          50:  "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",   // main — use for buttons, active nav, links
          700: "#4338ca",   // hover state
          800: "#3730a3",
          900: "#312e81",
        },

        // ── Secondary — Emerald ───────────────────────────────────────────
        secondary: {
          50:  "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",   // main
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
        },

        // ── Accent — Violet (used for admin console) ──────────────────────
        accent: {
          50:  "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",   // main
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },

        // ── Semantic aliases (backwards-compatible with existing code) ─────
        // All existing uses of brand-* continue to work — they now resolve
        // to the new primary (indigo) palette.
        brand: {
          50:  "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        },

        // ── Surface & background ──────────────────────────────────────────
        surface:  "#f8fafc",     // page background
        border:   "#e2e8f0",     // card borders, dividers
        "border-dark": "#cbd5e1",// darker border for emphasis

        // ── Admin surface (slightly different tone to feel distinct) ───────
        "admin-surface": "#f1f0fe",
        "admin-sidebar": "#1e1b4b",  // deep indigo sidebar for admin
        "admin-sidebar-text": "#c7d2fe",
        "admin-sidebar-active": "#4f46e5",
      },

      fontFamily: {
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        body:    ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },

      borderRadius: {
        "xl":  "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },

      boxShadow: {
        card:    "0 1px 3px 0 rgb(0 0 0 / 0.07), 0 1px 2px -1px rgb(0 0 0 / 0.07)",
        "card-hover": "0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.08)",
        modal:   "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
      },

      keyframes: {
        fadeUp:   { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        fadeIn:   { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideIn:  { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(0)" } },
        pulse:    { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.5" } },
        shimmer:  { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },

      animation: {
        "fade-up":  "fadeUp 0.4s ease-out both",
        "fade-in":  "fadeIn 0.3s ease-out both",
        "slide-in": "slideIn 0.25s ease-out both",
        "shimmer":  "shimmer 1.5s infinite linear",
      },
    },
  },
  plugins: [],
};
