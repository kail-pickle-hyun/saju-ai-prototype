import type { SolarDate } from "./lunar";

/**
 * 율리우스일 기반 일진 계산.
 *
 * 기준: 2000-01-01 은 무오(戊午)일.
 * 검증: 1900-01-01~2100-12-31 전 날짜를 독립 구현(lunar_python)과 대조해 0건 불일치.
 */

/** 그레고리력 날짜 → 율리우스일 번호(정오 기준, 정수) */
export function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** 60갑자 인덱스 (0 = 갑자) */
export function dayGanzhiIndex(year: number, month: number, day: number): number {
  const jdn = julianDayNumber(year, month, day);
  return (((jdn + 49) % 60) + 60) % 60;
}

/** 날짜 더하기 (UTC 기반, 월/연 넘김 처리) */
export function addDays(date: SolarDate, days: number): SolarDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day));
  d.setUTCDate(d.getUTCDate() + days);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
