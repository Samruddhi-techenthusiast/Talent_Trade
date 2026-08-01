/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        /*
         * Design system — Talent Trade "Exchange" identity (v3)
         *
         * The product is a peer-to-peer skill barter: two people trade
         * what they know. The palette reflects that — a confident violet
         * as the calm/trust anchor, and a warm "ember" accent that stands
         * for the moment of exchange (offers, CTAs, streaks). This is a
         * deliberately different pairing from a generic indigo-on-white
         * SaaS dashboard, and distinct from any blue-based sibling project.
         *
         * Primary:  Violet   — navigation, structure, primary actions
         * Ember:    Warm orange — the "trade" accent: CTAs, live/offering states
         * Teal:     Completed / success trades
         * Ink/Canvas — off-black text on a warm-white, violet-tinted canvas
         */

        // ── Primary — Violet ───────────────────────────────────────────────
        primary: {
          50:  "#f5f2fe",
          100: "#ece5fd",
          200: "#d9cbfb",
          300: "#bea3f7",
          400: "#9f75f1",
          500: "#8347ea",
          600: "#7028dd",
          700: "#5f1ec1",
          800: "#4e199c",
          900: "#3d1478",
          950: "#280c52",
        },

        // ── Ember — the exchange accent (CTAs, "offering", highlights) ─────
        ember: {
          50:  "#fff4ed",
          100: "#ffe4d3",
          200: "#ffc5a3",
          300: "#ff9d68",
          400: "#fd7935",
          500: "#f6590f",
          600: "#e2440a",
          700: "#bb320b",
          800: "#95290f",
          900: "#79240f",
        },

        // ── Teal — success / completed trades ───────────────────────────────
        teal: {
          50:  "#effcf9",
          100: "#c9f5ea",
          200: "#94ebd6",
          300: "#57d7bc",
          400: "#2bbca2",
          500: "#159c85",
          600: "#0f7d6d",
          700: "#0d6459",
          800: "#0d5048",
          900: "#0d423c",
        },

        // ── Semantic aliases (backwards-compatible) ─────────────────────────
        brand: {
          50:  "#f5f2fe",
          100: "#ece5fd",
          200: "#d9cbfb",
          500: "#8347ea",
          600: "#7028dd",
          700: "#5f1ec1",
        },

        // ── Ink / Canvas / Surface ───────────────────────────────────────────
        ink:      "#170f2b",
        surface:  "#faf9ff",
        card:     "#ffffff",
        border:   "#e7e1f7",
        "border-dark": "#cdc1ee",

        // ── Admin surface ────────────────────────────────────────────────────
        "admin-surface": "#f4f1fd",
        "admin-sidebar": "#180a33",
        "admin-sidebar-text": "#c9b8f5",
        "admin-sidebar-active": "#7028dd",
      },

      fontFamily: {
        display: ["\"Sora\"", "ui-sans-serif", "system-ui", "sans-serif"],
        body:    ["\"Inter\"", "ui-sans-serif", "system-ui", "sans-serif"],
        mono:    ["\"JetBrains Mono\"", "ui-monospace", "SFMono-Regular", "monospace"],
      },

      borderRadius: {
        "xl":  "0.75rem",
        "2xl": "1.1rem",
        "3xl": "1.75rem",
      },

      boxShadow: {
        card:    "0 1px 2px 0 rgb(23 15 43 / 0.05), 0 1px 3px 0 rgb(23 15 43 / 0.06)",
        "card-hover": "0 8px 20px -6px rgb(112 40 221 / 0.18), 0 2px 6px -2px rgb(23 15 43 / 0.08)",
        modal:   "0 24px 48px -12px rgb(23 15 43 / 0.28)",
        glow:    "0 0 0 4px rgb(112 40 221 / 0.10)",
        "ember-glow": "0 8px 24px -6px rgb(246 89 15 / 0.35)",
      },

      backgroundImage: {
        "grid-fade": "radial-gradient(circle at 1px 1px, rgb(112 40 221 / 0.08) 1px, transparent 0)",
        "hero-glow": "radial-gradient(60% 50% at 50% 0%, rgb(131 71 234 / 0.16) 0%, transparent 100%)",
      },

      keyframes: {
        fadeUp:   { "0%": { opacity: "0", transform: "translateY(10px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        fadeIn:   { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideIn:  { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(0)" } },
        pulse:    { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.5" } },
        shimmer:  { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        swap:     { "0%": { transform: "rotate(0deg)" }, "50%": { transform: "rotate(180deg)" }, "100%": { transform: "rotate(360deg)" } },
        float:    { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
      },

      animation: {
        "fade-up":  "fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both",
        "fade-in":  "fadeIn 0.35s ease-out both",
        "slide-in": "slideIn 0.25s ease-out both",
        "shimmer":  "shimmer 1.6s infinite linear",
        "swap-spin": "swap 0.6s ease-in-out",
        "float":    "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
