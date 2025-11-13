/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'icu-blue': '#0A2463',
        'alert-yellow': '#FFC107',
        'alert-orange': '#FF9800',
        'alert-red': '#F44336',
        'glucose-green': '#4CAF50',
        'lactate-purple': '#9C27B0',
      },
    },
  },
  plugins: [],
}

