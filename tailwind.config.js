/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          950: '#070a12',
          900: '#0c1020',
          850: '#111827',
          800: '#151d2e',
          700: '#1e293b',
        },
        accent: {
          cyan: '#22d3ee',
          violet: '#a78bfa',
          rose: '#fb7185',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      boxShadow: {
        glow: '0 0 80px -20px rgba(34, 211, 238, 0.35)',
        card: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(to bottom, rgba(7,10,18,0.2), rgba(7,10,18,0.95)), radial-gradient(circle at 50% 0%, rgba(34,211,238,0.12), transparent 55%)',
      },
    },
  },
  plugins: [],
}
