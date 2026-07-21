import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: ["var(--font-display)", "Georgia", "serif"],
        serif: ["Georgia", "'Times New Roman'", "ui-serif", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        smc: {
          // Canvas / surfaces — lighter navy for readability, still clearly navy
          canvas: "#132A52",
          canvasDeep: "#0D2044",
          surface: "#20406E",
          surfaceRaised: "#294D80",
          surfaceMuted: "#1A3560",
          // Lines — stronger so cards/borders separate from the background
          line: "rgba(238, 242, 250, 0.14)",
          lineStrong: "rgba(238, 242, 250, 0.26)",
          lineGold: "rgba(224, 183, 94, 0.32)",
          lineGoldStrong: "rgba(224, 183, 94, 0.52)",
          // Cream text — brighter for contrast
          cream: "#F8F5EE",
          creamMuted: "rgba(248, 245, 238, 0.88)",
          creamFaint: "rgba(248, 245, 238, 0.66)",
          creamDim: "rgba(248, 245, 238, 0.48)",
          // Gold — brightened so it stays legible as an accent, not low-contrast text
          gold: "#E0B75E",
          goldBright: "#F0CD82",
          goldDeep: "#B8912F",
          goldSoft: "rgba(224, 183, 94, 0.14)",
          goldGlow: "rgba(224, 183, 94, 0.30)",
          // Heritage navy (used in shield + buttons)
          brand: "#0B1F3A",
          brandDeep: "#071632",
          // Status colors
          confHigh: "#7AD7A5",
          confMed: "#D4AF5C",
          confLow: "#E8B86B",
          confEsc: "#E58A7E",
          // Legacy aliases retained for compatibility
          ink: "#0F172A",
          steel: "#1F2937",
          slate: "#334155",
          fog: "#F8FAFC",
          brandSoft: "#1B355C",
          goldSoftHex: "#F3E8C9",
          accent: "#D4AF5C",
          accentSoft: "#F3E8C9",
        },
      },
      boxShadow: {
        panel: "0 1px 0 rgba(212,175,92,0.06), 0 24px 60px -20px rgba(0,0,0,0.5)",
        panelHover:
          "0 1px 0 rgba(212,175,92,0.10), 0 30px 70px -20px rgba(0,0,0,0.6)",
        innerGold: "inset 0 1px 0 rgba(212,175,92,0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
