export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { g: { DEFAULT: '#47E0A0', d: '#EAF7F1', l: '#8EF5C8' }, earth: '#C9A26B', amber: { DEFAULT: '#F7C873' }, cream: '#07211C', sky: '#6FD6E8', coral: '#FF8F85' },
    fontFamily: { sans: ['Nunito', 'system-ui', 'sans-serif'] },
    borderRadius: { '2xl': '20px' },
    boxShadow: { soft: '0 10px 30px rgba(0,0,0,.35)' },
  } },
  plugins: [],
};
