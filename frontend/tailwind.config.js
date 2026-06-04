/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        foreground: '#BAE8E8',
        card: '#BAE8E8',
        textMain: '#260C1A',
        brand: '#272343',
        brandHover: '#0077C0',
      },
      borderRadius: {
        DEFAULT: '8px',
        'sm': '4px',
        'md': '6x',
        'lg': '10px',
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      fontSize: {
        'sm': 'var(--font-size-sm)',
        'base': 'var(--font-size-base)',
        'lg': 'var(--font-size-lg)',
        'xl': 'var(--font-size-xl)',
      },
    },
  },
  plugins: [],
}
