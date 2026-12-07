import type { Element } from "@/lib/saju/types";

/**
 * 오행 색 — 새 토큰(한지 톤)에 맞춘 값.
 * solid: 흰 글자를 얹는 배지 배경(대비 4.5:1 이상)
 * soft: 옅은 바탕
 * text: 흰 바탕 위 글자색(큰 활자 기준)
 */
export const ELEMENT_TONE: Record<Element, { solid: string; soft: string; text: string }> = {
  목: { solid: "#2F674A", soft: "#EAF2EC", text: "#3B7A57" },
  화: { solid: "#A93226", soft: "#F9E9E6", text: "#C0392B" },
  토: { solid: "#7A5B51", soft: "#F0EAE7", text: "#8D6E63" },
  금: { solid: "#5C707B", soft: "#EDF1F3", text: "#78909C" },
  수: { solid: "#1F6288", soft: "#E8F1F7", text: "#2980B9" },
};
