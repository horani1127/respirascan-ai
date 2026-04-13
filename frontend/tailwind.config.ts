import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f4f7f4",
        ink: "#16322d",
        mist: "#dbe8e1",
        accent: "#188f7c",
        accentDark: "#0d5b4e",
        warning: "#b45309",
        danger: "#b42318",
      },
      boxShadow: {
        halo: "0 20px 80px rgba(13, 91, 78, 0.14)",
      },
      backgroundImage: {
        "mesh-radial":
          "radial-gradient(circle at top left, rgba(24,143,124,0.15), transparent 34%), radial-gradient(circle at bottom right, rgba(22,50,45,0.14), transparent 38%)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;
