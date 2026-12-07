import type { SajuChart } from "@/lib/saju";
import { ELEMENT_TONE } from "./elementTone";

export function LuckTimeline({ chart }: { chart: SajuChart }) {
  const currentYear = new Date().getFullYear();
  return (
    <div className="card">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="text-[13px] font-bold text-ink">대운의 흐름</h3>
        <span className="text-[10px] text-inkSub">
          {chart.luck.direction} · 대운수 {chart.luck.startAgeExact}
        </span>
      </div>
      <p className="mb-3 text-[10.5px] leading-[1.7] text-inkSub">
        10년마다 바뀌는 큰 흐름입니다. 출생 시각에서 {chart.luck.direction === "순행" ? "다음" : "직전"}{" "}
        절입({chart.luck.basis.time})까지 {chart.luck.basis.daysFromBirth}일을 3일=1년으로 환산했습니다.
      </p>

      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {chart.luck.cycles.map((cycle, idx) => {
          const isCurrent = currentYear >= cycle.startYear && currentYear < cycle.startYear + 10;
          return (
            <div
              key={idx}
              className={`min-w-[76px] shrink-0 rounded-tile border px-2 py-2.5 text-center ${
                isCurrent ? "border-jade bg-jadeSoft" : "border-line bg-surfaceSub"
              }`}
            >
              <div className={`text-[10px] ${isCurrent ? "font-bold text-jade" : "text-inkSub"}`}>
                {cycle.startAge}세~
              </div>
              <div className="mt-1 flex items-center justify-center gap-px">
                <span
                  className="text-[17px] font-extrabold leading-none"
                  style={{ color: ELEMENT_TONE[cycle.stem.element].text }}
                >
                  {cycle.stem.hanja}
                </span>
                <span
                  className="text-[17px] font-extrabold leading-none"
                  style={{ color: ELEMENT_TONE[cycle.branch.element].text }}
                >
                  {cycle.branch.hanja}
                </span>
              </div>
              <div className={`mt-1 text-[10px] ${isCurrent ? "text-jade" : "text-inkSub"}`}>
                {cycle.ganji}
              </div>
              <div className="text-[9px] text-inkSub">{cycle.startYear}</div>
              {isCurrent && (
                <div className="mt-1 inline-block rounded-tile bg-jade px-1.5 text-[9px] font-bold leading-[1.6] text-white">
                  지금
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
