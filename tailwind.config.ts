import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: "#26f3ff",
          pink: "#ff4fd8",
          purple: "#8b5cf6",
          blue: "#3b82f6",
          green: "#2ef5a5",
          yellow: "#facc15"
        },
        night: {
          900: "#050816",
          800: "#0b1025",
          700: "#101637"
        }
      },
      boxShadow: {
        glow: "0 0 20px rgba(38, 243, 255, 0.45)",
        glowPink: "0 0 18px rgba(255, 79, 216, 0.5)",
        glowPurple: "0 0 18px rgba(139, 92, 246, 0.45)",
        card: "0 20px 40px rgba(6, 10, 30, 0.45)"
      },
      backgroundImage: {
        grid: "linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)"
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" }
        }
      },
      animation: {
        shimmer: "shimmer 6s ease infinite"
      }
    }
  },
  plugins: []
};

export default config;
