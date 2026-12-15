/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#07111f', 900: '#0b1728', 850: '#101f33', 800: '#14243a' },
        accent: { 300: '#7dd3fc', 400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7' }
      },
      boxShadow: {
        panel: '0 18px 50px rgba(0,0,0,.22)',
        glow: '0 0 32px rgba(14,165,233,.13)'
      },
      borderRadius: { '2xl': '1.125rem' }
    }
  },
  plugins: []
}
