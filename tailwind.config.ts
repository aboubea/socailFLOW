import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C5CE7',
          50: '#F1EFFD',
          100: '#E3DFFB',
          200: '#C7BFF7',
          300: '#AB9FF3',
          400: '#8F7FEF',
          500: '#6C5CE7',
          600: '#4A36DF',
          700: '#3722BE',
          800: '#2A1A92',
          900: '#1E1267',
        },
        accent: '#4A90E2',
        ink: '#0B0F1A',
        surface: {
          light: '#F9FAFB',
          card: '#FFFFFF',
          dark: '#111827',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        linkedin: '#0A66C2',
        instagram: '#E1306C',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      fontSize: {
        h1: ['32px', { lineHeight: '1.2', fontWeight: '700' }],
        h2: ['24px', { lineHeight: '1.25', fontWeight: '600' }],
        h3: ['18px', { lineHeight: '1.3', fontWeight: '600' }],
        body: ['14px', { lineHeight: '1.5' }],
        small: ['12px', { lineHeight: '1.4' }],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.06)',
        'soft-lg': '0 4px 12px rgba(16, 24, 40, 0.06), 0 2px 4px rgba(16, 24, 40, 0.04)',
        pop: '0 12px 32px rgba(108, 92, 231, 0.18)',
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
    },
  },
  plugins: [],
};

export default config;
