import forms from '@tailwindcss/forms'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#005838',
          dark: '#00472d',
          light: '#0a6c47',
          soft: '#e8f3ee',
          accent: '#f9f5f0'
        },
        surface: '#f2f3f5',
        ink: '#111827'
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'sans-serif'
        ]
      },
      boxShadow: {
        soft: '0 24px 60px -36px rgba(0, 88, 56, 0.45)'
      }
    }
  },
  plugins: [forms]
}
