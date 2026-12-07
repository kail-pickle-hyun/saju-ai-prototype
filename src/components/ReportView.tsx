"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReportSection, SajuReport } from "@/lib/ai/types";
import type { BirthInput, DayBoundary, Gender, Theme } from "@/lib/saju/types";

export interface ReportRequest {
  name?: string;
  gender: Gender;
  birth: BirthInput;
  dayBoundary?: DayBoundary;
  theme?: Theme;
}

const SECTION_EMOJI: Record<ReportSection["id"], string> = {
  core: "✦",
  love: "♥",
  year: "☀",
  advice: "✧",
};

function Skeleton() {
  return (
    <div className="report-paper">
      <div className="shimmer mb-4 h-5 w-28 rounded-tile" />
      <div className="shimmer mb-2.5 h-4 w-[85%] rounded-tile" />
      <div className="shimmer mb-6 h-3 w-full rounded-tile" />
      <div className="shimmer mb-2.5 h-3 w-[92%] rounded-tile" />
      <div className="shimmer h-3 w-[70%] rounded-tile" />
      <p className="mt-6 text-center text-[11px] text-inkSub">여덟 글자를 읽는 중입니다…</p>
    </div>
  );
}

export function ReportView({ request }: { request: ReportRequest }) {
  const [report, setReport] = useState<SajuReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const key = JSON.stringify(request);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/saju/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: key,
      });
      const data = await response.json();
      if (!response.ok || !data?.report) {
        throw new Error(data?.message ?? "리포트를 만들지 못했습니다.");
      }
      setReport(data.report as SajuReport);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Skeleton />;

  if (error) {
    return (
      <div className="card text-center">
        <p className="text-[13px] font-semibold text-ink">리포트를 불러오지 못했습니다.</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-inkSub">{error}</p>
        <button onClick={load} className="btn-ghost mt-4">
          다시 시도
        </button>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="report-paper">
      {/* 머리글 — 편지의 첫 문장 */}
      <div className="flex items-center justify-between gap-2">
        <span className="chip">{report.source === "mock" ? "샘플 리포트" : "AI 리포트"}</span>
        <span className="text-[9.5px] tracking-[0.12em] text-inkSub">만세력 기반</span>
      </div>

      <h2 className="mt-3 text-[17px] font-extrabold leading-[1.45] tracking-tight text-ink">
        {report.headline}
      </h2>
      <p className="reading mt-2 text-[12.5px] text-inkSub">{report.summary}</p>

      {report.source === "mock" && (
        <p className="mt-3 text-[9.5px] leading-[1.7] text-inkSub">
          AI 키가 설정되지 않아 만세력 값으로 만든 샘플 리포트입니다. 키를 넣으면 같은 흐름에서 AI 문장이
          생성됩니다.
        </p>
      )}

      <div className="hairline mt-5" />

      <div className="mt-5 flex flex-col gap-6">
        {report.sections.map((section, index) => (
          <section key={section.id}>
            <h3 className="flex items-baseline gap-2 border-b border-dashed border-lineStrong pb-1.5">
              <span aria-hidden className="text-[13px] leading-none text-jade">
                {SECTION_EMOJI[section.id]}
              </span>
              <span className="text-[9.5px] font-bold tracking-[0.18em] text-clay">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[14px] font-extrabold leading-snug text-jade">{section.title}</span>
            </h3>

            <p className="reading mt-2.5 whitespace-pre-line">{section.body}</p>

            {section.points.length > 0 && (
              <ul className="mt-3 flex flex-col gap-1.5 rounded-tile bg-surfaceSub px-3 py-2.5">
                {section.points.map((point, i) => (
                  <li key={i} className="flex gap-2 text-[11.5px] leading-[1.7] text-inkSub">
                    <span aria-hidden className="text-jade">
                      ·
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* 행운 포인트 — 서책의 마지막 여백 */}
      <div className="mt-6 flex items-center justify-between gap-3 rounded-tile border border-line bg-jadeSoft/60 px-3.5 py-3">
        <div>
          <p className="text-[10px] text-inkSub">행운 포인트</p>
          <p className="mt-0.5 text-[12.5px] font-semibold text-ink">
            {report.lucky.color} · {report.lucky.number} · {report.lucky.direction}
          </p>
        </div>
        <span className="chip shrink-0">{report.lucky.item}</span>
      </div>

      <p className="mt-4 text-right text-[9.5px] tracking-[0.1em] text-inkSub">사주한끗</p>
    </div>
  );
}
