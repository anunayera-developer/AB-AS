/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FFF9F5',
        'dusty-rose': '#D8A7A7',
        burgundy: '#681D32',
        champagne: '#C6A46C',
        blush: '#F8E6E8',
        midnight: '#101010',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        polaroid: '0 12px 32px -8px rgba(16, 16, 16, 0.14), 0 4px 12px -4px rgba(104, 29, 50, 0.08)',
        letter: '0 24px 60px -15px rgba(104, 29, 50, 0.22)',
      },
    },
  },
  plugins: [],
};
