/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Enables class-based dark mode toggling (.dark)
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          lightBg: '#0A051B',    // Vibrant deep purple background
          lightCard: '#1A0E38',  // Purple tinted card
          lightBorder: 'rgba(139, 92, 246, 0.25)', // Purple border
          darkBg: '#06020E',     // Ultra deep obsidian purple
          darkCard: '#150A2E',   // Dark card
          darkBorder: 'rgba(139, 92, 246, 0.35)',
          
          primary: '#8B5CF6',    // Violet-500
          primaryHover: '#7C3AED',
          secondary: '#6366F1',  // Indigo-500
          success: '#22C55E',    // Green-500
          warning: '#F59E0B',    // Amber-500
          danger: '#EF4444',     // Red-500
          
          textPrimaryLight: '#F8FAFC', // Crisp white text
          textSecondaryLight: '#C4B5FD', // Soft purple text
          textPrimaryDark: '#F8FAFC', // Slate-50 text
          textSecondaryDark: '#C4B5FD', // Soft purple text
        },
        quest: {
          bg: '#080D20',
          bgSecondary: '#0D1630',
          card: '#111D38',
          cardHover: '#162344',
          border: 'rgba(139, 92, 246, 0.22)',
          borderHover: 'rgba(167, 139, 250, 0.5)',
          primary: '#8B5CF6',
          brightViolet: '#A78BFA',
          cyan: '#38BDF8',
          success: '#34D399',
          gold: '#FBBF24',
          textPrimary: '#F8FAFC',
          textSecondary: '#A6B3D1'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card-soft': '0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 8px -1px rgba(15, 23, 42, 0.02)',
        'card-hover': '0 12px 30px -4px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.03)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      }
    },
  },
  plugins: [],
}
