import Link from "next/link";

export const metadata = {
  title: "사주한끗 — 여덟 글자를 읽는 시간",
};

export default function IntroPage() {
  return (
    <main className="sky relative flex min-h-dvh flex-col">
      <div className="flex items-center justify-between px-5 pt-3">
        <Link href="/" className="inline-flex min-h-[44px] items-center text-xs text-inkSub">
          ← 처음으로
        </Link>
        <Link href="/funnel/input" className="inline-flex min-h-[44px] items-center text-xs text-inkSub">
          건너뛰기
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-center px-7 py-10 text-center">
        <span
          aria-hidden
          className="animate-fade-up mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-[19px] shadow-soft"
        >
          📜
        </span>

        <p className="animate-fade-up mt-7 text-[12.5px] tracking-[0.08em] text-inkSub [animation-delay:300ms]">
          태어난 순간,
        </p>
        <h1 className="animate-fade-up mt-2 text-[27px] font-extrabold leading-[1.42] tracking-tight text-ink [animation-delay:900ms]">
          하늘에는 여덟 글자가
          <br />
          새겨집니다
        </h1>

        <span aria-hidden className="animate-fade-up mx-auto mt-7 block h-px w-10 bg-lineStrong [animation-delay:1500ms]" />

        <p className="animate-fade-up mt-6 text-[13px] leading-[1.95] text-inkSub [animation-delay:1800ms]">
          그 글자가 오늘의 당신을 만듭니다.
          <br />
          같은 날 태어나도 시각이 다르면 다른 사람이 되듯이.
        </p>

        <p className="animate-fade-up mt-10 text-[12px] font-semibold text-jade [animation-delay:2600ms]">
          당신의 여덟 글자를 읽어드릴게요
        </p>
      </div>

      <div className="px-5 pb-8 pt-6">
        <Link href="/funnel/input" className="btn-primary animate-fade-up [animation-delay:3000ms]">
          시작하기
          <span aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
