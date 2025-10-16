/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ['Inter', 'ui-sans-serif', 'system-ui'],
    },
    extend: {
      colors: {
        "blue-hero": "#2563eb",       // Bleu principal Figma (hero, boutons)
        "yellow-btn": "#ffe585",      // Jaune bouton/section spéciale
        "footer": "#181e29",          // Footer bleu foncé
        "gray-bg": "#f8fafc",         // Fond général très clair
        // Secteurs/tags, match Figma
        "tag-ia": "#e0e7ff",
        "tag-fintech": "#bbf7d0",
        "tag-ecommerce": "#ede9fe",
        "tag-tourisme": "#ffedd5",
        "ia": "#2563eb",
        "fintech": "#22c55e",
        "ecommerce": "#8b5cf6",
        "tourisme": "#fb923c"
      },
      boxShadow: {
        'card': '0 2px 32px 0 rgba(31, 38, 135, 0.10)',
      },
      borderRadius: {
        'xl': '1.25rem',
        '2xl': '2rem',
      }
    },
  },
  plugins: [],
}
