/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./portfolio.config.ts"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'rgb(var(--bg-primary) / <alpha-value>)',
          surface: 'rgb(var(--bg-surface) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
        },
        fg: {
          primary: 'rgb(var(--fg-primary) / <alpha-value>)',
          secondary: 'rgb(var(--fg-secondary) / <alpha-value>)',
          muted: 'rgb(var(--fg-muted) / <alpha-value>)',
        },
        accent: {
          bg: 'rgb(var(--accent-bg) / <alpha-value>)',
          fg: 'rgb(var(--accent-fg) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover) / <alpha-value>)',
        },
        border: {
          default: 'rgb(var(--border-default) / <alpha-value>)',
          strong: 'rgb(var(--border-strong) / <alpha-value>)',
          light: '#e4e4e7',
          dark: '#27272a',
        },
        status: {
          error: 'rgb(var(--status-error) / <alpha-value>)',
          disabled: 'rgb(var(--status-disabled) / <alpha-value>)',
        },
        background: {
          light: '#ffffff',
          dark: '#09090b',
        },
        surface: {
          light: '#f4f4f5',
          dark: '#18181b',
        },
      }
    },
  },
  plugins: [],
}
