import { ELEMENTS, ELEMENT_HANJA, ELEMENT_TRAIT, type SajuChart } from "@/lib/saju";
import { ELEMENT_TONE } from "./elementTone";

export function ElementBars({ chart }: { chart: SajuChart }) {
  const { counts, weighted, missing } = chart.elements;
  const max = Math.max(1, ...ELEMENTS.map((el) => counts[el]));

  return (
    <div className="card">
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <h3 className="text-[13px] font-bold text-ink">오행 분포</h3>
        <span className="text-[10px] text-inkSub">8글자 기준 · 막대는 지장간 가중치</span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {ELEMENTS.map((el) => {
          const tone = ELEMENT_TONE[el];
          const ratio = counts[el] / max;
          const weightRatio = Math.min(1, weighted[el] / 3);
          return (
            <div key={el} className="flex items-center gap-2.5">
              <div className="flex w-[46px] shrink-0 items-baseline gap-1">
                <span className="text-[15px] font-bold leading-none" style={{ color: tone.text }}>
                  {ELEMENT_HANJA[el]}
                </span>
                <span className="text-[10.5px] text-inkSub">{el}</span>
              </div>

              <div className="flex-1">
                <div className="relative h-2.5 overflow-hidden rounded-full bg-surfaceSub">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full opacity-25"
                    style={{ width: `${weightRatio * 100}%`, backgroundColor: tone.text }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{
                      width: `${Math.max(ratio * 100, counts[el] === 0 ? 0 : 6)}%`,
                      backgroundColor: tone.solid,
                    }}
                  />
                </div>
                <span className="mt-1 block text-[9.5px] leading-none text-inkSub">
                  {ELEMENT_TRAIT[el]}
                </span>
              </div>

              <span className="w-5 shrink-0 text-right text-[11.5px] font-bold text-ink">
                {counts[el]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {chart.elements.missing.length ? (
          <span className="chip border border-clay/25 bg-claySoft text-clay">
            비어 있는 오행 · {missing.join(", ")}
          </span>
        ) : (
          <span className="chip border border-line bg-surfaceSub">오행이 모두 있습니다</span>
        )}
        <span className="chip">가장 강한 기운 · {chart.elements.dominant}</span>
      </div>
    </div>
  );
}

export function StrengthMeter({ chart }: { chart: SajuChart }) {
  const { strength } = chart;
  const tone =
    strength.label === "신강" ? "#C0392B" : strength.label === "신약" ? "#2980B9" : "#3B7A57";
  return (
    <div className="card">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-ink">일간의 힘</h3>
        <span className="text-[11.5px] font-bold" style={{ color: tone }}>
          {strength.label} · {strength.score}점
        </span>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surfaceSub">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${strength.score}%`, backgroundColor: tone }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-inkSub">
        <span>신약</span>
        <span>중화</span>
        <span>신강</span>
      </div>
      <p className="mt-3 text-[12.5px] leading-[1.8] text-inkSub">{strength.detail}</p>
    </div>
  );
}
