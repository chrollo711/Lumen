/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0b',
        panel: '#111114',
        panel2: '#16161a',
        border: '#23232a',
        muted: '#8a8a93',
        text: '#ededf0',
        brand: {
          DEFAULT: '#7c5cff',
          soft: '#a48bff',
        },
        success: '#22c55e',
        danger: '#ef4444',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
