import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        homebase: {
          royal: "#1D4ED8",
          interactive: "#2563EB",
          tint: "#EFF6FF",
          surface: "#FFFFFF",
          text: "#0F172A",
          muted: "#475569",
          safe: "#10B981",
          transit: "#F59E0B",
          sos: "#DC2626",
        },
      },
    },
  },
  plugins: [],
};
export default config;
