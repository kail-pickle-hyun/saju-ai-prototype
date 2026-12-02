import { BRANCH_SEED_INFO, ELEMENTS, STEMS, GENERATES } from "./constants";
import type { Element, ElementDistribution, StrengthResult } from "./types";

const emptyRecord = (): Record<Element, number> => ({ 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 });

export interface CharPair {
  stem: number;
  branch: number;
}

/**
 * 오행 분포.
 * - counts/ratio: 천간 4자 + 지지 4자(대표 오행) = 8글자 기준
 * - weighted: 지장간까지 가중치로 나눈 점수 (합계 8.0)
 */
export function buildElementDistribution(pairs: CharPair[]): ElementDistribution {
  const counts = emptyRecord();
  const weighted = emptyRecord();

  for (const pair of pairs) {
    const stem = STEMS[pair.stem];
    counts[stem.element] += 1;
    weighted[stem.element] += 1;

    const seed = BRANCH_SEED_INFO[pair.branch];
    counts[seed.element] += 1;
    for (const hidden of seed.hidden) {
      weighted[STEMS[hidden.stem].element] += hidden.weight;
    }
  }

  const total = pairs.length * 2;
  const ratio = emptyRecord();
  for (const el of ELEMENTS) ratio[el] = Math.round((counts[el] / total) * 1000) / 10;

  const missing = ELEMENTS.filter((el) => counts[el] === 0);
  const sorted = [...ELEMENTS].sort((a, b) => weighted[b] - weighted[a]);
  const dominant = sorted[0];
  const weakest = sorted[sorted.length - 1];

  for (const el of ELEMENTS) weighted[el] = Math.round(weighted[el] * 100) / 100;

  return { counts, ratio, weighted, missing, dominant, weakest };
}

/**
 * 신강/신약 참고 지수.
 *
 * 정밀 용신 산출이 아니라 상담용 요약을 만들기 위한 휴리스틱이다.
 * 비겁(같은 오행) + 인성(나를 생하는 오행)의 비중을 100점 만점으로 환산하고,
 * 월지(월령)가 나를 도우면 가점한다.
 */
export function buildStrength(
  pairs: CharPair[],
  distribution: ElementDistribution,
  dayMasterStem: number,
  monthBranch: number,
): StrengthResult {
  const me = STEMS[dayMasterStem].element;
  const resource = (Object.keys(GENERATES) as Element[]).find((el) => GENERATES[el] === me)!;

  const support = distribution.weighted[me] + distribution.weighted[resource];
  const total = ELEMENTS.reduce((acc, el) => acc + distribution.weighted[el], 0) || 8;

  const monthSeed = BRANCH_SEED_INFO[monthBranch];
  const monthHelps = monthSeed.element === me || GENERATES[monthSeed.element] === me;
  const score = Math.max(
    0,
    Math.min(100, Math.round((support / total) * 100 + (monthHelps ? 5 : -5))),
  );

  const label: StrengthResult["label"] = score >= 55 ? "신강" : score <= 45 ? "신약" : "중화";

  const detailByLabel: Record<StrengthResult["label"], string> = {
    신강:
      "나를 돕는 기운(비겁·인성)이 두터워 자기 중심이 단단한 편입니다. 밀어붙이는 힘이 좋은 대신, 고집으로 흐르지 않도록 쓰는 자리(식상·재성)를 정해두면 좋습니다.",
    중화:
      "돕는 기운과 쓰는 기운이 균형을 이룹니다. 상황에 따라 유연하게 힘을 배분할 수 있어, 어떤 환경에서도 자기 페이스를 찾기 쉬운 구조입니다.",
    신약:
      "나를 쓰는 기운(식상·재성·관성)이 많아 주변과 일에 에너지를 많이 내주는 편입니다. 내 편(비겁·인성)을 가까이 두고 회복 시간을 확보하는 것이 오래 가는 비결입니다.",
  };

  return {
    score,
    label,
    supportRatio: Math.round((support / total) * 1000) / 10,
    detail: detailByLabel[label],
  };
}
