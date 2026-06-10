/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-purple': '#5C3D8F',
        'brand-teal': '#1A8A72',
        'brand-amber': '#D97706',
        'brand-coral': '#E05252',
        'surface-0': '#F8F6FF',
        'surface-1': '#FFFFFF',
        'surface-2': '#EDE9F8',
        'text-primary': '#1A1A2E',
        'text-secondary': '#6B6B8A',
      },
      fontFamily: {
        display: ['Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        xl: '24px',
      },
    },
  },
  plugins: [],
}
