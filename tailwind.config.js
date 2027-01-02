/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './school/**/*.html',
    './headteacher/**/*.html',
    './teacher/**/*.html',
    './bursar/**/*.html',
    './parent/**/*.html',
    './student/**/*.html',
    './src/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      // Same design tokens as Ziva People (assets/js/theme.js).
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#effaf8',
          100: '#d8f2ee',
          200: '#b0e4dc',
          300: '#7dcfc4',
          400: '#3fb1a4',
          500: '#17968a',
          600: '#0b7a70',
          700: '#0a625b',
          800: '#0c4e49',
          900: '#0d403d',
          950: '#162b39',
        },
        accent: {
          DEFAULT: '#effaf8',
          100: '#d8f2ee',
          200: '#b0e4dc',
        },
        ink: {
          950: '#162b39',
          900: '#162b39',
          800: '#213641',
          700: '#34464f',
          600: '#495a62',
          500: '#5f7077',
          400: '#5f7077',
          300: '#8a999e',
          200: '#cbd4d6',
        },
        surface: {
          DEFAULT: '#f6f8f8',
          card: '#ffffff',
          muted: '#eef2f2',
          border: '#e1e7e8',
        },
      },
      fontSize: {
        '2xs': ['12px', '16px'],
        xs: ['13px', '19px'],
        sm: ['14px', '21px'],
        base: ['16px', '24px'],
        lg: ['18px', '26px'],
        xl: ['20px', '28px'],
        '2xl': ['25px', '32px'],
        '3xl': ['31px', '38px'],
        '4xl': ['40px', '46px'],
      },
      fontWeight: {
        semibold: '500',
        bold: '600',
      },
      letterSpacing: {
        tight: '-0.02em',
      },
      boxShadow: {
        card: 'none',
        sm: '0 1px 2px rgb(22 43 57 / .06)',
        soft: '0 24px 60px -16px rgb(22 43 57 / .28)',
      },
      borderRadius: {
        lg: '8px',
        xl: '9px',
        '2xl': '14px',
      },
    },
  },
  plugins: [],
};
