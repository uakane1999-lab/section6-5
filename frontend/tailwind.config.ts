import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)',    'system-ui', 'sans-serif'],
      },
      colors: {
        gold:    '#c9a84c',
        'gold-light': '#e8c96e',
        'gold-dim':   '#7a6230',
        ink:     '#0a0a0a',
        smoke:   '#e8e0d0',
        ash:     '#6b6460',
        charcoal: '#1a1a1a',
      },
    },
  },
  plugins: [],
};

export default config;
