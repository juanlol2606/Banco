/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      colors: {
        // Base surfaces
        canvas:  '#080c14',
        surface: { DEFAULT: '#0e1420', 1: '#0e1420', 2: '#131929', 3: '#182030', 4: '#1d2638' },
        border:  { DEFAULT: '#1e2a3a', strong: '#263347' },
        // Brand accent
        accent: {
          DEFAULT: '#3b82f6',
          dim:     '#1d4ed8',
          glow:    '#60a5fa',
          subtle:  'rgba(59,130,246,0.08)',
          border:  'rgba(59,130,246,0.25)',
        },
        // Text
        text: {
          primary:   '#f1f5f9',
          secondary: '#94a3b8',
          muted:     '#4b6080',
          disabled:  '#2d3f52',
        },
        // Status
        success: { DEFAULT: '#10b981', dim: '#064e3b', text: '#34d399' },
        warning: { DEFAULT: '#f59e0b', dim: '#451a03', text: '#fbbf24' },
        danger:  { DEFAULT: '#ef4444', dim: '#450a0a', text: '#f87171' },
        info:    { DEFAULT: '#3b82f6', dim: '#1e3a5f', text: '#60a5fa' },
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(59,130,246,0.15)',
        'card':      '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover':'0 4px 16px rgba(0,0,0,0.5)',
        'modal':     '0 25px 60px rgba(0,0,0,0.7)',
      },
      backgroundImage: {
        'gradient-surface': 'linear-gradient(135deg, #0e1420 0%, #111827 100%)',
        'gradient-accent':  'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up':     'fadeUp 0.2s ease-out',
        'fade-in':     'fadeIn 0.15s ease-out',
        'pulse-slow':  'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'shimmer':     'shimmer 1.6s infinite',
      },
      keyframes: {
        fadeUp:  { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
    },
  },
  plugins: [],
}
