import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        /** 종이 바탕 */
        bg: "#F9F8F3",
        surface: "#FFFFFF",
        surfaceSub: "#F2F0E9",
        paper: "#FFFDF9",
        /** 선 */
        line: "#E5E2D9",
        lineStrong: "#C8C3B5",
        /** 글자 */
        ink: "#22221F",
        inkSub: "#66635B",
        inkMuted: "#99958C",
        /** 옥색(주색) — 신뢰·만세력 */
        jade: "#2C5E55",
        jadeSoft: "#EBF2F0",
        /** 주홍(강조) — 인장·경고 */
        clay: "#A64B2A",
        claySoft: "#F8ECE8",
        /** 오행 */
        wood: "#3B7A57",
        fire: "#C0392B",
        earth: "#8D6E63",
        metal: "#78909C",
        water: "#2980B9",
      },
      fontFamily: {
        sans: [
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Malgun Gothic",
          "Noto Sans KR",
          "sans-serif",
        ],
      },
      borderRadius: {
        tile: "6px",
        card: "12px",
        panel: "20px",
      },
      boxShadow: {
        soft: "0 4px 20px rgba(0, 0, 0, 0.05)",
        paper: "0 8px 24px rgba(0, 0, 0, 0.03)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.9s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.9s ease-out both",
        shimmer: "shimmer 1.8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
