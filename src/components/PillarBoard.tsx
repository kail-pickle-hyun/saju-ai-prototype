import { ELEMENT_COLOR, type PillarView } from "@/lib/saju";

function PillarColumn({ pillar }: { pillar: PillarView }) {
  const stemColor = ELEMENT_COLOR[pillar.stem.element];
  const branchColor = ELEMENT_COLOR[pillar.branch.element];
  return (
    <div
      className={`relative flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-3 ${
        pillar.isDayMaster
          ? "border border-gold-300/40 bg-gold-300/[0.07]"
          : "border border-white/[0.07] bg-white/[0.025]"
      }`}
    >
      {pillar.isDayMaster && (
        <span className="absolute -top-2 rounded-full bg-gold-300 px-2 py-[2px] text-[10px] font-bold text-night-950">
          나
        </span>
      )}
      <span className="text-[10px] tracking-wide text-white/45">{pillar.label}</span>
      <span className="text-2xl font-semibold" style={{ color: stemColor }}>
        {pillar.stem.hanja}
      </span>
      <span className="text-[11px] text-white/55">{pillar.stem.ko}</span>
      <span className="my-[2px] h-px w-6 bg-white/10" />
      <span className="text-2xl font-semibold" style={{ color: branchColor }}>
        {pillar.branch.hanja}
      </span>
      <span className="text-[11px] text-white/55">{pillar.branch.ko}</span>
      <div className="mt-1 flex flex-col items-center gap-[2px]">
        <span className="text-[10px] text-white/45">{pillar.stem.tenGod}</span>
        <span className="text-[10px] text-white/30">{pillar.branch.tenGod}</span>
      </div>
      <span className="mt-1 text-[9px] text-white/25">{pillar.nayin}</span>
    </div>
  );
}

function EmptyColumn() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-white/10 bg-white/[0.015] px-1 py-3">
      <span className="text-[10px] tracking-wide text-white/30">시주</span>
      <span className="text-2xl font-semibold text-white/20">?</span>
      <span className="text-[10px] text-white/25">시간 모름</span>
    </div>
  );
}

export function PillarBoard({
  pillars,
}: {
  pillars: { year: PillarView; month: PillarView; day: PillarView; hour: PillarView | null };
}) {
  return (
    <div className="flex gap-2">
      <PillarColumn pillar={pillars.year} />
      <PillarColumn pillar={pillars.month} />
      <PillarColumn pillar={pillars.day} />
      {pillars.hour ? <PillarColumn pillar={pillars.hour} /> : <EmptyColumn />}
    </div>
  );
}
