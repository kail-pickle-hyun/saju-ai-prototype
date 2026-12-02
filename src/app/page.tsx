import Image from "next/image";
import Link from "next/link";

const REVIEWS = [
  {
    name: "김○○",
    meta: "27세 · 여",
    stars: 5,
    text: "연애운이 제일 궁금했는데, '내가 먼저 말을 아끼는 편'이라는 부분에서 소름 돋았어요. 상대에게 기대하는 기준이 정리됐어요.",
  },
  {
    name: "이○○",
    meta: "31세 · 남",
    stars: 5,
    text: "돈 얘기가 아니라 '버는 속도만큼 쓰는 속도'라고 짚어준 게 정확했어요. 올해 계획 세우는 데 도움됐습니다.",
  },
  {
    name: "박○○",
    meta: "24세 · 여",
    stars: 4,
    text: "만세력 원국표가 같이 나와서 신뢰가 갔어요. 다른 앱은 결과만 주는데 여기는 근거가 보여서 좋았어요.",
  },
  {
    name: "최○○",
    meta: "35세 · 남",
    stars: 5,
    text: "대운 흐름이 한눈에 보여서 지금이 어느 구간인지 알겠더라고요. 3분이면 끝나는 것도 좋았어요.",
  },
];

const FEATURES = [
  {
    icon: "🜂",
    title: "타고난 성향",
    body: "일간과 십성으로 보는 기본 결. 강점과 주의점을 구체적으로 짚어드려요.",
  },
  {
    icon: "♡",
    title: "연애·인연",
    body: "배우자궁과 인연의 자리로 보는 관계의 결. 어떤 사람이 오래 남는지 알려드려요.",
  },
  {
    icon: "☀",
    title: "올해의 흐름",
    body: "세운과 대운으로 보는 지금 구간. 결정을 미룰 때와 밀어붙일 때를 구분해요.",
  },
  {
    icon: "✧",
    title: "지금의 조언",
    body: "부족한 오행을 채우는 생활 습관과 행운 포인트까지 한 장에 정리합니다.",
  },
];

const STEPS = [
  { n: "01", title: "생년월일 입력", body: "양력·음력 모두 가능해요. 태어난 시간을 몰라도 볼 수 있습니다." },
  { n: "02", title: "만세력 계산", body: "입춘과 24절기 입절 시각 기준으로 사주 여덟 글자를 직접 계산해요." },
  { n: "03", title: "AI 리포트", body: "계산된 원국을 AI가 읽기 쉬운 문장으로 풀어 씁니다." },
];

const FAQ = [
  {
    q: "태어난 시간을 모르면 어떻게 하나요?",
    a: "시주를 제외한 세 기둥(년·월·일)으로 계산합니다. 결과 화면에 '시간 모름'으로 표시되고, 절입일과 가까운 날이면 그 점도 함께 안내합니다.",
  },
  {
    q: "음력 생일도 되나요?",
    a: "됩니다. 음력과 윤달을 선택하면 양력으로 자동 변환해 계산하고, 변환된 날짜를 결과 화면에 표시합니다.",
  },
  {
    q: "사주가 정확한가요?",
    a: "만세력 계산은 한국천문연구원의 24절기 시각과 분 단위로 대조해 검증했습니다. 다만 풀이는 재미와 자기이해를 위한 것이지, 미래를 확정하는 예언이 아닙니다.",
  },
  {
    q: "결제는 언제 붙나요?",
    a: "이 프로토타입은 무료입니다. 상세 풀이·궁합·택일 같은 유료 기능은 토스페이먼츠/포트원 결제를 붙여 확장할 수 있게 설계해 두었습니다.",
  },
];

export default function LandingPage() {
  return (
    <main className="sky stars relative min-h-dvh overflow-hidden pb-28">
      {/* 상단 바 */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-2">
          <span className="text-lg">🔮</span>
          <span className="text-sm font-bold tracking-tight text-white">사주한끗</span>
        </div>
        <span className="chip border-gold-300/25 bg-gold-300/10 text-gold-200">무료 프로토타입</span>
      </header>

      {/* 히어로 */}
      <section className="relative z-10 px-5 pt-5">
        <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-night-900 shadow-glow">
          <Image
            src="/hero-character.jpg"
            alt="밤하늘 아래에서 여덟 글자를 읽는 모습"
            width={760}
            height={1350}
            priority
            className="h-[430px] w-full object-cover object-[50%_26%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="text-[10px] tracking-[0.22em] text-lilac-300/80">만세력 엔진 × AI</p>
            <h1 className="mt-2 text-[27px] font-extrabold leading-[1.3] tracking-tight text-white">
              타고난 한 끗이
              <br />
              <span className="bg-gradient-to-r from-gold-200 via-gold-300 to-lilac-300 bg-clip-text text-transparent">
                인생의 방향을 바꿉니다
              </span>
            </h1>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/65">
              생년월일시 여덟 글자로 성향·연애·올해 흐름까지.
              <br />
              직접 계산한 만세력 위에 AI가 문장을 얹습니다.
            </p>
          </div>
        </div>

        <div className="mt-5">
          <Link href="/funnel/intro" className="btn-primary">
            내 사주 보러 가기
            <span aria-hidden>→</span>
          </Link>
          <p className="mt-3 text-center text-[11px] text-white/35">무료 · 회원가입 없이 · 3분 소요</p>
        </div>
      </section>

      {/* 원국표 미리보기 */}
      <section className="relative z-10 mt-10 px-5">
        <div className="card animate-fade-in p-5 [animation-delay:260ms]">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] text-white/45">이런 결과가 나옵니다</span>
            <span className="text-[10px] text-white/25">예시 원국</span>
          </div>
          <div className="flex gap-2">
            {[
              { label: "년주", stem: "丙", branch: "子", sc: "#f87171", bc: "#60a5fa" },
              { label: "월주", stem: "戊", branch: "戌", sc: "#fbbf24", bc: "#fbbf24" },
              { label: "일주", stem: "辛", branch: "巳", sc: "#e5e7eb", bc: "#f87171", me: true },
              { label: "시주", stem: "甲", branch: "午", sc: "#4ade80", bc: "#f87171" },
            ].map((p) => (
              <div
                key={p.label}
                className={`flex flex-1 flex-col items-center rounded-2xl border py-3 ${
                  p.me ? "border-gold-300/40 bg-gold-300/[0.07]" : "border-white/[0.07] bg-white/[0.02]"
                }`}
              >
                <span className="text-[10px] text-white/40">{p.label}</span>
                <span className="mt-1 text-xl font-semibold" style={{ color: p.sc }}>
                  {p.stem}
                </span>
                <span className="h-px w-5 bg-white/10" />
                <span className="text-xl font-semibold" style={{ color: p.bc }}>
                  {p.branch}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            {[
              { el: "목", c: "#4ade80" },
              { el: "화", c: "#f87171" },
              { el: "토", c: "#fbbf24" },
              { el: "금", c: "#e5e7eb" },
              { el: "수", c: "#60a5fa" },
            ].map((e) => (
              <div key={e.el} className="flex-1">
                <div className="h-1.5 rounded-full" style={{ backgroundColor: e.c, opacity: 0.75 }} />
                <p className="mt-1 text-center text-[10px] text-white/35">{e.el}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 후기 */}
      <section className="relative z-10 mt-12">
        <div className="px-5">
          <h2 className="text-base font-bold text-white/90">먼저 본 사람들</h2>
          <p className="mt-1 text-[11px] text-white/35">
            프로토타입 데모용 예시 후기입니다 (실제 이용자 후기 아님)
          </p>
        </div>
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto px-5 pb-2">
          {REVIEWS.map((r) => (
            <article key={r.name} className="card w-[248px] shrink-0 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/80">
                  {r.name} <span className="font-normal text-white/35">{r.meta}</span>
                </span>
                <span className="text-[11px] text-gold-300">{"★".repeat(r.stars)}</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-white/60">{r.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3단계 */}
      <section className="relative z-10 mt-12 px-5">
        <h2 className="text-base font-bold text-white/90">3분이면 끝납니다</h2>
        <div className="mt-4 flex flex-col gap-3">
          {STEPS.map((s) => (
            <div key={s.n} className="card-soft flex gap-4 p-4">
              <span className="text-sm font-bold text-gold-300/80">{s.n}</span>
              <div>
                <p className="text-[13px] font-semibold text-white/85">{s.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-white/50">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 기능 */}
      <section className="relative z-10 mt-12 px-5">
        <h2 className="text-base font-bold text-white/90">리포트에 담기는 것</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-4">
              <span className="text-lg text-gold-300">{f.icon}</span>
              <p className="mt-2 text-[13px] font-semibold text-white/85">{f.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/45">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="relative z-10 mt-12 px-5">
        <h2 className="text-base font-bold text-white/90">자주 묻는 질문</h2>
        <div className="mt-4 flex flex-col gap-2">
          {FAQ.map((item) => (
            <details key={item.q} className="card-soft group p-4">
              <summary className="cursor-pointer list-none text-[13px] font-medium text-white/80 marker:hidden">
                <span className="mr-2 text-gold-300/70">Q</span>
                {item.q}
              </summary>
              <p className="mt-2 pl-5 text-[12px] leading-relaxed text-white/50">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 마지막 CTA */}
      <section className="relative z-10 mt-12 px-5">
        <div className="rounded-3xl border border-lilac-300/25 bg-gradient-to-br from-lilac-400/15 to-transparent p-6 text-center">
          <p className="text-[15px] font-bold text-white">내 여덟 글자가 궁금하다면</p>
          <p className="mt-1 text-[12px] text-white/55">지금 바로 확인해 보세요. 무료입니다.</p>
          <Link href="/funnel/intro" className="btn-primary mt-5">
            내 사주 보러 가기
          </Link>
        </div>
      </section>

      {/* 푸터 */}
      <footer className="relative z-10 mt-10 px-5 pb-8">
        <div className="hairline mb-4" />
        <p className="text-[10px] leading-relaxed text-white/30">
          사주한끗은 재미와 자기이해를 위한 서비스입니다. 의료·법률·투자 판단을 대신하지 않으며, 결과를
          근거로 한 중요한 결정은 본인의 판단과 전문가 상담을 우선해 주세요. 만 19세 미만은 보호자 동의 후
          이용해 주세요.
        </p>
        <p className="mt-3 text-[10px] text-white/20">
          © {new Date().getFullYear()} 사주한끗 · 프로토타입 · 만세력 계산 엔진 자체 구현
        </p>
      </footer>

      {/* 모바일 고정 CTA */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[480px] bg-gradient-to-t from-night-950 via-night-950/95 to-transparent px-5 pb-5 pt-8">
        <Link href="/funnel/intro" className="btn-primary">
          내 사주 보러 가기
          <span aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
