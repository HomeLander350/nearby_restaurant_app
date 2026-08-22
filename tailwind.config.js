/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#F7FAF6',
        ink: '#1C2A21',
        primary: '#177C50',
        muted: '#77847C',
      },
    },
  },
  plugins: [],
};
