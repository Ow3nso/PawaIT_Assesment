/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        savanna: {
          50: "#fdf8ed",
          100: "#f9edce",
          200: "#f2d899",
          300: "#e9bd5e",
          400: "#e2a233",
          500: "#d4851a",
          600: "#b86413",
          700: "#994814",
          800: "#7d3917",
          900: "#682f16",
        },
        earth: {
          50: "#f7f3ee",
          100: "#ede4d6",
          200: "#dac7ab",
          300: "#c4a47b",
          400: "#b08655",
          500: "#9a6e3c",
          600: "#7d5830",
          700: "#63442a",
          800: "#523828",
          900: "#463025",
        },
        dusk: {
          900: "#0f0d0a",
          800: "#1a1612",
          700: "#26201a",
          600: "#342c24",
          500: "#45392e",
        },
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease-out forwards",
        "fade-in": "fadeIn 0.4s ease-out forwards",
        "slide-in": "slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        shimmer: "shimmer 1.5s infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
