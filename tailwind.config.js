/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#6366f1",
        secondary: "#8b5cf6",
        accent: "#14b8a6",
        slatebase: "#0f172a",
        surface: "rgba(30, 41, 59, 0.8)",
        textmain: "#f1f5f9",
        textmuted: "#94a3b8",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Space Mono", "monospace"],
      },
      boxShadow: {
        glow: "0 24px 80px rgba(99, 102, 241, 0.25)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" },
        },
      },
      animation: {
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
