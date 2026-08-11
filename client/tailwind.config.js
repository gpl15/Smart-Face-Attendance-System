/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: '#080B12',
          900: '#0A0E17',
          850: '#0F1420',
          800: '#141A28',
          700: '#1D2536',
        },
        mist: {
          50: '#F5F7FB',
          100: '#EDF0F7',
          200: '#DFE4F0',
        },
        scan: {
          cyan: '#22D3EE',
          blue: '#3B82F6',
          magenta: '#EC4899',
          green: '#22C55E',
          amber: '#F59E0B',
          red: '#EF4444',
        },
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        'scan-gradient': 'linear-gradient(135deg, #22D3EE 0%, #3B82F6 100%)',
        'scan-gradient-soft': 'linear-gradient(135deg, rgba(34,211,238,0.16) 0%, rgba(59,130,246,0.16) 100%)',
        'magenta-gradient': 'linear-gradient(135deg, #EC4899 0%, #3B82F6 100%)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(8, 11, 18, 0.10)',
        'glass-dark': '0 8px 32px rgba(0, 0, 0, 0.5)',
        'scan-glow': '0 0 24px rgba(34, 211, 238, 0.35)',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        popIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseRing: {
          '0%': { boxShadow: '0 0 0 0 rgba(34,211,238,0.45)' },
          '100%': { boxShadow: '0 0 0 14px rgba(34,211,238,0)' },
        },
      },
      animation: {
        scanline: 'scanline 2.2s linear infinite',
        popIn: 'popIn 0.25s ease-out',
        pulseRing: 'pulseRing 1.6s ease-out infinite',
      },
    },
  },
  plugins: [],
};
