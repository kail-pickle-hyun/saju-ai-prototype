import { BRANCH_SEED_INFO, CONTROLS, GENERATES, STEMS } from "./constants";
import type { BranchInfo, StemInfo, TenGod } from "./types";

/** 일간(dayStem) 기준으로 다른 천간의 십성을 구한다. */
export function tenGodOf(dayStemIndex: number, otherStemIndex: number): TenGod {
  const me = STEMS[dayStemIndex];
  const other = STEMS[otherStemIndex];
  const samePolarity = me.yang === other.yang;

  if (other.element === me.element) return samePolarity ? "비견" : "겁재";
  if (GENERATES[me.element] === other.element) return samePolarity ? "식신" : "상관";
  if (CONTROLS[me.element] === other.element) return samePolarity ? "편재" : "정재";
  if (CONTROLS[other.element] === me.element) return samePolarity ? "편관" : "정관";
  // 나를 생하는 오행
  return samePolarity ? "편인" : "정인";
}

export function stemWithTenGod(stemIndex: number, dayStemIndex: number): StemInfo & { tenGod: TenGod } {
  return { ...STEMS[stemIndex], tenGod: tenGodOf(dayStemIndex, stemIndex) };
}

/**
 * 지지 정보를 만든다. 지지의 대표 십성은 정기(마지막 지장간) 기준으로 계산한다.
 * (한국 만세력 실무에서 가장 널리 쓰이는 방식)
 */
export function branchWithTenGod(branchIndex: number, dayStemIndex: number): BranchInfo & { tenGod: TenGod } {
  const seed = BRANCH_SEED_INFO[branchIndex];
  const hidden = seed.hidden.map((h) => {
    const stem = STEMS[h.stem];
    return {
      ko: stem.ko,
      hanja: stem.hanja,
      tenGod: tenGodOf(dayStemIndex, h.stem),
      weight: h.weight,
    };
  });
  const main = hidden[hidden.length - 1];
  return {
    ko: seed.ko,
    hanja: seed.hanja,
    element: seed.element,
    yang: seed.yang,
    animal: seed.animal,
    hidden,
    tenGod: main.tenGod,
  };
}

/** 십성 → 오행 그룹 (비겁/식상/재성/관성/인성) */
export type TenGodGroup = "비겁" | "식상" | "재성" | "관성" | "인성";

export const TEN_GOD_GROUP: Record<TenGod, TenGodGroup> = {
  비견: "비겁",
  겁재: "비겁",
  식신: "식상",
  상관: "식상",
  편재: "재성",
  정재: "재성",
  편관: "관성",
  정관: "관성",
  편인: "인성",
  정인: "인성",
};

export const TEN_GOD_MEANING: Record<TenGodGroup, string> = {
  비겁: "나와 같은 편 — 자아·추진력·동료",
  식상: "내가 내보내는 것 — 표현·재능·결과물",
  재성: "내가 다루는 것 — 돈·현실·인연",
  관성: "나를 다스리는 것 — 직장·규율·책임",
  인성: "나를 돕는 것 — 배움·보호·윗사람",
};
