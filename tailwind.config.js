/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'seismic-bg': '#0A1628',
        'seismic-bg-secondary': '#0F1F3A',
        'seismic-bg-card': '#142544',
        'seismic-border': '#1E3A5F',
        'seismic-blue': '#3B82F6',
        'seismic-cyan': '#06B6D4',
        'seismic-green': '#48BB78',
        'seismic-orange': '#F6AD55',
        'seismic-red': '#E53E3E',
        'seismic-purple': '#8B5CF6',
        'seismic-text': '#E2E8F0',
        'seismic-text-muted': '#94A3B8',
        'seismic-text-dim': '#64748B',
      },
      fontFamily: {
        'mono': ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        'sans': ['"Noto Sans SC"', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'blink': 'blink 1s step-end infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(59, 130, 246, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.8), 0 0 30px rgba(59, 130, 246, 0.4)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      boxShadow: {
        'glow-blue': '0 0 15px rgba(59, 130, 246, 0.5)',
        'glow-red': '0 0 15px rgba(229, 62, 62, 0.5)',
        'glow-green': '0 0 15px rgba(72, 187, 120, 0.5)',
        'glow-orange': '0 0 15px rgba(246, 173, 85, 0.5)',
        'inner-glow': 'inset 0 0 20px rgba(59, 130, 246, 0.1)',
      },
    },
  },
  plugins: [],
};
