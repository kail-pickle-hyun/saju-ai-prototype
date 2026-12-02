import table from "./data/solar-terms.json";
import { SajuError } from "./types";

/**
 * 24절기 중 12절(節) 입절 시각 표.
 *
 * 절기 시각은 태양의 황경으로 정해지므로 매년 값이 다르다. 이 프로젝트는
 * 1899~2101년 12절 입절 시각(한국표준시, 분 단위)을 미리 계산해 표로 두고
 * 조회한다. 표를 쓰는 이유와 생성·검증 방법은 docs/ENGINE.md 참고.
 */

export interface SolarTerm {
  year: number;
  /** 표 안에서의 순서 (0=소한 ... 11=대설) */
  index: number;
  name: string;
  /** 이 절이 시작하는 월지 (子=0 ... 亥=11) */
  branch: number;
  /** 벽시계(KST) 기준 epoch ms — Date.UTC(y, m-1, d, h, mi) */
  ms: number;
}

export const TERM_NAMES = [
  "소한",
  "입춘",
  "경칩",
  "청명",
  "입하",
  "망종",
  "소서",
  "입추",
  "백로",
  "한로",
  "입동",
  "대설",
] as const;

export const TERM_BRANCH = table.termBranch as number[];
export const TERM_START_YEAR = table.startYear;
export const TERM_END_YEAR = table.endYear;

const TERMS_BY_YEAR = new Map<number, SolarTerm[]>();

function buildYear(year: number): SolarTerm[] {
  const rows = (table.terms as Record<string, number[][]>)[String(year)];
  if (!rows) {
    throw new SajuError(
      "OUT_OF_RANGE",
      `지원 범위를 벗어난 연도입니다 (${TERM_START_YEAR}~${TERM_END_YEAR}).`,
    );
  }
  return rows.map((row, index) => {
    const [month, day, hour, minute] = row;
    return {
      year,
      index,
      name: TERM_NAMES[index],
      branch: TERM_BRANCH[index],
      ms: Date.UTC(year, month - 1, day, hour, minute),
    };
  });
}

export function termsOfYear(year: number): SolarTerm[] {
  let cached = TERMS_BY_YEAR.get(year);
  if (!cached) {
    cached = buildYear(year);
    TERMS_BY_YEAR.set(year, cached);
  }
  return cached;
}

/** 벽시계 ms → KST 날짜 조각 */
export function wallTimeToParts(ms: number) {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

export function formatWallTime(ms: number): string {
  const p = wallTimeToParts(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}`;
}

/** 특정 연도의 특정 절기 (테스트·검증용) */
export function termOf(year: number, name: (typeof TERM_NAMES)[number]): SolarTerm {
  const term = termsOfYear(year).find((t) => t.name === name);
  if (!term) throw new SajuError("NO_TERM", `${year}년 ${name} 절기를 찾지 못했습니다.`);
  return term;
}

/** 주어진 시각 이전(같은 시각 포함)의 마지막 절 */
export function findTermBefore(ms: number): SolarTerm {
  const { year } = wallTimeToParts(ms);
  for (let y = year; y >= year - 3; y -= 1) {
    if (y < TERM_START_YEAR || y > TERM_END_YEAR) continue;
    const terms = termsOfYear(y);
    let found: SolarTerm | null = null;
    for (const term of terms) {
      if (term.ms <= ms) found = term;
      else break;
    }
    if (found) return found;
  }
  throw new SajuError(
    "OUT_OF_RANGE",
    `절기 표 범위를 벗어난 날짜입니다 (${TERM_START_YEAR}~${TERM_END_YEAR}).`,
  );
}

/** 주어진 시각 이후의 첫 절 */
export function findTermAfter(ms: number): SolarTerm {
  const { year } = wallTimeToParts(ms);
  for (let y = year; y <= year + 3; y += 1) {
    if (y < TERM_START_YEAR || y > TERM_END_YEAR) continue;
    for (const term of termsOfYear(y)) {
      if (term.ms > ms) return term;
    }
  }
  throw new SajuError(
    "OUT_OF_RANGE",
    `절기 표 범위를 벗어난 날짜입니다 (${TERM_START_YEAR}~${TERM_END_YEAR}).`,
  );
}

/** 입춘 시각 (년주 판정 기준) */
export function lichunOf(year: number): SolarTerm {
  return termOf(year, "입춘");
}
