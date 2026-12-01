import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#B31200',
          hover: '#990F00',
          bright: '#E11900',
          soft: '#FFF4F2',
          border: '#F7C9C2',
        },
        surface: {
          bg: '#F4F6F9',
          card: '#FFFFFF',
          muted: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(15, 23, 42, 0.05), 0 1px 3px rgba(15, 23, 42, 0.04)',
        elevated: '0 12px 30px -8px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
