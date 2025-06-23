/** @type {import('tailwindcss').Config} */
import { heroui } from "@heroui/react";
import typography from "@tailwindcss/typography";

export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        'background-subtle': 'hsl(var(--background-subtle))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // v0 specific grays
        gray: {
          100: 'hsl(var(--gray-100))',
          200: 'hsl(var(--gray-200))',
          300: 'hsl(var(--gray-300))',
          400: 'hsl(var(--gray-400))',
          500: 'hsl(var(--gray-500))',
          600: 'hsl(var(--gray-600))',
          700: 'hsl(var(--gray-700))',
          800: 'hsl(var(--gray-800))',
          900: 'hsl(var(--gray-900))',
        },
        // v0 alpha colors
        'alpha-200': 'rgba(var(--alpha-200))',
        'alpha-300': 'rgba(var(--alpha-300))',
        'alpha-400': 'rgba(var(--alpha-400))',
      },
      borderRadius: {
        lg: `var(--radius)`,
        md: `calc(var(--radius) - 2px)`,
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        'geist-sans': ['var(--font-geist-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'geist-mono': ['var(--font-geist-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
      },
      boxShadow: {
        'v0': '0 2px 2px 0 rgba(0,0,0,0.04), 0 8px 8px -8px rgba(0,0,0,0.04)',
        'v0-medium': '0px 2px 2px rgba(0,0,0,0.32), 0px 8px 8px -8px rgba(0,0,0,0.16)',
        'v0-large': '0px 2px 2px rgba(0,0,0,0.04), 0px 8px 16px -4px rgba(0,0,0,0.04)',
      },
      animation: {
        'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  darkMode: "class",
  plugins: [
    heroui(),
    typography,
    // Custom plugin for v0 utilities
    function({ addUtilities }) {
      addUtilities({
        '.material-medium': {
          '@apply bg-background border border-border rounded-lg shadow-v0': {},
        },
        '.v0-button': {
          '@apply inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap text-nowrap border font-medium outline-none ring-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:ring-0': {},
        },
        '.v0-button-ghost': {
          '@apply hover:bg-alpha-200 focus-visible:bg-alpha-200 border-transparent bg-transparent hover:border-transparent focus:border-transparent focus-visible:border-transparent disabled:border-transparent disabled:bg-transparent disabled:text-gray-400': {},
        },
        '.v0-panel': {
          '@apply bg-background border border-border rounded-lg shadow-v0': {},
        },
        '.v0-header': {
          '@apply flex h-9 w-full shrink-0 items-center justify-between gap-2 px-2 bg-muted border-b border-border': {},
        },
        '.v0-tab': {
          '@apply h-7 max-w-56 select-none whitespace-nowrap rounded-md px-2 text-sm font-medium transition-all hover:bg-alpha-200': {},
        },
        '.v0-tab-active': {
          '@apply bg-alpha-200 text-gray-900': {},
        },
        '.v0-tab-inactive': {
          '@apply bg-transparent text-gray-500': {},
        },
      })
    }
  ],
};