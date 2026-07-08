/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF8F5",
        graphite: "#1C1B1F",
        graphite2: "#4A4750",
        amber: { DEFAULT: "#D97706", dark: "#B45309", light: "#FDE8CC" },
        sage: "#5B7B6F",
        clay: "#B45252",
        line: "#E8E3DA",
        brand: { 50:"#eff6ff", 100:"#dbeafe", 200:"#bfdbfe", 500:"#3b82f6", 600:"#2563eb", 700:"#1d4ed8" },
        surface: "#f8fafc",
        border: "#e2e8f0",
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        body: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      keyframes: {
        swapLeft:  { "0%,100%": { transform: "translateX(0)" }, "45%,55%": { transform: "translateX(38px)" } },
        swapRight: { "0%,100%": { transform: "translateX(0)" }, "45%,55%": { transform: "translateX(-38px)" } },
        fadeUp:    { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
      },
      animation: {
        "swap-left":  "swapLeft 2.8s ease-in-out infinite",
        "swap-right": "swapRight 2.8s ease-in-out infinite",
        "fade-up":    "fadeUp 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};
