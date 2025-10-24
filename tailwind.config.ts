import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        night: '#0f172a',
        accent: '#2563eb',
        safe: '#22c55e',
        danger: '#ef4444',
      },
    },
  },
  plugins: [],
};

export default config;
