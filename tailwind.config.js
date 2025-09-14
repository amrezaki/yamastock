/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#7c3aed', // Violet (personnalisé)
        secondary: '#fbbf24', // Jaune
      },
      borderRadius: {
        xl: '1rem',
      },
    },
  },
  plugins: [],
};
