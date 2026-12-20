/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        popover: '0 12px 40px -8px rgb(15 23 42 / 0.22)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'hero-slide-up': {
          from: { opacity: '0', transform: 'translateY(40px) scale(0.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'hero-fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px 0 rgba(16, 185, 129, 0.3)' },
          '50%': { boxShadow: '0 0 40px 0 rgba(16, 185, 129, 0.6)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.45s ease-out both',
        'scale-in': 'scale-in 0.2s ease-out both',
        float: 'float 7s ease-in-out infinite',
        'hero-slide-up': 'hero-slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both',
        'hero-fade-in': 'hero-fade-in 1s ease-out 0.3s both',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
