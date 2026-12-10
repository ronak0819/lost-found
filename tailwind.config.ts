import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#14213D", soft: "#3B4A6B", mute: "#6B7894" },
        paper: { DEFAULT: "#EEF1F4", deep: "#E1E6EC", card: "#FBFCFD" },
        hivis: { DEFAULT: "#F5A524", deep: "#C77F05", wash: "#FDF0D6" },
        sea: { DEFAULT: "#0E9F6E", deep: "#08704D", wash: "#D9F3E8" },
        cobalt: { DEFAULT: "#2E5BFF", deep: "#1E3FC0", wash: "#E3E9FF" },
        alarm: { DEFAULT: "#D7263D", wash: "#FBE3E6" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        tag: "0 1px 0 rgba(20,33,61,.08), 0 8px 24px -12px rgba(20,33,61,.35)",
      },
    },
  },
  plugins: [],
};
export default config;
