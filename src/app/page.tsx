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
    icon: "性",
    title: "타고난 성향",
    body: "일간과 십성으로 보는 기본 결. 강점과 주의점을 구체적으로 짚어드려요.",
  },
  {
    icon: "緣",
    title: "연애·인연",
    body: "배우자궁과 인연의 자리로 보는 관계의 결. 어떤 사람이 오래 남는지 알려드려요.",
  },
  {
    icon: "運",
    title: "올해의 흐름",
    body: "세운과 대운으로 보는 지금 구간. 결정을 미룰 때와 밀어붙일 때를 구분해요.",
  },
  {
    icon: "慧",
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

/** 원국표 미리보기 — 시주·일주(나)·월주·년주 */
const PREVIEW_PILLARS = [
  { label: "시주", hanja: "甲午", ko: "갑오" },
  { label: "일주", hanja: "辛巳", ko: "신사", me: true },
  { label: "월주", hanja: "戊戌", ko: "무술" },
  { label: "년주", hanja: "丙子", ko: "병자" },
];

const PREVIEW_ELEMENTS = [
  { el: "목", ratio: 15, tone: "#3B7A57" },
  { el: "화", ratio: 35, tone: "#C0392B" },
  { el: "토", ratio: 25, tone: "#8D6E63" },
  { el: "금", ratio: 15, tone: "#78909C" },
  { el: "수", ratio: 10, tone: "#2980B9" },
];

export default function LandingPage() {
  return (
    <main className="sky relative min-h-dvh pb-10">
      {/* 상단 바 */}
      <header className="flex items-center justify-between border-b border-line px-5 pb-1 pt-4">
        <Link href="/" className="flex min-h-[44px] items-center gap-2">
          <span aria-hidden className="text-lg leading-none">
            🔮
          </span>
          <span className="text-[17px] font-extrabold tracking-tight text-ink">사주한끗</span>
        </Link>
        <span className="chip">무료 프로토타입</span>
      </header>

      {/* 히어로 */}
      <section className="px-5 pt-9 text-center">
        <p className="text-[10px] font-semibold tracking-[0.24em] text-jade">만세력 엔진 × AI</p>
        <h1 className="mx-auto mt-3 max-w-[330px] text-[26px] font-extrabold leading-[1.34] tracking-tight text-ink">
          타고난 한 끗이
          <br />
          인생의 방향을 바꿉니다
        </h1>
        <p className="mx-auto mt-3 max-w-[320px] text-[13px] leading-[1.8] text-inkSub">
          생년월일시 여덟 글자로 성향·연애·올해 흐름까지.
          <br />
          직접 계산한 만세력 위에 AI가 명확한 문장을 얹습니다.
        </p>

        <Link href="/funnel/intro" className="btn-primary mt-6">
          내 사주 보러 가기
          <span aria-hidden>→</span>
        </Link>
        <p className="mt-2.5 text-[11px] text-inkSub">무료 · 회원가입 없이 · 3분 소요</p>
      </section>

      {/* 원국표 미리보기 */}
      <section className="mt-8 px-5">
        <div className="card animate-fade-in [animation-delay:200ms]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[13.5px] font-bold text-ink">만세력 원국표 미리보기</h2>
            <span className="chip">예시</span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {PREVIEW_PILLARS.map((p) => (
              <div
                key={p.label}
                className={`flex flex-col items-center justify-center rounded-tile px-1 py-2.5 ${
                  p.me ? "border-2 border-jade bg-jadeSoft" : "border border-line bg-surfaceSub"
                }`}
              >
                <span className={`text-[10.5px] ${p.me ? "font-bold text-jade" : "text-inkSub"}`}>
                  {p.label}
                  {p.me && <span className="ml-0.5 font-bold">(나)</span>}
                </span>
                <span className="mt-1 text-[19px] font-extrabold leading-tight tracking-tight text-ink">
                  {p.hanja}
                </span>
                <span className="mt-0.5 text-[10.5px] text-inkSub">{p.ko}</span>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10.5px] text-inkSub">
              <span className="font-semibold text-ink">오행 분포</span>
              <span>목 15% 화 35% 토 25% 금 15% 수 10%</span>
            </div>
            <div className="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-surfaceSub">
              {PREVIEW_ELEMENTS.map((e) => (
                <span
                  key={e.el}
                  title={`${e.el} ${e.ratio}%`}
                  style={{ width: `${e.ratio}%`, backgroundColor: e.tone }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3단계 */}
      <section className="mt-9 px-5">
        <h2 className="text-[15px] font-extrabold tracking-tight text-ink">3분이면 끝납니다</h2>
        <div className="mt-3 overflow-hidden rounded-card border border-line bg-surface shadow-soft">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              className={`flex gap-3.5 px-4 py-3.5 ${i > 0 ? "border-t border-line" : ""}`}
            >
              <span className="w-6 shrink-0 pt-0.5 text-[12px] font-extrabold tracking-[0.08em] text-jade">
                {s.n}
              </span>
              <div>
                <p className="text-[13px] font-bold text-ink">{s.title}</p>
                <p className="mt-1 text-[12px] leading-[1.7] text-inkSub">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 기능 */}
      <section className="mt-9 px-5">
        <h2 className="text-[15px] font-extrabold tracking-tight text-ink">리포트에 담기는 것</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-4">
              <span
                aria-hidden
                className="grid h-8 w-8 place-items-center rounded-full bg-jadeSoft text-[15px] font-semibold leading-none text-jade"
              >
                {f.icon}
              </span>
              <p className="mt-2.5 text-[13px] font-bold text-ink">{f.title}</p>
              <p className="mt-1 text-[11.5px] leading-[1.65] text-inkSub">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 후기 */}
      <section className="mt-9 px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <h2 className="text-[15px] font-extrabold tracking-tight text-ink">먼저 본 사람들</h2>
          <span className="text-[10.5px] text-inkSub">(예시)</span>
        </div>
        <p className="mt-1 text-[10.5px] leading-relaxed text-inkSub">
          프로토타입 데모용 예시 후기입니다 (실제 이용자 후기 아님)
        </p>

        <div className="mt-3 flex flex-col gap-2.5">
          {REVIEWS.map((r) => (
            <article key={r.name} className="card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold text-ink">
                  {r.name} <span className="font-normal text-inkSub">{r.meta}</span>
                </span>
                <span aria-label={`별점 ${r.stars}점`} className="text-[10.5px] tracking-[0.08em] text-clay">
                  {"★".repeat(r.stars)}
                </span>
              </div>
              <p className="mt-1.5 text-[12px] leading-[1.75] text-inkSub">
                <span aria-hidden className="mr-0.5 text-clay">
                  “
                </span>
                {r.text}
                <span aria-hidden className="ml-0.5 text-clay">
                  ”
                </span>
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-9 px-5">
        <h2 className="text-[15px] font-extrabold tracking-tight text-ink">자주 묻는 질문</h2>
        <div className="card mt-3 px-4 py-1">
          {FAQ.map((item) => (
            <details key={item.q} className="group border-b border-line py-1 last:border-b-0">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-[13px] font-semibold leading-snug text-ink [&::-webkit-details-marker]:hidden">
                <span>
                  <span aria-hidden className="mr-1.5 font-bold text-jade">
                    Q
                  </span>
                  {item.q}
                </span>
                <span
                  aria-hidden
                  className="shrink-0 text-[16px] font-normal text-inkMuted transition group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-3 pl-[22px] pr-1 text-[12px] leading-[1.75] text-inkSub">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 마지막 CTA */}
      <section className="mt-9 px-5">
        <div className="rounded-panel bg-jade px-6 py-7 text-center">
          <p className="text-[16px] font-extrabold tracking-tight text-white">내 여덟 글자가 궁금하다면</p>
          <p className="mt-1.5 text-[12px] text-white/75">지금 바로 확인해 보세요. 무료입니다.</p>
          <Link
            href="/funnel/intro"
            className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-card bg-surface px-6 py-3.5 text-base font-bold text-jade no-underline transition active:opacity-90"
          >
            내 사주 보러 가기
            <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      {/* 푸터 */}
      <footer className="mt-9 px-5">
        <div className="hairline mb-4" />
        <p className="text-[10px] leading-[1.8] text-inkSub">
          사주한끗은 재미와 자기이해를 위한 서비스입니다. 의료·법률·투자 판단을 대신하지 않으며, 결과를
          근거로 한 중요한 결정은 본인의 판단과 전문가 상담을 우선해 주세요. 만 19세 미만은 보호자 동의 후
          이용해 주세요.
        </p>
        <p className="mt-3 text-[10px] text-inkSub">
          © {new Date().getFullYear()} 사주한끗 · 프로토타입 · 만세력 계산 엔진 자체 구현
        </p>
      </footer>
    </main>
  );
}
