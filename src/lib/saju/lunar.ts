import lunarTable from "./data/lunar-table.json";
import { SajuError } from "./types";

/**
 * 음력 → 양력 변환.
 *
 * 표(lunar-table.json)는 1900~2100년 음력 월 길이를 담고 있고,
 * 기준점은 양력 1900-01-31 = 음력 1900-01-01 이다.
 * 윤달은 같은 월 번호를 한 번 더 세는 방식으로 처리한다.
 */

interface YearInfo {
  leap: number;
  days: number[];
  leapDays: number;
}

const YEARS = lunarTable.years as Record<string, YearInfo>;
const START = lunarTable.startYear;
const END = lunarTable.endYear;

/** 1900-01-31 의 UTC epoch day */
const BASE_UTC_DAYS = Math.floor(Date.UTC(1900, 0, 31) / 86_400_000);

export function isLeapMonthOf(year: number, month: number): boolean {
  return YEARS[String(year)]?.leap === month;
}

export function leapMonthOf(year: number): number {
  return YEARS[String(year)]?.leap ?? 0;
}

/** 음력 월의 일수 */
export function daysInLunarMonth(year: number, month: number, isLeap = false): number {
  const info = YEARS[String(year)];
  if (!info) {
    throw new SajuError("OUT_OF_RANGE", `음력 표 범위를 벗어났습니다 (${START}~${END}).`);
  }
  if (isLeap) {
    if (info.leap !== month) {
      throw new SajuError("INVALID_LUNAR", `${year}년 음력 ${month}월은 윤달이 아닙니다.`);
    }
    return info.leapDays;
  }
  return info.days[month - 1];
}

export interface SolarDate {
  year: number;
  month: number;
  day: number;
}

/** 음력 날짜를 양력 날짜로 변환한다. */
export function lunarToSolar(
  year: number,
  month: number,
  day: number,
  isLeapMonth = false,
): SolarDate {
  if (year < START || year > END) {
    throw new SajuError("OUT_OF_RANGE", `음력 변환은 ${START}~${END}년까지 지원합니다.`);
  }
  if (month < 1 || month > 12) {
    throw new SajuError("INVALID_LUNAR", "음력 월은 1~12 사이여야 합니다.");
  }
  const info = YEARS[String(year)];
  if (isLeapMonth && info.leap !== month) {
    throw new SajuError(
      "INVALID_LUNAR",
      `${year}년 음력에는 ${month}월 윤달이 없습니다. (${info.leap ? `${info.leap}월 윤달` : "윤달 없음"})`,
    );
  }
  const maxDay = isLeapMonth ? info.leapDays : info.days[month - 1];
  if (day < 1 || day > maxDay) {
    throw new SajuError("INVALID_LUNAR", `${year}년 음력 ${month}월은 ${maxDay}일까지입니다.`);
  }

  let offset = 0;
  for (let y = START; y < year; y += 1) {
    const infoY = YEARS[String(y)];
    offset += infoY.days.reduce((a, b) => a + b, 0) + infoY.leapDays;
  }
  for (let m = 1; m < month; m += 1) {
    offset += info.days[m - 1];
    if (info.leap === m) offset += info.leapDays;
  }
  if (isLeapMonth) offset += info.days[month - 1];
  offset += day - 1;

  const d = new Date((BASE_UTC_DAYS + offset) * 86_400_000);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}
