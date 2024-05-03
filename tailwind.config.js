const flowbite = require('flowbite-react/tailwind');
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/gradients.ts',
    flowbite.content()
  ],
  theme: {
    extend: {
      colors: {
        'dark-accent-1': '#111111',
        'dark-accent-2': '#333333',
        'dark-accent-3': '#444444',
        'dark-accent-5': '#888888',
            }
    }
  },
  plugins: [flowbite.plugin(), require('@tailwindcss/typography')]
};
