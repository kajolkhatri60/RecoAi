/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          indigo: "#4f46e5",
          pink: "#ec4899",
          cyan: "#06b6d4",
          emerald: "#10b981",
          amber: "#f59e0b"
        }
      },
      boxShadow: {
        "soft-glow": "0 18px 60px rgba(15,23,42,0.9)",
        "brand-strong": "0 24px 80px rgba(79,70,229,0.95)"
      },
      borderRadius: {
        "3xl": "1.75rem"
      }
    }
  },
  plugins: []
};

