import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        clinic: {
          navy: "#123047",
          teal: "#0f766e",
          mint: "#dff7ef",
          sky: "#e8f4ff",
          coral: "#f9735b"
        }
      },
      boxShadow: {
        widget: "0 18px 60px rgba(15, 35, 55, 0.22)"
      },
      keyframes: {
        "chat-in": {
          "0%": { opacity: 0, transform: "translateY(12px) scale(0.98)" },
          "100%": { opacity: 1, transform: "translateY(0) scale(1)" }
        },
        blink: {
          "0%, 80%, 100%": { opacity: 0.25 },
          "40%": { opacity: 1 }
        }
      },
      animation: {
        "chat-in": "chat-in 180ms ease-out",
        blink: "blink 1.2s infinite ease-in-out"
      }
    }
  },
  plugins: [typography]
};
