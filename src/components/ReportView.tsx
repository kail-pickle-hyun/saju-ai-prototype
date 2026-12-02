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
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="card p-5">
          <div className="shimmer mb-3 h-4 w-32 rounded" />
          <div className="shimmer mb-2 h-3 w-full rounded" />
          <div className="shimmer mb-2 h-3 w-[92%] rounded" />
          <div className="shimmer h-3 w-[70%] rounded" />
        </div>
      ))}
      <p className="text-center text-xs text-white/35">여덟 글자를 읽는 중입니다…</p>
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
      <div className="card p-5 text-center">
        <p className="text-sm text-white/70">리포트를 불러오지 못했습니다.</p>
        <p className="mt-1 text-xs text-white/40">{error}</p>
        <button onClick={load} className="btn-ghost mt-4">
          다시 시도
        </button>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl border border-lilac-300/25 bg-gradient-to-br from-lilac-400/15 via-white/[0.03] to-transparent p-5">
        <span className="chip mb-3 border-lilac-300/30 bg-lilac-300/10 text-lilac-200">
          {report.source === "openai" ? "AI 리포트" : "샘플 리포트"}
        </span>
        <h2 className="text-lg font-bold leading-snug text-white">{report.headline}</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-white/65">{report.summary}</p>
        {report.source === "mock" && (
          <p className="mt-3 text-[10px] leading-relaxed text-white/30">
            OPENAI_API_KEY 가 설정되지 않아 만세력 값으로 만든 샘플 리포트입니다. 키를 넣으면 같은 흐름에서 AI
            문장이 생성됩니다.
          </p>
        )}
      </div>

      {report.sections.map((section) => (
        <section key={section.id} className="card p-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-gold-300">{SECTION_EMOJI[section.id]}</span>
            <h3 className="text-sm font-semibold text-white/90">{section.title}</h3>
          </div>
          <p className="whitespace-pre-line text-[13.5px] leading-[1.75] text-white/70">{section.body}</p>
          {section.points.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1.5 rounded-2xl bg-white/[0.03] p-3">
              {section.points.map((point, i) => (
                <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-white/55">
                  <span className="text-gold-300/70">·</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <div className="card-soft flex items-center justify-between p-4">
        <div>
          <p className="text-[11px] text-white/40">행운 포인트</p>
          <p className="mt-1 text-[13px] text-white/75">
            {report.lucky.color} · {report.lucky.number} · {report.lucky.direction}
          </p>
        </div>
        <span className="chip">{report.lucky.item}</span>
      </div>
    </div>
  );
}
