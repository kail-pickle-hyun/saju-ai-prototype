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

/** 번호를 붙인 섹션 제목 — 한 편의 글로 읽히게 */
function SectionHead({ no, title, aside }: { no: string; title: string; aside?: string }) {
  return (
    <div className="mb-2.5 flex items-end justify-between gap-3">
      <h2 className="flex items-baseline gap-2 text-[15px] font-extrabold tracking-tight text-ink">
        <span className="text-[10px] font-bold tracking-[0.18em] text-clay">{no}</span>
        {title}
      </h2>
      {aside ? <span className="shrink-0 text-[9.5px] text-inkSub">{aside}</span> : null}
    </div>
  );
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
        <p aria-hidden className="text-3xl">
          🌫️
        </p>
        <h1 className="mt-4 text-[17px] font-extrabold text-ink">사주를 계산하지 못했습니다</h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-inkSub">{error?.message}</p>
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
    <main className="sky relative min-h-dvh pb-12">
      <header className="flex items-center justify-between border-b border-line px-5 pb-1 pt-4">
        <Link
          href="/"
          className="inline-flex min-h-[44px] min-w-[44px] items-center text-xs text-inkSub"
        >
          ← 홈
        </Link>
        <Link href="/funnel/input" className="inline-flex min-h-[44px] items-center text-xs text-inkSub">
          다시 입력
        </Link>
      </header>

      {/* 프로필 */}
      <section className="px-5 pt-6">
        <p className="text-[10px] font-semibold tracking-[0.22em] text-clay">사주 리포트</p>
        <h1 className="mt-2 text-[23px] font-extrabold leading-[1.35] tracking-tight text-ink">
          {chart.name}님의 여덟 글자
        </h1>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-inkSub">
          {chart.solar.text} · {gender === "female" ? "여성" : "남성"} · {chart.theme}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="chip">
            일간 {chart.dayMaster.stem.ko}({chart.dayMaster.stem.hanja}) {chart.dayMaster.element}
          </span>
          <span className="chip">{chart.strength.label}</span>
          <span className="chip">{chart.luck.direction} 대운</span>
        </div>
      </section>

      {/* 01 원국표 */}
      <section className="mt-8 px-5">
        <SectionHead no="01" title="원국" aside="여덟 글자" />
        <div className="card px-3 py-4">
          <PillarBoard pillars={chart.pillars} />
          <p className="mt-3 text-center text-[9.5px] leading-relaxed text-inkSub">
            월주 기준 · {chart.term.name} {chart.term.time} 입절 이후 출생
          </p>
        </div>
      </section>

      {/* 02 일간 */}
      <section className="mt-6 px-5">
        <SectionHead no="02" title="일간" aside="타고난 결" />
        <div className="card">
          <h3 className="text-[13.5px] font-bold text-ink">
            일간 {chart.dayMaster.stem.ko}({chart.dayMaster.stem.hanja}) · {chart.dayMaster.element}
          </h3>
          <p className="mt-2 text-[12.5px] leading-[1.8] text-inkSub">{chart.dayMaster.description}</p>
          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {(Object.keys(groupCounts) as TenGodGroup[]).map((group) => (
              <div
                key={group}
                className="rounded-tile bg-surfaceSub py-2 text-center"
              >
                <p className="text-[9.5px] text-inkSub">{group}</p>
                <p className="mt-0.5 text-[13px] font-bold text-ink">{groupCounts[group]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 오행 */}
      <section className="mt-6 px-5">
        <SectionHead no="03" title="오행" aside="기운의 배분" />
        <ElementBars chart={chart} />
      </section>

      {/* 04 강약 */}
      <section className="mt-6 px-5">
        <SectionHead no="04" title="강약" aside="신강·신약" />
        <StrengthMeter chart={chart} />
      </section>

      {/* 05 대운 */}
      <section className="mt-6 px-5">
        <SectionHead no="05" title="대운" aside="10년 주기" />
        <LuckTimeline chart={chart} />
      </section>

      {/* 06 AI 리포트 */}
      <section className="mt-9 px-5">
        <SectionHead no="06" title="AI 사주 리포트" aside="만세력 기반" />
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

      {/* 07 유료 확장 자리 */}
      <section className="mt-9 px-5">
        <SectionHead no="07" title="더 깊은 풀이" />
        <div className="card">
          <div className="flex items-center justify-between gap-2">
            <span className="chip">준비 중</span>
            <span className="text-[9.5px] text-inkSub">결제 연동 예정</span>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {[
              "10년 대운별 상세 해설 (지금 구간 집중 분석)",
              "궁합 — 상대방 생년월일시로 보는 관계의 결",
              "택일 — 이사·계약·시작에 좋은 날 추천",
              "신년운세 12개월 캘린더",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-[12px] leading-[1.65] text-inkSub">
                <span aria-hidden className="text-[11px] text-inkSub">
                  🔒
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[10px] leading-[1.75] text-inkSub">
            이 프로토타입에는 결제가 연결되어 있지 않습니다. 토스페이먼츠/포트원 연동 위치는 README 의
            &lsquo;결제 붙이는 법&rsquo; 을 참고하세요.
          </p>
        </div>
      </section>

      {/* 08 계산 메모 */}
      <section className="mt-6 px-5">
        <SectionHead no="08" title="계산 메모" aside="만세력 규칙" />
        <div className="card-soft">
          <ul className="flex flex-col gap-1.5">
            {chart.notes.length === 0 && (
              <li className="text-[11px] leading-[1.7] text-inkSub">표준 계산으로 처리되었습니다.</li>
            )}
            {chart.notes.map((note, i) => (
              <li key={i} className="flex gap-2 text-[11px] leading-[1.7] text-inkSub">
                <span aria-hidden className="text-inkSub">
                  ·
                </span>
                {note}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <Link
              href={toggleTst()}
              className="inline-flex min-h-[44px] items-center text-[11px] font-semibold text-jade underline-offset-4 hover:underline"
            >
              {useTrueSolarTime ? "표준시로 다시 계산" : "진태양시로 다시 계산 (서울 기준)"}
            </Link>
            <span className="text-[10px] text-inkSub">
              오행{" "}
              {Object.entries(chart.elements.counts)
                .map(([el, n]) => `${ELEMENT_HANJA[el as keyof typeof ELEMENT_HANJA]}${n}`)
                .join(" ")}
            </span>
          </div>
        </div>
      </section>

      <footer className="mt-9 px-5">
        <div className="hairline mb-4" />
        <p className="text-[10px] leading-[1.8] text-inkSub">
          이 리포트는 재미와 자기이해를 위한 것입니다. 의료·법률·투자 판단의 근거로 사용하지 마세요. 결과는
          입력한 생년월일시와 만세력 계산 규칙에 따라 달라질 수 있습니다.
        </p>
        <p className="mt-3 text-[10px] text-inkSub">© {new Date().getFullYear()} 사주한끗 · 프로토타입</p>
      </footer>
    </main>
  );
}
