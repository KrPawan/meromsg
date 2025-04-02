/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        // Or if using `src` directory:
        "./src/**/*.{js,ts,jsx,tsx,mdx}",
        "./node_modules/flowbite/**/*.js", // Add this line to include Flowbite components
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: "#f5f3ff",
                    100: "#ede9fe",
                    200: "#ddd6fe",
                    300: "#c4b5fd",
                    400: "#a78bfa",
                    500: "#8b5cf6", // Main primary color (Purple)
                    600: "#7c3aed",
                    700: "#6d28d9",
                    800: "#5b21b6",
                    900: "#4c1d95",
                    // Dark mode shades (using `DEFAULT` for primary dark color)
                    DEFAULT: "#7e22ce", // Main purple in dark mode
                    dark: {
                        50: "#ede9fe",
                        100: "#c4b5fd",
                        200: "#a78bfa",
                        300: "#7e22ce",
                        400: "#6b21a8",
                        500: "#581c87",
                        600: "#4c1d95",
                        700: "#3b0764",
                        800: "#29045a",
                        900: "#1e034a",
                    },
                },
            }
        },
    },
    plugins: [
        require('flowbite/plugin'), // Add Flowbite plugin
    ],
};