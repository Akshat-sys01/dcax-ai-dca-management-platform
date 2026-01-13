/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // DCAx Design System - Aligned with Reference
                primary: {
                    DEFAULT: "#4A1D96",  // Deep Purple (Primary brand)
                    50: "#F5F3FF",
                    100: "#EDE9FE",
                    200: "#DDD6FE",
                    300: "#C4B5FD",
                    400: "#A78BFA",
                    500: "#8B5CF6",
                    600: "#7C3AED",
                    700: "#6D28D9",
                    800: "#5B21B6",
                    900: "#4A1D96",
                },
                accent: {
                    DEFAULT: "#FF6200",  // FedEx Orange
                    50: "#FFF7ED",
                    100: "#FFEDD5",
                    200: "#FED7AA",
                    300: "#FDBA74",
                    400: "#FB923C",
                    500: "#F97316",
                    600: "#EA580C",
                    700: "#FF6200",
                },
                // Neutral greys
                surface: {
                    DEFAULT: "#FAFAFA",   // Page background
                    card: "#FFFFFF",       // Card background
                    border: "#E5E7EB",     // Soft borders
                    divider: "#F3F4F6",    // Dividers
                },
                text: {
                    primary: "#111827",    // Headings, dark charcoal
                    secondary: "#4B5563",  // Body text
                    muted: "#9CA3AF",      // Muted metadata
                    inverse: "#FFFFFF",    // White text on dark bg
                },
                // Status colors
                status: {
                    success: "#10B981",
                    warning: "#F59E0B",
                    danger: "#EF4444",
                    info: "#3B82F6",
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
            },
            fontSize: {
                'kpi': ['2.25rem', { lineHeight: '2.5rem', fontWeight: '700' }],
                'page-title': ['1.875rem', { lineHeight: '2.25rem', fontWeight: '700' }],
                'section-title': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
            },
            borderRadius: {
                'card': '0.75rem',
            },
            boxShadow: {
                'card': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
                'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
            }
        },
    },
    plugins: [],
}
