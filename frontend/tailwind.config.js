/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        surface: {
          dark:    '#0D1B2A',
          card:    '#1B263B',
          hover:   '#2A3B52',
          header:  '#162032',
          nav:     '#0F2537',
          deeper:  '#111D2D',
        },
        accent: {
          DEFAULT: '#5BC0BE',
          light:   '#7DD4D2',
          pale:    '#A8E6E4',
        },
        text: {
          primary:   '#E0E1DD',
          secondary: '#778DA9',
          muted:     '#415A77',
          deep:      '#344E6A',
        }
      }
    }
  },
  plugins: []
}
