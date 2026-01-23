/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './*.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      // Breakpoints mobile-first otimizados
      screens: {
        'xs': '375px',  // iPhone SE, pequenos
        'sm': '640px',  // Tablets pequenos
        'md': '768px',  // Tablets
        'lg': '1024px', // Desktop
      },
    },
  },
  // Remove classes não usadas em produção
  future: {
    hoverOnlyWhenSupported: true, // Só aplica hover se dispositivo suportar
  },
  plugins: [],
}
