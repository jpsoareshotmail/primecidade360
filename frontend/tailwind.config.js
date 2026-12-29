/** Azul institucional: base da identidade. As telas usam "primary" e "blue" para o mesmo tom. */
const azul = {
  50: '#f1f6fb', 100: '#dde9f4', 200: '#bcd3e8', 300: '#8fb4d6', 400: '#5a8fbf',
  500: '#3571a8', 600: '#24609a', 700: '#184e85', 800: '#123f6e', 900: '#0d2f54', 950: '#081f3a',
}
const verde = {
  50: '#f0f8f3', 100: '#dbeee2', 200: '#b8ddc6', 300: '#87c3a0', 400: '#4fa275',
  500: '#2f8757', 600: '#217246', 700: '#1a5c39', 800: '#174a2f', 900: '#133d28', 950: '#092216',
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: azul,
        blue: azul,
        secondary: verde,
        green: verde,
        // Tons decorativos antigos caem na mesma paleta, para o sistema ter uma cara só
        emerald: verde,
        teal: verde,
        indigo: azul,
        violet: azul,
        purple: azul,
        ouro: '#d9a514',
        // Texto secundário com contraste suficiente sobre branco (WCAG AA)
        slate: { 400: '#66758a' },
        'bg-page': '#f4f6f9',
      },
      fontFamily: {
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.375rem',
        xl: '0.375rem',
        '2xl': '0.5rem',
        '3xl': '0.5rem',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(13,47,84,0.06)',
        'card-hover': '0 2px 8px 0 rgba(13,47,84,0.12)',
      },
    },
  },
  plugins: [],
}
