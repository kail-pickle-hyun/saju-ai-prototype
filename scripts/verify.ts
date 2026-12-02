/**
 * 사주 엔진 자기검증 (npm run verify)
 *
 * 1) 절기 표가 한국천문연구원(KASI) 발표값과 분 단위로 맞는지
 * 2) 음력 → 양력 변환 기준값
 * 3) lunar_python 기준값 fixture 60건에 대한 사주 네 기둥 일치
 * 4) 내부 불변식 (오행 합계, 대운 방향/순서, 납음)
 *
 * 결과는 콘솔에 요약하고, scripts/out/ts-results.json 에 상세 결과를 남겨
 * verify_saju.py 가 파이썬 구현과 교차 비교할 수 있게 한다.
 */
import fs from "node:fs";
import path from "node:path";
import { calculateSaju, type SajuChart } from "../src/lib/saju";
import { termOf } from "../src/lib/saju/solarTerms";
import { lunarToSolar } from "../src/lib/saju/lunar";
import { julianDayNumber, dayGanzhiIndex } from "../src/lib/saju/dayPillar";
import { STEMS, NAYIN } from "../src/lib/saju/constants";
import { tenGodOf } from "../src/lib/saju/tenGods";

type CheckResult = { group: string; name: string; ok: boolean; detail: string };

const results: CheckResult[] = [];
const fail = (group: string, name: string, detail: string) =>
  results.push({ group, name, ok: false, detail });
const pass = (group: string, name: string, detail = "") =>
  results.push({ group, name, ok: true, detail });

function check(group: string, name: string, actual: unknown, expected: unknown) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) pass(group, name, a);
  else fail(group, name, `기대 ${e} / 실제 ${a}`);
}

const root = path.resolve(__dirname, "..");
const fixturePath = path.join(root, "scripts/fixtures/saju-cases.json");

// ---------------------------------------------------------------- 1) 절기 시각
const TERM_REFERENCES: Array<{
  year: number;
  name: "소한" | "입춘" | "경칩" | "청명" | "입하" | "망종" | "소서" | "입추" | "백로" | "한로" | "입동" | "대설";
  kst: string;
  source: string;
}> = [
  { year: 2026, name: "소한", kst: "2026-01-05 17:23", source: "KASI 2026 달력자료" },
  { year: 2026, name: "입춘", kst: "2026-02-04 05:02", source: "KASI 2026 달력자료" },
  { year: 2026, name: "경칩", kst: "2026-03-05 22:59", source: "KASI 2026 달력자료" },
  { year: 2026, name: "청명", kst: "2026-04-05 03:40", source: "KASI 2026 달력자료" },
  { year: 2026, name: "입하", kst: "2026-05-05 20:49", source: "KASI 2026 달력자료" },
  { year: 2026, name: "망종", kst: "2026-06-06 00:48", source: "KASI 2026 달력자료" },
  { year: 2026, name: "소서", kst: "2026-07-07 10:57", source: "KASI 2026 달력자료" },
  { year: 2026, name: "입추", kst: "2026-08-07 20:43", source: "KASI 2026 달력자료" },
  { year: 2026, name: "백로", kst: "2026-09-07 23:41", source: "KASI 2026 달력자료" },
  { year: 2026, name: "한로", kst: "2026-10-08 15:29", source: "KASI 2026 달력자료" },
  { year: 2026, name: "입동", kst: "2026-11-07 18:52", source: "KASI 2026 달력자료" },
  { year: 2026, name: "대설", kst: "2026-12-07 11:53", source: "KASI 2026 달력자료" },
  { year: 2025, name: "소한", kst: "2025-01-05 11:33", source: "KASI 2025 달력자료" },
  { year: 2025, name: "입춘", kst: "2025-02-03 23:10", source: "KASI 2025 달력자료" },
  { year: 2025, name: "경칩", kst: "2025-03-05 17:07", source: "KASI 2025 달력자료" },
  { year: 2024, name: "입춘", kst: "2024-02-04 17:27", source: "KASI 2024 달력자료" },
  { year: 1996, name: "입춘", kst: "1996-02-04 22:08", source: "lunar_python(寿星天文历) +1시간" },
];

for (const ref of TERM_REFERENCES) {
  const term = termOf(ref.year, ref.name);
  const d = new Date(term.ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  const actual = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(
    d.getUTCHours(),
  )}:${pad(d.getUTCMinutes())}`;
  check(`절기(${ref.source})`, `${ref.year} ${ref.name}`, actual, ref.kst);
}

// ------------------------------------------------------- 2) 음력 → 양력 변환
const LUNAR_CASES: Array<{ y: number; m: number; d: number; leap: boolean; expected: string }> = [
  { y: 1996, m: 8, d: 29, leap: false, expected: "1996-10-11" },
  { y: 2023, m: 2, d: 1, leap: true, expected: "2023-03-22" },
  { y: 2000, m: 1, d: 1, leap: false, expected: "2000-02-05" },
  { y: 1984, m: 1, d: 1, leap: false, expected: "1984-02-02" },
  { y: 2026, m: 10, d: 24, leap: false, expected: "2026-12-02" },
];
for (const c of LUNAR_CASES) {
  const s = lunarToSolar(c.y, c.m, c.d, c.leap);
  const actual = `${s.year}-${String(s.month).padStart(2, "0")}-${String(s.day).padStart(2, "0")}`;
  check("음력→양력", `${c.y}-${c.m}-${c.d}${c.leap ? "(윤)" : ""}`, actual, c.expected);
}

// ------------------------------------------------------- 3) fixture 기둥 비교
interface FixtureCase {
  id: string;
  note: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: "female" | "male";
  dayBoundary: "midnight" | "jasi";
  expected: { year: string; month: string; day: string; hour: string };
}

const fixtures = JSON.parse(fs.readFileSync(fixturePath, "utf-8")) as {
  cases: FixtureCase[];
  source: string;
};

const dump: Array<Record<string, unknown>> = [];

for (const c of fixtures.cases) {
  let chart: SajuChart;
  try {
    chart = calculateSaju({
      name: "테스트",
      gender: c.gender,
      dayBoundary: c.dayBoundary,
      birth: {
        calendar: "solar",
        year: c.year,
        month: c.month,
        day: c.day,
        hour: c.hour,
        minute: c.minute,
      },
    });
  } catch (error) {
    fail("사주 기둥", c.id, `계산 실패: ${(error as Error).message}`);
    continue;
  }
  const actual = {
    year: chart.pillars.year.ganjiHanja,
    month: chart.pillars.month.ganjiHanja,
    day: chart.pillars.day.ganjiHanja,
    hour: chart.pillars.hour?.ganjiHanja ?? "",
  };
  const korean = {
    year: chart.pillars.year.ganji,
    month: chart.pillars.month.ganji,
    day: chart.pillars.day.ganji,
    hour: chart.pillars.hour?.ganji ?? "-",
  };
  const okAll =
    actual.year === c.expected.year &&
    actual.month === c.expected.month &&
    actual.day === c.expected.day &&
    actual.hour === c.expected.hour;
  if (okAll) pass("사주 기둥", `${c.id} ${c.year}-${String(c.month).padStart(2, "0")}-${String(c.day).padStart(2, "0")} ${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}`, `${korean.year} ${korean.month} ${korean.day} ${korean.hour}`);
  else
    fail(
      "사주 기둥",
      `${c.id} ${c.year}-${String(c.month).padStart(2, "0")}-${String(c.day).padStart(2, "0")} ${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}`,
      `기대 ${JSON.stringify(c.expected)} / 실제 ${JSON.stringify(actual)}`,
    );

  dump.push({
    id: c.id,
    input: {
      year: c.year,
      month: c.month,
      day: c.day,
      hour: c.hour,
      minute: c.minute,
      dayBoundary: c.dayBoundary,
      gender: c.gender,
    },
    hanja: actual,
    ko: korean,
    elements: chart.elements.counts,
    strength: chart.strength.label,
    luckDirection: chart.luck.direction,
  });
}

// ------------------------------------------------------------- 4) 내부 불변식
{
  const chart = calculateSaju({
    name: "불변식",
    gender: "female",
    birth: { calendar: "solar", year: 1996, month: 10, day: 11, hour: 12, minute: 0 },
  });
  const sumWeighted =
    Math.round(
      Object.values(chart.elements.weighted).reduce((a, b) => a + b, 0) * 100,
    ) / 100;
  check("불변식", "오행 가중치 합계 = 8.0", sumWeighted, 8);

  const countSum = Object.values(chart.elements.counts).reduce((a, b) => a + b, 0);
  check("불변식", "오행 개수 합계 = 8", countSum, 8);

  check("불변식", "일간은 일주 천간", chart.pillars.day.stem.ko, chart.dayMaster.stem.ko);
  check("불변식", "1996-10-11 여성 대운은 역행", chart.luck.direction, "역행");

  const male = calculateSaju({
    name: "불변식",
    gender: "male",
    birth: { calendar: "solar", year: 1996, month: 10, day: 11, hour: 12, minute: 0 },
  });
  check("불변식", "1996-10-11 남성 대운은 순행", male.luck.direction, "순행");

  // 대운은 10년 간격으로 이어져야 한다
  const gapsOk = chart.luck.cycles.every((c, i) => i === 0 || c.startAge === chart.luck.cycles[i - 1].startAge + 10);
  check("불변식", "대운 시작 나이 10년 간격", gapsOk, true);

  // 납음 60갑자
  check("불변식", "납음 30종", NAYIN.length, 30);
  check("불변식", "갑자 납음", NAYIN[0], "해중금");
  check("불변식", "계해 납음", NAYIN[29], "대해수");

  // 율리우스일 — 2000-01-01 은 무오일
  const idx = dayGanzhiIndex(2000, 1, 1);
  check("불변식", "2000-01-01 일진", `${STEMS[idx % 10].ko}`, "무");
  check("불변식", "2000-01-01 율리우스일", julianDayNumber(2000, 1, 1), 2451545);

  // 시간 모름 처리
  const noTime = calculateSaju({
    name: "시간모름",
    gender: "male",
    birth: { calendar: "solar", year: 1996, month: 10, day: 11, hourUnknown: true },
  });
  check("불변식", "시간 모름이면 시주 없음", noTime.pillars.hour, null);
  check("불변식", "시간 모름이면 안내 문구", noTime.notes.some((n) => n.includes("정오")), true);

  // 십성 기준표: 갑(甲) 일간에서 천간 10개의 십성 순서
  const gabSequence = STEMS.map((s, i) => tenGodOf(0, i));
  check(
    "불변식",
    "갑 일간 십성 순서",
    gabSequence,
    ["비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인"],
  );

  // 오행 개수: 병자 무술 신사 갑오 → 목1 화3 토2 금1 수1
  check("불변식", "1996-10-11 오행 개수", chart.elements.counts, { 목: 1, 화: 3, 토: 2, 금: 1, 수: 1 });
}

// ------------------------------------------------------------------- 결과 출력
const outDir = path.join(root, "scripts/out");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "ts-results.json"),
  JSON.stringify({ fixtures: fixtures.source, cases: dump }, null, 2),
);

const grouped = new Map<string, CheckResult[]>();
for (const r of results) {
  const list = grouped.get(r.group) ?? [];
  list.push(r);
  grouped.set(r.group, list);
}

let failed = 0;
for (const [group, list] of grouped) {
  const bad = list.filter((r) => !r.ok);
  failed += bad.length;
  console.log(`\n■ ${group}: ${list.length - bad.length}/${list.length} 통과`);
  for (const r of bad) console.log(`   ✗ ${r.name} — ${r.detail}`);
}

console.log(
  `\n${failed === 0 ? "✅ 전체 통과" : "❌ 실패 " + failed + "건"} — 총 ${results.length}개 검사`,
);
if (failed > 0) process.exit(1);
