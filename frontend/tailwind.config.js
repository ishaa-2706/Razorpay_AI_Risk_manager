/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        risk: {
          critical: "#EF4444",
          high: "#F97316",
          medium: "#EAB308",
          guarded: "#3B82F6",
          low: "#10B981",
        },
        navy: {
          950: "#0B0F17",
          900: "#111827",
          850: "#1E293B",
          800: "#1F2937",
          700: "#374151"
        }
      }
    },
  },
  plugins: [],
}
