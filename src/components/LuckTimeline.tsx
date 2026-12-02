import { ELEMENT_COLOR, type SajuChart } from "@/lib/saju";

export function LuckTimeline({ chart }: { chart: SajuChart }) {
  const currentYear = new Date().getFullYear();
  return (
    <div className="card p-5">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/85">대운의 흐름</h3>
        <span className="text-[11px] text-white/40">
          {chart.luck.direction} · 대운수 {chart.luck.startAgeExact}
        </span>
      </div>
      <p className="mb-3 text-[11px] leading-relaxed text-white/35">
        10년마다 바뀌는 큰 흐름입니다. 출생 시각에서 {chart.luck.direction === "순행" ? "다음" : "직전"} 절입(
        {chart.luck.basis.time})까지 {chart.luck.basis.daysFromBirth}일을 3일=1년으로 환산했습니다.
      </p>

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {chart.luck.cycles.map((cycle, idx) => {
          const isCurrent = currentYear >= cycle.startYear && currentYear < cycle.startYear + 10;
          return (
            <div
              key={idx}
              className={`min-w-[74px] shrink-0 rounded-xl border px-2 py-3 text-center ${
                isCurrent
                  ? "border-gold-300/50 bg-gold-300/10"
                  : "border-white/[0.07] bg-white/[0.025]"
              }`}
            >
              <div className="text-[10px] text-white/40">{cycle.startAge}세~</div>
              <div className="mt-1 flex items-center justify-center gap-[2px]">
                <span className="text-lg font-semibold" style={{ color: ELEMENT_COLOR[cycle.stem.element] }}>
                  {cycle.stem.hanja}
                </span>
                <span className="text-lg font-semibold" style={{ color: ELEMENT_COLOR[cycle.branch.element] }}>
                  {cycle.branch.hanja}
                </span>
              </div>
              <div className="mt-1 text-[10px] text-white/50">{cycle.ganji}</div>
              <div className="text-[9px] text-white/25">{cycle.startYear}</div>
              {isCurrent && (
                <div className="mt-1 inline-block rounded-full bg-gold-300 px-1.5 text-[9px] font-bold text-night-950">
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
