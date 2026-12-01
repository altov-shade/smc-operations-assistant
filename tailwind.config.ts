import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        cond: ["var(--font-cond)", "var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        // Lanyard shell
        navy: {
          950: "#071632",
          900: "#0B1F3A",
          800: "#13294A",
          700: "#1C355C",
          600: "#2A4570",
        },
        gold: {
          DEFAULT: "#E0B75E",
          bright: "#F0CD82",
          ink: "#7A5A10", // gold for text on light surfaces
          wash: "#FBF4E2",
        },
        // Text on the navy shell
        shell: {
          text: "#FFFFFF",
          soft: "#C3CEDF",
          mute: "#93A3BC",
          line: "rgba(255,255,255,0.12)",
        },
        // Laminate working surfaces
        ground: "#EDF0F4",
        panel: "#FFFFFF",
        tint: "#F5F7FA",
        line: {
          DEFAULT: "#D6DCE5",
          soft: "#E7EBF0",
          strong: "#B9C3D1",
        },
        ink: {
          DEFAULT: "#0F1B2D",
          2: "#36465F",
          3: "#56667F",
        },
        // Access zones (marks only, never text)
        zone: {
          ops: "#B8860B",
          wx: "#2569B8",
          crd: "#BF4420",
          fan: "#1E9A88",
        },
        // Confidence / status (always with icon + label)
        conf: {
          high: "#1F7A4D",
          highWash: "#E6F4EC",
          med: "#7A5A10",
          medWash: "#FBF4E2",
          low: "#9A4A07",
          lowWash: "#FDF0E1",
          esc: "#B42318",
          escWash: "#FDECEA",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,31,58,0.06), 0 6px 18px -10px rgba(11,31,58,0.22)",
        lift: "0 2px 4px rgba(11,31,58,0.08), 0 14px 32px -14px rgba(11,31,58,0.32)",
        bar: "0 -1px 0 rgba(11,31,58,0.06), 0 -8px 20px -14px rgba(11,31,58,0.3)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
