/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Backgrounds
        'bg-primary': '#0f172a',
        'bg-card': '#1e1b4b',
        'bg-modal': '#1e293b',
        'bg-surface': '#0d1117',
        // Highlights
        'accent-green': '#22c55e',
        'accent-yellow': '#eab308',
        'accent-green-light': '#4ade80',
        'accent-yellow-light': '#fde047',
        // Text
        'text-primary': '#f1f5f9',
        'text-secondary': '#94a3b8',
        'text-muted': '#475569',
        // Borders
        'border-subtle': '#334155',
        'border-accent': '#312e81',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'countdown': 'countdown 1s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 8px 40px rgba(34, 197, 94, 0.15)',
        'modal': '0 25px 80px rgba(0, 0, 0, 0.7)',
        'glow-green': '0 0 20px rgba(34, 197, 94, 0.3)',
        'glow-yellow': '0 0 20px rgba(234, 179, 8, 0.3)',
      },
    },
  },
  plugins: [],
};
