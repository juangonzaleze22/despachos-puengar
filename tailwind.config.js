import flowbitePlugin from 'flowbite/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}",
    "./node_modules/flowbite/**/*.js"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        'title': ['Montserrat', 'sans-serif'],
        'body': ['Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fffdf3',
          100: '#fff7d1',
          200: '#ffeca0',
          300: '#ffe16f',
          400: '#ffd43f',
          500: '#ffcb11',
          600: '#e6b400',
          700: '#b38700',
          800: '#805f00',
          900: '#5c4400',
          950: '#332500',
        },
        app: {
          bgLight: '#fffdf6',
          bgDark: '#020617',
          panelLight: '#ffffff',
          panelDark: '#0f172a',
          mutedLight: '#faf4dd',
          mutedDark: '#1e293b',
          borderLight: '#d1d5db',
          borderDark: '#334155',
        },
      },
      boxShadow: {
        panel: '0 20px 45px -24px rgba(15, 23, 42, 0.35)',
        glow: '0 16px 40px -24px rgba(255, 203, 17, 0.5)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [
    flowbitePlugin,
  ],
}
