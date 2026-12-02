import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "사주한끗 — 여덟 글자를 읽는 시간",
};

export default function IntroPage() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-night-950">
      {/* 배경 */}
      <Image
        src="/hero-intro.jpg"
        alt=""
        fill
        priority
        className="object-cover object-[50%_40%] opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-night-950/85 via-night-950/55 to-night-950" />

      <div className="relative z-10 flex items-center justify-between px-5 pt-6">
        <Link href="/" className="text-xs text-white/50">
          ← 처음으로
        </Link>
        <Link href="/funnel/input" className="text-xs text-white/50">
          건너뛰기
        </Link>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-end px-7 pb-4 text-center">
        <p className="animate-fade-up text-[13px] leading-loose text-white/60 [animation-delay:400ms]">
          태어난 순간,
        </p>
        <p className="animate-fade-up mt-2 text-[25px] font-bold leading-snug text-white [animation-delay:1200ms]">
          하늘에는 여덟 글자가
          <br />
          새겨집니다
        </p>
        <p className="animate-fade-up mt-5 text-[13px] leading-relaxed text-white/55 [animation-delay:2400ms]">
          그 글자가 오늘의 당신을 만듭니다.
          <br />
          같은 날 태어나도 시각이 다르면 다른 사람이 되듯이.
        </p>

        <div className="animate-fade-up mt-10 [animation-delay:3400ms]">
          <p className="text-[12px] text-lilac-200/85">당신의 여덟 글자를 읽어드릴게요</p>
        </div>
      </div>

      <div className="relative z-10 px-5 pb-8 pt-6">
        <Link href="/funnel/input" className="btn-primary animate-fade-up [animation-delay:4000ms]">
          시작하기
          <span aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
