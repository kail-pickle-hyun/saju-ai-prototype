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

  const labelClass = "text-[12.5px] font-bold text-ink";

  return (
    <main className="sky relative min-h-dvh pb-32">
      <header className="flex items-center justify-between border-b border-line px-5 pb-1 pt-4">
        <Link href="/" className="inline-flex min-h-[44px] items-center text-xs text-inkSub">
          ← 나가기
        </Link>
        <span className="text-[11px] text-inkSub">1 / 2 단계</span>
      </header>

      <div className="px-5 pt-6">
        <h1 className="text-[22px] font-extrabold leading-[1.4] tracking-tight text-ink">
          당신의 여덟 글자를
          <br />
          알려주세요
        </h1>
        <p className="mt-2 text-[12.5px] leading-relaxed text-inkSub">
          입력한 정보는 결과를 만드는 데에만 쓰입니다.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3.5 px-5">
        {/* 이름 */}
        <section className="card">
          <label className={labelClass} htmlFor="name">
            이름 <span className="font-normal text-inkSub">(선택)</span>
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 12))}
            placeholder="리포트에 표시될 이름"
            className="input mt-2"
          />
        </section>

        {/* 성별 */}
        <section className="card">
          <p className={labelClass}>성별</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { value: "female", label: "여성" },
              { value: "male", label: "남성" },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={gender === option.value}
                onClick={() => setGender(option.value)}
                className={`tile ${gender === option.value ? "tile-on" : ""}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-inkSub">
            대운의 순행·역행을 정하는 데 쓰입니다.
          </p>
        </section>

        {/* 양력/음력 */}
        <section className="card">
          <p className={labelClass}>달력</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { value: "solar", label: "양력" },
              { value: "lunar", label: "음력" },
            ] as const).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={calendar === option.value}
                onClick={() => {
                  setCalendar(option.value);
                  if (option.value === "solar") setIsLeap(false);
                }}
                className={`tile ${calendar === option.value ? "tile-on" : ""}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {calendar === "lunar" && (
            <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-2 text-[12.5px] text-inkSub">
              <input
                type="checkbox"
                checked={isLeap}
                onChange={(e) => setIsLeap(e.target.checked)}
                className="h-4 w-4 accent-[#2C5E55]"
              />
              윤달입니다
            </label>
          )}
          {calendar === "lunar" && (
            <p className="mt-1 text-[10.5px] leading-relaxed text-inkSub">
              음력 생일은 양력으로 자동 변환해 계산합니다. 변환 결과는 리포트에 표시됩니다.
            </p>
          )}
        </section>

        {/* 생년월일 */}
        <section className="card">
          <p className={labelClass}>생년월일</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <select
              aria-label="출생 연도"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="input px-2 text-[13px]"
            >
              <option value="">년도</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}년
                </option>
              ))}
            </select>
            <select
              aria-label="출생 월"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="input px-2 text-[13px]"
            >
              <option value="">월</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m}월
                </option>
              ))}
            </select>
            <select
              aria-label="출생 일"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="input px-2 text-[13px]"
            >
              <option value="">일</option>
              {Array.from({ length: calendar === "lunar" ? 30 : daysInMonth }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d}일
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* 태어난 시간 */}
        <section className="card">
          <div className="flex items-center justify-between gap-2">
            <p className={labelClass}>태어난 시간</p>
            <button
              type="button"
              aria-pressed={hourKey === null}
              onClick={() => setHourKey(null)}
              className={`inline-flex min-h-[44px] items-center rounded-tile border px-3 text-[11.5px] font-semibold transition ${
                hourKey === null ? "border-jade bg-jadeSoft text-jade" : "border-lineStrong text-inkSub"
              }`}
            >
              모름
            </button>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {HOUR_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={hourKey === option.key}
                onClick={() => setHourKey(option.key)}
                className={`tile min-h-[54px] flex-col py-2 ${hourKey === option.key ? "tile-on" : ""}`}
              >
                <span className="block text-[12.5px] font-semibold">{option.label}</span>
                <span
                  className={`mt-0.5 block text-[9.5px] leading-tight ${
                    hourKey === option.key ? "text-jade" : "text-inkSub"
                  }`}
                >
                  {option.note}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[10.5px] leading-[1.7] text-inkSub">
            시간을 모르면 시주를 빼고 계산합니다. 출생 시각이 절입(절기)과 가까우면 결과에 안내가 표시됩니다.
          </p>
        </section>

        {/* 관심 주제 */}
        <section className="card">
          <p className={labelClass}>가장 궁금한 것</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {THEMES.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
                className={`tile ${theme === t ? "tile-on" : ""}`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* 고급 설정 */}
        <section className="card">
          <button
            type="button"
            aria-expanded={advanced}
            onClick={() => setAdvanced((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-between gap-2 text-[12.5px] font-bold text-ink"
          >
            고급 설정 (일주 기준·진태양시)
            <span aria-hidden className="text-[15px] font-normal text-inkMuted">
              {advanced ? "−" : "+"}
            </span>
          </button>
          {advanced && (
            <div className="mt-1 flex flex-col gap-3">
              <div>
                <p className="text-[11px] text-inkSub">일주가 바뀌는 기준</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {([
                    { value: "midnight", label: "자정 (00:00)" },
                    { value: "jasi", label: "야자시 (23:00)" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={boundary === opt.value}
                      onClick={() => setBoundary(opt.value)}
                      className={`tile min-h-[44px] text-[12px] ${boundary === opt.value ? "tile-on" : ""}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[10.5px] leading-[1.7] text-inkSub">
                진태양시 보정은 결과 화면에서 켜고 끌 수 있습니다. 기본값은 한국 표준시(동경 135도) 기준입니다.
              </p>
            </div>
          )}
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-tile border border-clay/30 bg-claySoft px-4 py-3 text-[12px] font-medium text-clay"
          >
            {error}
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[480px] border-t border-line bg-bg/95 px-5 pb-4 pt-3 backdrop-blur-sm">
        <button
          onClick={submit}
          disabled={submitting}
          className="btn-primary disabled:opacity-60"
        >
          {submitting ? "여덟 글자를 세는 중…" : "내 사주 보기"}
        </button>
      </div>
    </main>
  );
}
