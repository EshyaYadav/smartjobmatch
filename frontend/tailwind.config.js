/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      colors: {
        ink: {
          DEFAULT: '#0a0a0b',
          50: '#f4f4f5',
          100: '#e4e4e7',
          200: '#c4c4ca',
          300: '#9898a3',
          400: '#6b6b7a',
          500: '#4a4a58',
          600: '#33333f',
          700: '#22222c',
          800: '#161620',
          900: '#0a0a0b',
        },
        signal: {
          green: '#16a34a',
          'green-dim': '#14532d',
          amber: '#d97706',
          'amber-dim': '#78350f',
          red: '#dc2626',
          'red-dim': '#7f1d1d',
        },
        accent: {
          DEFAULT: '#f59e0b',
          dim: '#92400e',
        },
        surface: {
          0: '#0a0a0b',
          1: '#111117',
          2: '#18181f',
          3: '#1f1f28',
          border: '#2a2a35',
        },
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      animation: {
        'slide-up': 'slideUp 0.2s ease-out',
        'fade-in': 'fadeIn 0.15s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
