"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { HOUR_BRANCH_LABELS } from "@/lib/saju/constants";
import type { CalendarType, Gender, Theme } from "@/lib/saju/types";

const THEMES: Theme[] = ["종합", "연애", "재물", "직업"];

/** 시진 선택지: 자시는 자정 전(23시대)/후(0시대)를 따로 고른다 */
const HOUR_OPTIONS: Array<{ key: string; label: string; hour: number | null; note: string }> = [
  { key: "ja-0", label: "자시", hour: 0, note: "00:00~00:59" },
  ...HOUR_BRANCH_LABELS.filter((h) => h.branch !== 0).map((h) => ({
    key: `h-${h.branch}`,
    label: h.name,
    hour: h.branch === 11 ? 21 : h.branch * 2 - 1,
    note: h.range,
  })),
  { key: "ja-23", label: "자시", hour: 23, note: "23:00~23:59" },
];

export default function InputPage() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender | null>(null);
  const [calendar, setCalendar] = useState<CalendarType>("solar");
  const [isLeap, setIsLeap] = useState(false);
  const [year, setYear] = useState<string>("");
  const [month, setMonth] = useState<string>("");
  const [day, setDay] = useState<string>("");
  const [hourKey, setHourKey] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>("종합");
  const [boundary, setBoundary] = useState<"midnight" | "jasi">("midnight");
  const [advanced, setAdvanced] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const years = useMemo(
    () => Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i),
    [currentYear],
  );
  const daysInMonth = useMemo(() => {
    const y = Number(year) || 2000;
    const m = Number(month) || 1;
    return new Date(y, m, 0).getDate();
  }, [year, month]);

  function submit() {
    setError(null);
    if (!gender) return setError("성별을 선택해 주세요.");
    if (!year || !month || !day) return setError("생년월일을 모두 선택해 주세요.");
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    if (y < 1900 || y > currentYear) return setError("연도를 확인해 주세요.");
    if (m < 1 || m > 12) return setError("월을 확인해 주세요.");
    if (d < 1 || d > daysInMonth) return setError("일자를 확인해 주세요.");
    if (calendar === "lunar" && isLeap && m === 12 && d === 30) {
      return setError("윤 12월은 존재하지 않습니다. 다시 확인해 주세요.");
    }

    const selected = HOUR_OPTIONS.find((o) => o.key === hourKey) ?? null;
    const params = new URLSearchParams({
      name: name.trim(),
      gender,
      calendar,
      year: String(y),
      month: String(m),
      day: String(d),
      theme,
      boundary,
    });
    if (calendar === "lunar" && isLeap) params.set("leap", "1");
    if (selected?.hour === null || selected === null) {
      params.set("hourUnknown", "1");
    } else {
      params.set("hour", String(selected.hour));
    }

    setSubmitting(true);
    router.push(`/result?${params.toString()}`);
  }

  return (
    <main className="sky relative min-h-dvh overflow-hidden pb-32">
      <header className="flex items-center justify-between px-5 pt-6">
        <Link href="/" className="text-xs text-white/40">
          ← 나가기
        </Link>
        <span className="text-[11px] text-white/35">1 / 2 단계</span>
      </header>

      <div className="px-5 pt-6">
        <h1 className="text-[22px] font-extrabold leading-snug text-white">
          당신의 여덟 글자를
          <br />
          알려주세요
        </h1>
        <p className="mt-2 text-[12.5px] text-white/50">
          입력한 정보는 결과를 만드는 데에만 쓰입니다.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-5 px-5">
        {/* 이름 */}
        <section className="card p-4">
          <label className="text-[12px] font-medium text-white/60" htmlFor="name">
            이름 <span className="text-white/30">(선택)</span>
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 12))}
            placeholder="리포트에 표시될 이름"
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-[14px] text-white placeholder:text-white/25 focus:border-gold-300/50 focus:outline-none"
          />
        </section>

        {/* 성별 */}
        <section className="card p-4">
          <p className="text-[12px] font-medium text-white/60">성별</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { value: "female", label: "여성" },
              { value: "male", label: "남성" },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setGender(option.value)}
                className={`rounded-xl border py-3 text-[14px] font-medium transition ${
                  gender === option.value
                    ? "border-gold-300/60 bg-gold-300/15 text-gold-100"
                    : "border-white/10 bg-white/[0.03] text-white/60"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-white/30">대운의 순행·역행을 정하는 데 쓰입니다.</p>
        </section>

        {/* 양력/음력 */}
        <section className="card p-4">
          <p className="text-[12px] font-medium text-white/60">달력</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { value: "solar", label: "양력" },
              { value: "lunar", label: "음력" },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setCalendar(option.value);
                  if (option.value === "solar") setIsLeap(false);
                }}
                className={`rounded-xl border py-3 text-[14px] font-medium transition ${
                  calendar === option.value
                    ? "border-gold-300/60 bg-gold-300/15 text-gold-100"
                    : "border-white/10 bg-white/[0.03] text-white/60"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {calendar === "lunar" && (
            <label className="mt-3 flex items-center gap-2 text-[12px] text-white/55">
              <input
                type="checkbox"
                checked={isLeap}
                onChange={(e) => setIsLeap(e.target.checked)}
                className="h-4 w-4 accent-gold-300"
              />
              윤달입니다
            </label>
          )}
          {calendar === "lunar" && (
            <p className="mt-2 text-[10px] text-white/30">
              음력 생일은 양력으로 자동 변환해 계산합니다. 변환 결과는 리포트에 표시됩니다.
            </p>
          )}
        </section>

        {/* 생년월일 */}
        <section className="card p-4">
          <p className="text-[12px] font-medium text-white/60">생년월일</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 text-[13px] text-white focus:border-gold-300/50 focus:outline-none"
            >
              <option value="">년도</option>
              {years.map((y) => (
                <option key={y} value={y} className="bg-night-900">
                  {y}년
                </option>
              ))}
            </select>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 text-[13px] text-white focus:border-gold-300/50 focus:outline-none"
            >
              <option value="">월</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m} className="bg-night-900">
                  {m}월
                </option>
              ))}
            </select>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-2 py-3 text-[13px] text-white focus:border-gold-300/50 focus:outline-none"
            >
              <option value="">일</option>
              {Array.from({ length: calendar === "lunar" ? 30 : daysInMonth }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d} className="bg-night-900">
                  {d}일
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* 태어난 시간 */}
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-medium text-white/60">태어난 시간</p>
            <button
              type="button"
              onClick={() => setHourKey(null)}
              className={`rounded-full border px-3 py-1 text-[11px] transition ${
                hourKey === null
                  ? "border-lilac-300/60 bg-lilac-300/15 text-lilac-100"
                  : "border-white/10 text-white/40"
              }`}
            >
              모름
            </button>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {HOUR_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setHourKey(option.key)}
                className={`rounded-xl border px-1 py-2 text-center transition ${
                  hourKey === option.key
                    ? "border-gold-300/60 bg-gold-300/15"
                    : "border-white/[0.07] bg-white/[0.02]"
                }`}
              >
                <span
                  className={`block text-[12px] font-medium ${
                    hourKey === option.key ? "text-gold-100" : "text-white/60"
                  }`}
                >
                  {option.label}
                </span>
                <span className="block text-[9px] text-white/30">{option.note}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-white/30">
            시간을 모르면 시주를 빼고 계산합니다. 출생 시각이 절입(절기)과 가까우면 결과에 안내가 표시됩니다.
          </p>
        </section>

        {/* 관심 주제 */}
        <section className="card p-4">
          <p className="text-[12px] font-medium text-white/60">가장 궁금한 것</p>
          <div className="mt-2 flex gap-2">
            {THEMES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`flex-1 rounded-xl border py-2.5 text-[12px] transition ${
                  theme === t
                    ? "border-lilac-300/60 bg-lilac-300/15 text-lilac-100"
                    : "border-white/10 bg-white/[0.03] text-white/55"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* 고급 설정 */}
        <section className="card p-4">
          <button
            type="button"
            onClick={() => setAdvanced((v) => !v)}
            className="flex w-full items-center justify-between text-[12px] text-white/55"
          >
            고급 설정 (일주 기준·진태양시)
            <span className="text-white/30">{advanced ? "−" : "+"}</span>
          </button>
          {advanced && (
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <p className="text-[11px] text-white/45">일주가 바뀌는 기준</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {([
                    { value: "midnight", label: "자정 (00:00)" },
                    { value: "jasi", label: "야자시 (23:00)" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setBoundary(opt.value)}
                      className={`rounded-xl border py-2 text-[11px] ${
                        boundary === opt.value
                          ? "border-gold-300/60 bg-gold-300/15 text-gold-100"
                          : "border-white/10 text-white/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[10px] leading-relaxed text-white/30">
                진태양시 보정은 결과 화면에서 켜고 끌 수 있습니다. 기본값은 한국 표준시(동경 135도) 기준입니다.
              </p>
            </div>
          )}
        </section>

        {error && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-[12px] text-rose-100">
            {error}
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[480px] bg-gradient-to-t from-night-950 via-night-950/95 to-transparent px-5 pb-5 pt-8">
        <button onClick={submit} disabled={submitting} className="btn-primary">
          {submitting ? "여덟 글자를 세는 중…" : "내 사주 보기"}
        </button>
      </div>
    </main>
  );
}
