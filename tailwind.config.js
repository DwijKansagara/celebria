/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        botanical: {
          50: '#f8faf7',
          100: '#eef3eb',
          200: '#dce6d7',
          300: '#c0d3b8',
          400: '#9cb991',
          500: '#7a9e6d',
          600: '#5e8052',
          700: '#4a6541',
          800: '#3c5235',
          900: '#32442d',
          950: '#182415',
        },
        obsidian: {
          800: '#121619',
          850: '#0d1114',
          900: '#080a0c',
          950: '#040506',
        },
        velvet: {
          rose: '#9f1239',
          crimson: '#881337',
          plum: '#581c87',
        },
        alabaster: {
          50: '#faf9f6',
          100: '#f4f3ee',
          200: '#e8e6df',
          300: '#d6d3c8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Cinzel', 'Playfair Display', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
        md: '12px',
        xl: '24px',
      },
      animation: {
        'breathe-slow': 'breathe 8s ease-in-out infinite',
        'fade-in': 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1) translateY(0px)' },
          '50%': { transform: 'scale(1.025) translateY(-6px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
