/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        brand: "var(--color-brand)",
        accent: "var(--color-accent)",
        danger: "var(--color-danger)",
      },
      borderRadius: { card: "var(--radius-card)" },
      boxShadow: { card: "var(--shadow-card)" },
    },
  },
  plugins: [],
};
