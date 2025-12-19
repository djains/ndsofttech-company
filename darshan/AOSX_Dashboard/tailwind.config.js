/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // This enables class-based dark mode
  theme: {
    extend: {
      colors: {
        sidebar: {
          bg: '#1a1d29',
          border: '#2a2d3a',
          text: '#8b8d97',
          active: '#4f46e5',
        },
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        }
      },
      boxShadow: {
        'glow': '0 0 0 3px rgba(59, 130, 246, 0.1)',
        'glow-purple': '0 0 0 3px rgba(79, 70, 229, 0.1)',
      }
    },
  },
  plugins: [],
  // Force include dark mode classes
  safelist: [
    // Base dark mode
    'dark',
    
    // Backgrounds
    'dark:bg-gray-900',
    'dark:bg-gray-800', 
    'dark:bg-gray-700',
    'dark:bg-gray-600',
    'dark:bg-gray-50',
    'dark:bg-blue-900/20',
    'dark:bg-red-900/20',
    'dark:bg-green-900/20',
    'dark:bg-green-900/30',
    'dark:bg-red-900/30',
    
    // Text colors
    'dark:text-white',
    'dark:text-gray-100',
    'dark:text-gray-200', 
    'dark:text-gray-300',
    'dark:text-gray-400',
    'dark:text-gray-500',
    'dark:text-green-100',
    'dark:text-green-200',
    'dark:text-green-400',
    'dark:text-red-400',
    'dark:text-blue-400',
    
    // Borders
    'dark:border-gray-700',
    'dark:border-gray-600',
    'dark:border-gray-500',
    'dark:border-green-500',
    'dark:border-green-800',
    'dark:border-red-800',
    
    // Hover states
    'dark:hover:bg-gray-700',
    'dark:hover:bg-gray-600',
    'dark:hover:bg-blue-900/20',
    'dark:hover:bg-red-900/20',
    'dark:hover:bg-green-900/30',
    'dark:hover:bg-red-900/30',
    'dark:hover:text-gray-300',
    'dark:hover:text-blue-400',
    'dark:hover:text-red-400',
    'dark:hover:border-gray-500',
    
    // Focus states
    'dark:focus:bg-gray-600',
    
    // Placeholder
    'dark:placeholder-gray-400',
    
    // Additional classes for complete coverage
    'dark:bg-white',
    'dark:bg-gray-50',
    'dark:shadow-lg',
    'dark:shadow-yellow-500/20',
    'dark:shadow-blue-500/20'
  ]
}

