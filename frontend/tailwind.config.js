/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        accent: {
          DEFAULT: '#01949a',
          hover: '#017a7f',
          mint: '#dbe8d8',
          'mint-hover': '#cde0c9',
          dark: '#2cc2c8',
        },
        surface: {
          light: '#ffffff',
          'light-bg': '#fafafa',
          'light-raised': '#f4f4f5',
          dark: '#19191b',
          'dark-deep': '#0f0f10',
          'dark-bg': '#141415',
          'dark-raised': '#232325',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.05)',
        popover: '0 8px 24px rgba(0, 0, 0, 0.06)',
        'popover-dark': '0 8px 24px rgba(0, 0, 0, 0.35)',
      },
      transitionTimingFunction: {
        ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
