import { addDays, dayGanzhiIndex } from "./dayPillar";
import type { SolarDate } from "./lunar";
import { findTermAfter, findTermBefore, lichunOf, type SolarTerm } from "./solarTerms";
import type { DayBoundary } from "./types";

export interface ClockInput {
  year: number;
  month: number;
  day: number;
  /** null 이면 태어난 시간 모름 → 정오 기준으로 계산 */
  hour: number | null;
  minute: number | null;
}

export interface FourPillarsResult {
  /** 60갑자 인덱스 */
  year: number;
  month: number;
  day: number;
  /** 시간 모름이면 null */
  hour: number | null;
  /** 계산에 쓴 벽시계 시각(KST epoch ms) */
  birthMs: number;
  /** 일주 판정에 쓴 날짜 (야자시설이면 다음 날) */
  dayDate: SolarDate;
  /** 월주 판정 근거가 된 절입 */
  term: SolarTerm;
  nextTerm: SolarTerm;
  /** 년주 기준 연도 (입춘 이전이면 전년) */
  yearSourceYear: number;
  /** 정오 기준으로 계산했는지 여부 */
  timeAssumedNoon: boolean;
}

export function wallTimeMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): number {
  return Date.UTC(year, month - 1, day, hour, minute);
}

/** 시각 → 시지 인덱스 (자=0 ... 해=11). 23시는 자시. */
export function hourBranchIndex(hour: number): number {
  if (hour === 23) return 0;
  return Math.floor((hour + 1) / 2) % 12;
}

/**
 * 사주 네 기둥을 계산한다.
 *
 * - 년주: 입춘 입절 시각 기준
 * - 월주: 12절(節) 입절 시각 기준, 월간은 오호둔법(五虎遁)
 * - 일주: 율리우스일 기준 일진, 자정(또는 야자시설 23:00)에 교체
 * - 시주: 시지 + 오鼠둔법(五鼠遁)
 */
export function computeFourPillars(
  clock: ClockInput,
  dayBoundary: DayBoundary = "midnight",
): FourPillarsResult {
  const timeAssumedNoon = clock.hour === null;
  const hour = clock.hour ?? 12;
  const minute = clock.minute ?? 0;
  const birthMs = wallTimeMs(clock.year, clock.month, clock.day, hour, minute);

  // 1) 년주 — 입춘 기준
  const lichun = lichunOf(clock.year);
  const yearSourceYear = birthMs >= lichun.ms ? clock.year : clock.year - 1;
  const yearIndex = (((yearSourceYear - 4) % 60) + 60) % 60;

  // 2) 월주 — 직전 절입
  const term = findTermBefore(birthMs);
  const nextTerm = findTermAfter(birthMs);
  const monthOrderFromIn = (term.branch - 2 + 12) % 12; // 인월=0
  const yearStem = yearIndex % 10;
  const monthStem = ((yearStem % 5) * 2 + 2 + monthOrderFromIn) % 10;
  const monthIndex = findGanzhiIndex(monthStem, term.branch);

  // 3) 일주 — 자정 경계 또는 야자시설(23:00) 경계
  let dayDate: SolarDate = { year: clock.year, month: clock.month, day: clock.day };
  if (dayBoundary === "jasi" && hour >= 23) {
    dayDate = addDays(dayDate, 1);
  }
  const dayIndex = dayGanzhiIndex(dayDate.year, dayDate.month, dayDate.day);

  // 4) 시주 — 오서둔법
  let hourIndex: number | null = null;
  if (!timeAssumedNoon) {
    const branch = hourBranchIndex(hour);
    const dayStem = dayIndex % 10;
    const hourStem = ((dayStem % 5) * 2 + branch) % 10;
    hourIndex = findGanzhiIndex(hourStem, branch);
  }

  return {
    year: yearIndex,
    month: monthIndex,
    day: dayIndex,
    hour: hourIndex,
    birthMs,
    dayDate,
    term,
    nextTerm,
    yearSourceYear,
    timeAssumedNoon,
  };
}

/** 간지(천간 인덱스, 지지 인덱스) → 60갑자 인덱스 */
export function findGanzhiIndex(stem: number, branch: number): number {
  for (let i = 0; i < 60; i += 1) {
    if (i % 10 === ((stem % 10) + 10) % 10 && i % 12 === ((branch % 12) + 12) % 12) return i;
  }
  throw new Error(`간지 조합 불가: stem=${stem}, branch=${branch}`);
}

/**
 * 진태양시 보정.
 * 표준시(동경 135도)와 출생지 경도의 차이 + 균시차(Equation of Time)를 적용한다.
 * 균시차는 NOAA 근사식(연중 일수 기반)으로 오차 ±1분 수준.
 */
export function toTrueSolarClock(
  clock: ClockInput,
  longitude: number,
): ClockInput & { correctionMinutes: number } {
  const hour = clock.hour ?? 12;
  const minute = clock.minute ?? 0;
  const base = wallTimeMs(clock.year, clock.month, clock.day, hour, minute);
  const startOfYear = Date.UTC(clock.year, 0, 1);
  const dayOfYear = Math.floor((base - startOfYear) / 86_400_000) + 1;
  const b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const longitudeCorrection = (longitude - 135) * 4;
  const correctionMinutes = Math.round(eot + longitudeCorrection);

  const adjusted = new Date(base + correctionMinutes * 60_000);
  return {
    year: adjusted.getUTCFullYear(),
    month: adjusted.getUTCMonth() + 1,
    day: adjusted.getUTCDate(),
    hour: clock.hour === null ? null : adjusted.getUTCHours(),
    minute: clock.hour === null ? null : adjusted.getUTCMinutes(),
    correctionMinutes,
  };
}
