// Tailwind CSS theme colors aur Poppins font setup karta hai
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#C2185B',
        'primary-light': '#FCE4EC',
        background: '#FFFBFC',
        text: '#2D1B2E',
        muted: '#8A7A8C',
        success: '#4CAF7A',
        warning: '#F59E0B',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(45, 27, 46, 0.06)',
      },
    },
  },
  plugins: [],
};
