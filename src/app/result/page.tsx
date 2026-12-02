import Link from "next/link";
import { ElementBars, StrengthMeter } from "@/components/ElementBars";
import { LuckTimeline } from "@/components/LuckTimeline";
import { PillarBoard } from "@/components/PillarBoard";
import { ReportView } from "@/components/ReportView";
import {
  calculateSaju,
  SajuError,
  TEN_GOD_GROUP,
  ELEMENT_HANJA,
  type Gender,
  type Theme,
} from "@/lib/saju";
import type { TenGodGroup } from "@/lib/saju/tenGods";

export const dynamic = "force-dynamic";

interface SearchParams {
  [key: string]: string | string[] | undefined;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ResultPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;

  const genderParam = first(params.gender);
  const gender: Gender = genderParam === "male" ? "male" : "female";
  const theme = (first(params.theme) as Theme) ?? "종합";
  const calendar = first(params.calendar) === "lunar" ? "lunar" : "solar";
  const hourUnknown = first(params.hourUnknown) === "1";
  const hourValue = first(params.hour);
  const boundary = first(params.boundary) === "jasi" ? "jasi" : "midnight";
  const useTrueSolarTime = first(params.tst) === "1";

  let chart;
  let error: { message: string } | null = null;

  try {
    chart = calculateSaju({
      name: first(params.name) ?? "",
      gender,
      theme,
      dayBoundary: boundary,
      useTrueSolarTime,
      birth: {
        calendar,
        year: Number(first(params.year)),
        month: Number(first(params.month)),
        day: Number(first(params.day)),
        isLeapMonth: first(params.leap) === "1",
        hour: hourUnknown || hourValue === undefined ? undefined : Number(hourValue),
        hourUnknown,
      },
    });
  } catch (err) {
    error = {
      message: err instanceof SajuError ? err.message : "입력값으로 사주를 계산하지 못했습니다.",
    };
  }

  if (error || !chart) {
    return (
      <main className="sky flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <p className="text-3xl">🌫️</p>
        <h1 className="mt-4 text-lg font-bold text-white">사주를 계산하지 못했습니다</h1>
        <p className="mt-2 text-[13px] text-white/50">{error?.message}</p>
        <Link href="/funnel/input" className="btn-primary mt-8">
          다시 입력하기
        </Link>
      </main>
    );
  }

  const groupCounts: Record<TenGodGroup, number> = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour].forEach((p) => {
    if (!p) return;
    groupCounts[TEN_GOD_GROUP[p.stem.tenGod]] += 1;
    groupCounts[TEN_GOD_GROUP[p.branch.tenGod]] += 1;
  });

  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    const v = first(value);
    if (v !== undefined) query.set(key, v);
  });
  const toggleTst = () => {
    const next = new URLSearchParams(query);
    if (useTrueSolarTime) next.delete("tst");
    else next.set("tst", "1");
    return `/result?${next.toString()}`;
  };

  return (
    <main className="sky relative min-h-dvh overflow-hidden pb-16">
      <header className="flex items-center justify-between px-5 pt-6">
        <Link href="/" className="text-xs text-white/40">
          ← 홈
        </Link>
        <Link href="/funnel/input" className="text-xs text-white/40">
          다시 입력
        </Link>
      </header>

      {/* 프로필 */}
      <section className="px-5 pt-5">
        <p className="text-[11px] tracking-[0.18em] text-lilac-300/70">사주 리포트</p>
        <h1 className="mt-2 text-[24px] font-extrabold leading-snug text-white">
          {chart.name}님의 여덟 글자
        </h1>
        <p className="mt-1 text-[12px] text-white/45">
          {chart.solar.text} · {gender === "female" ? "여성" : "남성"} · {chart.theme}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="chip">일간 {chart.dayMaster.stem.ko}({chart.dayMaster.stem.hanja}) {chart.dayMaster.element}</span>
          <span className="chip">{chart.strength.label}</span>
          <span className="chip">{chart.luck.direction} 대운</span>
        </div>
      </section>

      {/* 원국표 */}
      <section className="mt-6 px-5">
        <PillarBoard pillars={chart.pillars} />
        <p className="mt-2 text-center text-[10px] text-white/30">
          월주 기준 · {chart.term.name} {chart.term.time} 입절 이후 출생
        </p>
      </section>

      {/* 일간 요약 */}
      <section className="mt-6 px-5">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-white/85">
            일간 {chart.dayMaster.stem.ko}({chart.dayMaster.stem.hanja}) · {chart.dayMaster.element}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-white/65">{chart.dayMaster.description}</p>
          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {(Object.keys(groupCounts) as TenGodGroup[]).map((group) => (
              <div key={group} className="rounded-xl bg-white/[0.03] py-2 text-center">
                <p className="text-[10px] text-white/40">{group}</p>
                <p className="mt-0.5 text-sm font-semibold text-white/80">{groupCounts[group]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 오행 */}
      <section className="mt-4 px-5">
        <ElementBars chart={chart} />
      </section>

      {/* 강약 */}
      <section className="mt-4 px-5">
        <StrengthMeter chart={chart} />
      </section>

      {/* 대운 */}
      <section className="mt-4 px-5">
        <LuckTimeline chart={chart} />
      </section>

      {/* AI 리포트 */}
      <section className="mt-6 px-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-white/90">AI 사주 리포트</h2>
          <span className="text-[10px] text-white/30">만세력 기반</span>
        </div>
        <ReportView
          request={{
            name: chart.name,
            gender: chart.gender,
            theme: chart.theme,
            dayBoundary: boundary,
            birth: {
              calendar,
              year: Number(first(params.year)),
              month: Number(first(params.month)),
              day: Number(first(params.day)),
              isLeapMonth: first(params.leap) === "1",
              hour: hourUnknown || hourValue === undefined ? undefined : Number(hourValue),
              hourUnknown,
            },
          }}
        />
      </section>

      {/* 유료 확장 자리 */}
      <section className="mt-6 px-5">
        <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-5">
          <div className="flex items-center justify-between">
            <span className="chip border-gold-300/30 bg-gold-300/10 text-gold-200">준비 중</span>
            <span className="text-[10px] text-white/30">결제 연동 예정</span>
          </div>
          <h3 className="mt-3 text-[15px] font-bold text-white">더 깊은 풀이</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {[
              "10년 대운별 상세 해설 (지금 구간 집중 분석)",
              "궁합 — 상대방 생년월일시로 보는 관계의 결",
              "택일 — 이사·계약·시작에 좋은 날 추천",
              "신년운세 12개월 캘린더",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-[12px] text-white/55">
                <span className="text-white/25">🔒</span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[10px] leading-relaxed text-white/30">
            이 프로토타입에는 결제가 연결되어 있지 않습니다. 토스페이먼츠/포트원 연동 위치는 README 의
            &lsquo;결제 붙이는 법&rsquo; 을 참고하세요.
          </p>
        </div>
      </section>

      {/* 계산 메모 */}
      <section className="mt-6 px-5">
        <div className="card-soft p-4">
          <p className="text-[11px] font-medium text-white/50">계산 메모</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {chart.notes.length === 0 && (
              <li className="text-[11px] leading-relaxed text-white/35">
                표준 계산으로 처리되었습니다.
              </li>
            )}
            {chart.notes.map((note, i) => (
              <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-white/40">
                <span className="text-white/20">·</span>
                {note}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between">
            <Link href={toggleTst()} className="text-[11px] text-lilac-200/80 underline-offset-4 hover:underline">
              {useTrueSolarTime ? "표준시로 다시 계산" : "진태양시로 다시 계산 (서울 기준)"}
            </Link>
            <span className="text-[10px] text-white/25">
              오행 {Object.entries(chart.elements.counts)
                .map(([el, n]) => `${ELEMENT_HANJA[el as keyof typeof ELEMENT_HANJA]}${n}`)
                .join(" ")}
            </span>
          </div>
        </div>
      </section>

      <footer className="mt-8 px-5">
        <div className="hairline mb-4" />
        <p className="text-[10px] leading-relaxed text-white/25">
          이 리포트는 재미와 자기이해를 위한 것입니다. 의료·법률·투자 판단의 근거로 사용하지 마세요. 결과는
          입력한 생년월일시와 만세력 계산 규칙에 따라 달라질 수 있습니다.
        </p>
        <p className="mt-3 text-[10px] text-white/20">© {new Date().getFullYear()} 사주한끗 · 프로토타입</p>
      </footer>
    </main>
  );
}
