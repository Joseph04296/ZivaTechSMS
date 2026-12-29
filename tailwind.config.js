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
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        accent: {
          DEFAULT: '#FFF3F4',
          100: '#FFE5E8',
          200: '#FFC9D0',
        },
        ink: {
          950: '#202C4B',
          900: '#202C4B',
          700: '#515B73',
          500: '#6C7590',
          300: '#A8B0C3',
        },
        surface: {
          DEFAULT: '#FAFAFC',
          card: '#FFFFFF',
          muted: '#F3F4F8',
          border: '#E6E8F0',
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(32, 44, 75, 0.04), 0 6px 16px rgba(32, 44, 75, 0.04)',
        soft: '0 8px 24px rgba(32, 44, 75, 0.10)',
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.125rem',
      }
    },
  },
  plugins: [],
};
