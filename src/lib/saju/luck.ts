import { STEMS } from "./constants";
import { branchWithTenGod, stemWithTenGod } from "./tenGods";
import type { Gender, LuckCycle, LuckResult, StemInfo } from "./types";
import type { SolarTerm } from "./solarTerms";

export function ganzhiParts(index: number) {
  return { stem: index % 10, branch: index % 12 };
}

export function ganjiText(index: number): string {
  return `${STEMS[index % 10].ko}${["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"][index % 12]}`;
}

/**
 * 대운(大運) 계산.
 *
 * - 순행/역행: 년간이 양(甲·丙·戊·庚·壬)이고 남자이거나, 년간이 음이고 여자이면 순행.
 * - 대운수: 출생 시각에서 다음 절(순행) 또는 직전 절(역행)까지의 시간을 3일=1년으로 환산.
 */
export function buildLuck(args: {
  gender: Gender;
  yearGanzhiIndex: number;
  birthMs: number;
  birthYear: number;
  monthGanzhiIndex: number;
  term: SolarTerm;
  nextTerm: SolarTerm;
  dayStemIndex: number;
}): LuckResult {
  const yearStem: StemInfo = STEMS[args.yearGanzhiIndex % 10];
  const forward =
    (yearStem.yang && args.gender === "male") || (!yearStem.yang && args.gender === "female");

  const diffMs = forward ? args.nextTerm.ms - args.birthMs : args.birthMs - args.term.ms;
  const daysFromBirth = Math.round((diffMs / 86_400_000) * 100) / 100;
  const yearsExact = daysFromBirth / 3;

  const startAgeExact = Math.round(yearsExact * 10) / 10;
  const startAge = Math.max(1, Math.round(yearsExact));

  const step = forward ? 1 : -1;
  const cycles: LuckCycle[] = [];
  for (let i = 0; i < 10; i += 1) {
    const index = (((args.monthGanzhiIndex + step * (i + 1)) % 60) + 60) % 60;
    const { stem, branch } = ganzhiParts(index);
    cycles.push({
      index: i + 1,
      startAge: startAge + i * 10,
      startYear: args.birthYear + startAge + i * 10,
      ganji: ganjiText(index),
      ganjiHanja: `${STEMS[stem].hanja}${["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"][branch]}`,
      stem: stemWithTenGod(stem, args.dayStemIndex),
      branch: branchWithTenGod(branch, args.dayStemIndex),
    });
  }

  return {
    direction: forward ? "순행" : "역행",
    startAgeExact,
    startAge,
    basis: {
      term: `${args.nextTerm.name}/${args.term.name}`,
      time: forward
        ? formatTermTime(args.nextTerm)
        : formatTermTime(args.term),
      daysFromBirth,
    },
    cycles,
  };
}

function formatTermTime(term: SolarTerm): string {
  const d = new Date(term.ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(
    d.getUTCHours(),
  )}:${pad(d.getUTCMinutes())}`;
}
