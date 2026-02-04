/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Claude-inspired palette - uses CSS variables for dynamic theming
                background: "rgb(var(--color-background) / <alpha-value>)",
                foreground: "rgb(var(--color-foreground) / <alpha-value>)",
                surface: "rgb(var(--color-surface) / <alpha-value>)",
                card: "rgb(var(--color-card) / <alpha-value>)",
                "card-foreground": "rgb(var(--color-foreground) / <alpha-value>)",

                // Brand colors (Claude-like orange/coral accent)
                primary: {
                    DEFAULT: "#d97706", // Warm amber/orange like Claude
                    foreground: "#ffffff",
                    50: "#fffbeb",
                    100: "#fef3c7",
                    500: "#d97706",
                    600: "#b45309",
                },

                // Secondary - neutral grays
                secondary: "rgb(var(--color-surface) / <alpha-value>)",
                "secondary-foreground": "rgb(var(--color-foreground) / <alpha-value>)",

                // Muted text
                muted: "rgb(var(--color-muted) / <alpha-value>)",
                "muted-foreground": "rgb(var(--color-muted) / <alpha-value>)",

                // Accent colors
                accent: {
                    DEFAULT: "#ea580c", // Orange
                    foreground: "#ffffff",
                },

                // Status colors
                destructive: "#ef4444",
                "destructive-foreground": "#ffffff",
                success: "#22c55e",
                warning: "#f59e0b",

                // Border and input
                border: "rgb(var(--color-border) / <alpha-value>)",
                input: "rgb(var(--color-surface) / <alpha-value>)",
                ring: "#d97706",
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Space Grotesk', 'system-ui', 'sans-serif'],
            },
            animation: {
                "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            }
        },
    },
    plugins: [],
}

