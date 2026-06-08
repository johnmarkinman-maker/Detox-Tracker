import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f6f7f4",
          100: "#e8ebe3",
          200: "#d4d9cb",
          300: "#b5bda8",
          400: "#95a083",
          500: "#788568",
          600: "#5e6a51",
          700: "#4a5441",
          800: "#3d4536",
          900: "#343b2f",
        },
        sand: {
          50: "#faf8f5",
          100: "#f0ece4",
          200: "#e2dac9",
          300: "#d0c3a8",
          400: "#bca885",
          500: "#ae946d",
          600: "#a18261",
          700: "#866a52",
          800: "#6d5746",
          900: "#59483b",
        },
        warm: {
          50: "#fdf8f6",
          100: "#f8ede8",
          200: "#f2dbd1",
          300: "#e8c1b0",
          400: "#dba088",
          500: "#cc7f65",
          600: "#b8664e",
          700: "#9a5340",
          800: "#804638",
          900: "#6b3d32",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", '"Times New Roman"', "serif"],
        sans: [
          '"Inter"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
