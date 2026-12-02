import { NAYIN, STEMS, BRANCH_SEED_INFO, DAY_MASTER_TRAITS } from "./constants";
import { buildElementDistribution, buildStrength, type CharPair } from "./elements";
import { computeFourPillars, toTrueSolarClock, wallTimeMs, type ClockInput } from "./fourPillars";
import { lunarToSolar } from "./lunar";
import { buildLuck, ganzhiParts, ganjiText } from "./luck";
import { formatWallTime, findTermBefore, lichunOf } from "./solarTerms";
import { branchWithTenGod, stemWithTenGod } from "./tenGods";
import {
  SajuError,
  type BirthInput,
  type DayBoundary,
  type PillarView,
  type SajuChart,
  type SajuRequest,
  type Theme,
} from "./types";

export * from "./types";
export { STEMS } from "./constants";
export { ELEMENTS, ELEMENT_COLOR, ELEMENT_HANJA, DAY_MASTER_TRAITS, HOUR_BRANCH_LABELS } from "./constants";
export { TEN_GOD_GROUP, TEN_GOD_MEANING } from "./tenGods";
export { HOUR_LABEL_FROM_BRANCH, HOUR_RANGE_FROM_BRANCH, ELEMENT_TRAIT } from "./labels";

const BRANCH_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

/** 오늘 날짜(KST) */
export function todayKst(now = new Date()): { year: number; month: number; day: number } {
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  return {
    year: kst.getUTCFullYear(),
    month: kst.getUTCMonth() + 1,
    day: kst.getUTCDate(),
  };
}

function assertValidSolarDate(year: number, month: number, day: number) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new SajuError("INVALID_DATE", "생년월일을 숫자로 입력해 주세요.");
  }
  if (year < 1900 || year > 2100) {
    throw new SajuError("OUT_OF_RANGE", "생년월일은 1900~2100년 사이만 지원합니다.");
  }
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() + 1 !== month || d.getUTCDate() !== day) {
    throw new SajuError("INVALID_DATE", "존재하지 않는 날짜입니다.");
  }
}

export function calculateSaju(request: SajuRequest): SajuChart {
  const { birth, gender } = request;
  const dayBoundary: DayBoundary = request.dayBoundary ?? "midnight";
  const theme: Theme = request.theme ?? "종합";
  if (gender !== "male" && gender !== "female") {
    throw new SajuError("INVALID_GENDER", "성별을 선택해 주세요.");
  }
  if (!birth) throw new SajuError("INVALID_BIRTH", "생년월일을 입력해 주세요.");

  const notes: string[] = [];
  let solarDate = { year: birth.year, month: birth.month, day: birth.day };
  let conversionNote: string | undefined;

  if (birth.calendar === "lunar") {
    solarDate = lunarToSolar(birth.year, birth.month, birth.day, Boolean(birth.isLeapMonth));
    conversionNote = `음력 ${birth.year}-${pad(birth.month)}-${pad(birth.day)}${
      birth.isLeapMonth ? " (윤달)" : ""
    } → 양력 ${solarDate.year}-${pad(solarDate.month)}-${pad(solarDate.day)} 로 변환해 계산했습니다.`;
    notes.push(conversionNote);
  }
  assertValidSolarDate(solarDate.year, solarDate.month, solarDate.day);

  const hourUnknown = birth.hourUnknown === true || birth.hour === undefined || birth.hour === null;
  const hour = hourUnknown ? null : Number(birth.hour);
  const minute = hourUnknown ? null : Number(birth.minute ?? 0);
  if (!hourUnknown && (hour! < 0 || hour! > 23)) {
    throw new SajuError("INVALID_TIME", "태어난 시간은 0~23시 사이여야 합니다.");
  }

  let clock: ClockInput = {
    year: solarDate.year,
    month: solarDate.month,
    day: solarDate.day,
    hour,
    minute,
  };

  // 진태양시 보정 (선택)
  if (request.useTrueSolarTime) {
    const longitude = request.longitude ?? 127.0; // 서울
    const adjusted = toTrueSolarClock(clock, longitude);
    if (hour !== null) {
      notes.push(
        `진태양시 보정 ${adjusted.correctionMinutes >= 0 ? "+" : ""}${adjusted.correctionMinutes}분 적용 (경도 ${longitude}°, 균시차 포함).`,
      );
    }
    clock = {
      year: adjusted.year,
      month: adjusted.month,
      day: adjusted.day,
      hour: adjusted.hour,
      minute: adjusted.minute,
    };
  }

  const pillars = computeFourPillars(clock, dayBoundary);
  const dayStemIndex = pillars.day % 10;

  if (pillars.timeAssumedNoon) {
    notes.push("태어난 시간을 몰라 정오(12:00) 기준으로 년·월·일주를 계산하고, 시주는 제외했습니다.");
  }
  if (dayBoundary === "jasi" && hour !== null && hour >= 23) {
    notes.push("야자시설을 적용해 23시 이후 출생은 다음 날 일주로 계산했습니다.");
  }

  // 절입 경계에 가까우면 안내
  const sixHours = 6 * 3600 * 1000;
  if (Math.abs(pillars.birthMs - pillars.term.ms) <= sixHours) {
    notes.push(
      `출생 시각이 ${pillars.term.name} 입절(${formatWallTime(pillars.term.ms)})과 가까워, 실제 태어난 시각에 따라 월주가 달라질 수 있습니다.`,
    );
  }
  const lichun = lichunOf(clock.year);
  if (Math.abs(pillars.birthMs - lichun.ms) <= sixHours) {
    notes.push(
      `출생 시각이 입춘(${formatWallTime(lichun.ms)})과 가까워, 실제 태어난 시각에 따라 년주가 달라질 수 있습니다.`,
    );
  }
  if (!hourUnknown && Math.abs(pillars.birthMs - pillars.nextTerm.ms) <= sixHours) {
    notes.push(`다음 절입(${pillars.nextTerm.name} ${formatWallTime(pillars.nextTerm.ms)})과도 가깝습니다.`);
  }

  const yearPillar = pillarView("년주", pillars.year, dayStemIndex, false);
  const monthPillar = pillarView("월주", pillars.month, dayStemIndex, false);
  const dayPillar = pillarView("일주", pillars.day, dayStemIndex, true);
  const hourPillar =
    pillars.hour === null ? null : pillarView("시주", pillars.hour, dayStemIndex, false);

  const pairs: CharPair[] = [
    { stem: pillars.year % 10, branch: pillars.year % 12 },
    { stem: pillars.month % 10, branch: pillars.month % 12 },
    { stem: pillars.day % 10, branch: pillars.day % 12 },
  ];
  if (pillars.hour !== null) pairs.push({ stem: pillars.hour % 10, branch: pillars.hour % 12 });

  const elements = buildElementDistribution(pairs);
  const strength = buildStrength(pairs, elements, dayStemIndex, pillars.month % 12);

  const luck = buildLuck({
    gender,
    yearGanzhiIndex: pillars.year,
    birthMs: pillars.birthMs,
    birthYear: clock.year,
    monthGanzhiIndex: pillars.month,
    term: pillars.term,
    nextTerm: pillars.nextTerm,
    dayStemIndex,
  });

  // 세운(올해)
  const today = todayKst();
  const todayMs = wallTimeMs(today.year, today.month, today.day, 12, 0);
  const thisYearGanzhi = todayMs >= lichunOf(today.year).ms ? today.year : today.year - 1;
  const currentYearIndex = (((thisYearGanzhi - 4) % 60) + 60) % 60;

  const dayMaster = STEMS[dayStemIndex];
  const trait = DAY_MASTER_TRAITS[dayMaster.ko] ?? { keyword: "", summary: "" };

  const solarText = `${solarDate.year}-${pad(solarDate.month)}-${pad(solarDate.day)} ${
    hour === null ? "시간 모름" : `${pad(hour)}:${pad(minute ?? 0)}`
  }`;

  return {
    name: request.name?.trim() || "당신",
    gender,
    theme,
    solar: {
      ...solarDate,
      hour,
      minute,
      text: solarText,
      conversionNote,
    },
    notes,
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    dayMaster: {
      stem: dayMaster,
      element: dayMaster.element,
      description: trait.summary,
    },
    elements,
    strength,
    luck,
    currentYear: {
      year: thisYearGanzhi,
      ganji: ganjiText(currentYearIndex),
      ganjiHanja: `${STEMS[currentYearIndex % 10].hanja}${BRANCH_HANJA[currentYearIndex % 12]}`,
      stem: stemWithTenGod(currentYearIndex % 10, dayStemIndex),
      branch: branchWithTenGod(currentYearIndex % 12, dayStemIndex),
    },
    term: {
      name: pillars.term.name,
      time: formatWallTime(pillars.term.ms),
      nextName: pillars.nextTerm.name,
      nextTime: formatWallTime(pillars.nextTerm.ms),
    },
  };
}

function pillarView(
  label: PillarView["label"],
  index: number,
  dayStemIndex: number,
  isDayMaster: boolean,
): PillarView {
  const stemIdx = index % 10;
  const branchIdx = index % 12;
  const stem = stemWithTenGod(stemIdx, dayStemIndex);
  const branch = branchWithTenGod(branchIdx, dayStemIndex);
  return {
    label,
    stem,
    branch,
    ganji: ganjiText(index),
    ganjiHanja: `${STEMS[stemIdx].hanja}${BRANCH_SEED_INFO[branchIdx].hanja}`,
    nayin: NAYIN[Math.floor(index / 2)],
    isDayMaster,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** 폼 입력 문자열을 안전하게 숫자로 바꾼다 */
export function toNumber(value: unknown, fallback = NaN): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return fallback;
}

/** BirthInput 기본 검증 (API 라우트용) */
export function normalizeBirthInput(raw: Partial<BirthInput>): BirthInput {
  if (!raw || raw.year === undefined) {
    throw new SajuError("INVALID_BIRTH", "생년월일을 입력해 주세요.");
  }
  return {
    calendar: raw.calendar === "lunar" ? "lunar" : "solar",
    year: toNumber(raw.year),
    month: toNumber(raw.month),
    day: toNumber(raw.day),
    isLeapMonth: Boolean(raw.isLeapMonth),
    hour: raw.hour === undefined || raw.hour === null || raw.hourUnknown ? undefined : toNumber(raw.hour),
    minute: raw.minute === undefined || raw.minute === null ? undefined : toNumber(raw.minute),
    hourUnknown: Boolean(raw.hourUnknown),
  };
}


