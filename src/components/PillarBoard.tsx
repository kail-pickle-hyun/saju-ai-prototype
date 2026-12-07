import type { PillarView } from "@/lib/saju";
import { ELEMENT_TONE } from "./elementTone";

function PillarColumn({ pillar }: { pillar: PillarView }) {
  const stemTone = ELEMENT_TONE[pillar.stem.element];
  const branchTone = ELEMENT_TONE[pillar.branch.element];
  return (
    <div
      className={`flex flex-1 flex-col items-center rounded-tile px-1 py-2 text-center ${
        pillar.isDayMaster ? "border-2 border-jade bg-jadeSoft" : "border border-line bg-surfaceSub"
      }`}
    >
      {/* 기둥 이름 + '나' 배지 — 겹치지 않게 한 줄에 나란히 */}
      <div className="flex items-center gap-1">
        <span className={`text-[10px] ${pillar.isDayMaster ? "font-bold text-jade" : "text-inkSub"}`}>
          {pillar.label}
        </span>
        {pillar.isDayMaster && (
          <span className="rounded bg-jade px-1 py-px text-[9px] font-bold leading-[1.5] text-white">
            나
          </span>
        )}
      </div>

      <span
        className="pill mt-1.5"
        style={{ backgroundColor: stemTone.solid }}
        title={`천간 ${pillar.stem.tenGod}`}
      >
        {pillar.stem.tenGod}
      </span>
      <span className="mt-1 text-[21px] font-extrabold leading-none" style={{ color: stemTone.text }}>
        {pillar.stem.hanja}
      </span>
      <span className="mt-0.5 text-[9.5px] text-inkSub">{pillar.stem.ko}</span>

      <span aria-hidden className="my-1.5 h-px w-5 bg-lineStrong/70" />

      <span
        className="pill"
        style={{ backgroundColor: branchTone.solid }}
        title={`지지 ${pillar.branch.tenGod}`}
      >
        {pillar.branch.tenGod}
      </span>
      <span className="mt-1 text-[21px] font-extrabold leading-none" style={{ color: branchTone.text }}>
        {pillar.branch.hanja}
      </span>
      <span className="mt-0.5 text-[9.5px] text-inkSub">{pillar.branch.ko}</span>

      <span className="mt-1.5 text-[9px] leading-tight text-inkSub">{pillar.nayin}</span>
    </div>
  );
}

function EmptyColumn() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-tile border border-dashed border-lineStrong bg-surface/60 px-1 py-2 text-center">
      <span className="text-[10px] text-inkSub">시주</span>
      <span className="text-[21px] font-extrabold leading-none text-inkMuted">?</span>
      <span className="text-[9.5px] leading-tight text-inkSub">시간 모름</span>
    </div>
  );
}

export function PillarBoard({
  pillars,
}: {
  pillars: { year: PillarView; month: PillarView; day: PillarView; hour: PillarView | null };
}) {
  return (
    <div className="flex gap-1.5">
      {/* 전통 만세력 배열: 시 · 일 · 월 · 년 (오른쪽이 년주) */}
      {pillars.hour ? <PillarColumn pillar={pillars.hour} /> : <EmptyColumn />}
      <PillarColumn pillar={pillars.day} />
      <PillarColumn pillar={pillars.month} />
      <PillarColumn pillar={pillars.year} />
    </div>
  );
}
