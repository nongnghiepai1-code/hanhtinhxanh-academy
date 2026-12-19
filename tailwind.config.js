export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { g: { DEFAULT: '#2E7D32', d: '#1B5E20', l: '#8BC34A' }, earth: '#6D4C41', amber: { DEFAULT: '#F9A825' }, cream: '#FFF8E1', sky: '#4FC3F7', coral: '#E57373' },
    fontFamily: { sans: ['"Be Vietnam Pro"', 'Nunito', 'system-ui', 'sans-serif'] },
    borderRadius: { '2xl': '20px' },
    boxShadow: { soft: '0 8px 24px rgba(27,94,32,.14)' },
  } },
  plugins: [],
};
