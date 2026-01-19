/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-deep': '#0a0a0b',
        'bg-surface': '#111113',
        'bg-elevated': '#18181b',
        'bg-hover': '#1f1f23',
        'border': '#27272a',
        'border-subtle': '#1e1e21',
        'text-primary': '#fafafa',
        'text-secondary': '#a1a1aa',
        'text-muted': '#71717a',
        'accent': '#f97316',
        'accent-dim': '#c2410c',
      },
      fontFamily: {
        'sans': ['Instrument Sans', 'system-ui', 'sans-serif'],
        'serif': ['Newsreader', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
