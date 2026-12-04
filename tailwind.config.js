/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F2E8D8', ivory: '#FBF6EC', walnut: '#3A2E36',
        olive: '#5E5062', rose: '#E8B7AA', gold: '#B69A69', charcoal: '#241C2A', med: '#7DA39B', medDeep: '#477069', medLight: '#A9CBC3', goldDeep: '#76602F', lilac: '#B9A3CF', lilacDeep: '#6F5E86', roseDeep: '#8F635F',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Amiri', 'serif'],
        arabic: ['Amiri', '"Noto Naskh Arabic"', 'serif'],
        hand: ['"Aref Ruqaa"', 'Amiri', 'serif'],
        script: ['"Pinyon Script"', '"Cormorant Garamond"', 'cursive'],
      },
    },
  },
  plugins: [],
}
