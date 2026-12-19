/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0057D9",
          dark: "#0044AD",
          light: "#E8F1FF",
        },
        navy: {
          DEFAULT: "#0B1F46",
          light: "#152E5E",
          hover: "#1A3A75",
        },
        surface: "#F5F8FF",
        accent: {
          DEFAULT: "#FFC107",
          soft: "#FFF8E1",
          dark: "#B45309",
        },
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(11, 31, 70, 0.06)",
        soft: "0 2px 10px rgba(11, 31, 70, 0.04)",
      },
    },
  },
  plugins: [],
};
