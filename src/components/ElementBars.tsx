import { ELEMENTS, ELEMENT_COLOR, ELEMENT_HANJA, ELEMENT_TRAIT, type SajuChart } from "@/lib/saju";

export function ElementBars({ chart }: { chart: SajuChart }) {
  const { counts, weighted, missing } = chart.elements;
  const max = Math.max(1, ...ELEMENTS.map((el) => counts[el]));

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-end justify-between">
        <h3 className="text-sm font-semibold text-white/85">오행 분포</h3>
        <span className="text-[11px] text-white/40">8글자 기준 · 막대는 지장간 가중치</span>
      </div>

      <div className="flex flex-col gap-3">
        {ELEMENTS.map((el) => {
          const ratio = counts[el] / max;
          const weightRatio = Math.min(1, weighted[el] / 3);
          return (
            <div key={el} className="flex items-center gap-3">
              <div className="flex w-12 items-center gap-1">
                <span className="text-base font-semibold" style={{ color: ELEMENT_COLOR[el] }}>
                  {ELEMENT_HANJA[el]}
                </span>
                <span className="text-[11px] text-white/45">{el}</span>
              </div>
              <div className="relative h-6 flex-1 overflow-hidden rounded-lg bg-white/[0.05]">
                <div
                  className="absolute inset-y-0 left-0 rounded-lg opacity-30"
                  style={{ width: `${weightRatio * 100}%`, backgroundColor: ELEMENT_COLOR[el] }}
                />
                <div
                  className="absolute inset-y-[3px] left-0 rounded-md"
                  style={{
                    width: `${Math.max(ratio * 100, counts[el] === 0 ? 0 : 6)}%`,
                    backgroundColor: ELEMENT_COLOR[el],
                  }}
                />
                <span className="absolute inset-y-0 left-2 flex items-center text-[10px] text-white/60">
                  {ELEMENT_TRAIT[el]}
                </span>
              </div>
              <span className="w-6 text-right text-xs font-semibold text-white/70">{counts[el]}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {chart.elements.missing.length ? (
          <span className="chip border-rose-300/30 bg-rose-300/10 text-rose-100">
            비어 있는 오행 · {missing.join(", ")}
          </span>
        ) : (
          <span className="chip border-emerald-300/30 bg-emerald-300/10 text-emerald-100">
            오행이 모두 있습니다
          </span>
        )}
        <span className="chip">가장 강한 기운 · {chart.elements.dominant}</span>
      </div>
    </div>
  );
}

export function StrengthMeter({ chart }: { chart: SajuChart }) {
  const { strength } = chart;
  const tone =
    strength.label === "신강" ? "#f0b45c" : strength.label === "신약" ? "#7dd3fc" : "#a7f3d0";
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/85">일간의 힘</h3>
        <span className="text-xs font-bold" style={{ color: tone }}>
          {strength.label} · {strength.score}점
        </span>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${strength.score}%`, backgroundColor: tone }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-white/35">
        <span>신약</span>
        <span>중화</span>
        <span>신강</span>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-white/60">{strength.detail}</p>
    </div>
  );
}
