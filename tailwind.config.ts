import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#00aced",
          50: "#eef9ff",
          100: "#d9f1ff",
          400: "#3cc0f5",
          500: "#00aced",
          600: "#0090d1",
          700: "#0074a8",
        },
        border: "hsl(220 13% 91%)",
        input: "hsl(220 13% 91%)",
        background: "hsl(0 0% 100%)",
        foreground: "hsl(222 20% 15%)",
        muted: {
          DEFAULT: "hsl(210 20% 96%)",
          foreground: "hsl(215 15% 45%)",
        },
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
      fontFamily: {
        manrope: ["Manrope", "sans-serif"],
        inter: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
