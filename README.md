# 🔮 사주한끗 — AI 사주 퍼널 프로토타입

사주타이트(sajutight.me) 스타일의 **모바일 퍼스트 AI 사주 퍼널**을 Next.js 로 만든 프로토타입입니다.
운세 문구를 그럴듯하게 지어내는 대신, **만세력(사주팔자)을 직접 계산하는 엔진**을 먼저 만들고
그 계산 결과 위에 AI 리포트를 얹었습니다.

- 랜딩 → 인트로 → 입력 → 결과 4단계 퍼널
- 양력/음력을 모두 지원하고, 음력·윤달은 양력으로 자동 변환
- 입춘·24절기 입절 시각 기준으로 년주·월주를 계산 (한국천문연구원 발표값과 분 단위 대조 완료)
- API 키가 없어도 동작하는 mock 리포트 (퍼널 데모용)
- Vercel 원클릭 배포 가능한 표준 Next.js 구조

> ⚠️ 재미와 자기이해를 위한 서비스입니다. 의료·법률·투자 판단의 근거가 아닙니다.

---

## 1. 화면 흐름

| 경로 | 화면 | 내용 |
| --- | --- | --- |
| `/` | 랜딩 | 캐릭터 히어로, 후기 카드(데모용 예시), 3단계 안내, FAQ, 고정 CTA |
| `/funnel/intro` | 인트로 컷씬 | 배경 이미지 위로 문장이 순차 등장, 시작 버튼 |
| `/funnel/input` | 입력 | 이름·성별·양/음력(윤달)·생년월일·태어난 시진(또는 모름)·관심 주제·고급 설정 |
| `/result` | 결과 | 원국표(사주 8글자) · 십성 · 오행 분포 · 신강/신약 · 대운 타임라인 · AI 리포트 · 유료 확장 자리 |
| `POST /api/saju/report` | API | 만세력 계산 + AI 리포트 생성 (JSON) |

결과 화면은 서버 컴포넌트에서 만세력을 계산해 HTML 로 그리고, AI 리포트만 클라이언트에서
비동기로 받아옵니다(로딩 스켈레톤 → 카드).

---

## 2. 아키텍처

```
src/
├─ app/
│  ├─ page.tsx                    랜딩
│  ├─ funnel/intro/page.tsx       인트로 컷씬
│  ├─ funnel/input/page.tsx       입력 폼 (client)
│  ├─ result/page.tsx             결과 (server, searchParams 로 계산)
│  └─ api/saju/report/route.ts    계산 + 리포트 API
├─ components/
│  ├─ PillarBoard.tsx             원국표
│  ├─ ElementBars.tsx             오행 분포 / 신강약 미터
│  ├─ LuckTimeline.tsx            대운 타임라인
│  └─ ReportView.tsx              AI 리포트 (fetch + 스켈레톤 + 재시도)
└─ lib/
   ├─ saju/                       ★ 만세력 계산 엔진 (외부 의존성 0)
   │  ├─ constants.ts             천간·지지·지장간·오행·납음
   │  ├─ solarTerms.ts            12절 입절 시각 조회
   │  ├─ lunar.ts                 음력 → 양력 변환
   │  ├─ dayPillar.ts             율리우스일 기반 일진
   │  ├─ fourPillars.ts           년·월·일·시주 + 진태양시 보정
   │  ├─ tenGods.ts               십성
   │  ├─ elements.ts              오행 분포 · 신강/신약
   │  ├─ luck.ts                  대운(순행/역행·대운수·10주기)
   │  ├─ index.ts                 calculateSaju() 진입점
   │  └─ data/                    절기 표 · 음력 표 (생성 스크립트로 재생성)
   └─ ai/
      ├─ prompt.ts                만세력 → 프롬프트 직렬화
      ├─ normalize.ts             AI 응답 sections 정규화 (배열·객체 맵 모두)
      ├─ gemini.ts                Gemini API 호출 (무료 티어, 기본 경로)
      ├─ openai.ts                Chat Completions 호출 + 응답 검증 (대안)
      ├─ mock.ts                  API 키 없을 때의 결정적 폴백 리포트
      └─ index.ts                 generateReport()
```

### 계산 규칙 (요약)

| 항목 | 규칙 |
| --- | --- |
| 년주 | **입춘 입절 시각** 기준. 입춘 전 출생은 전년도 간지 |
| 월주 | **12절(節) 입절 시각** 기준. 월간은 오호둔법(五虎遁) |
| 일주 | 율리우스일 기반. 2000-01-01 = 戊午일. 기본은 **자정(00:00)** 교체, 옵션으로 야자시설(23:00) |
| 시주 | 시지 + 오서둔법(五鼠遁). 23시는 자시 |
| 오행 | 8글자 개수 + 지장간 가중치(합 8.0) 동시 제공 |
| 십성 | 천간 10자, 지지는 **정기(正氣)** 기준 |
| 대운 | 양남음녀 순행 / 대운수 = 절입까지 일수 ÷ 3 (3일=1년) |
| 강약 | 비겁+인성 비중 + 월령 가점(±5) → 신강/중화/신약 (참고용 휴리스틱) |

자세한 정의와 근거는 **[docs/ENGINE.md](docs/ENGINE.md)** 에 정리했습니다.

### 데이터 표

절기 시각과 음력 월 길이는 런타임에 천문 계산을 하지 않고 **표로 미리 계산해 둡니다**
(정확도·속도·재현성). 표는 스크립트로 다시 만들 수 있습니다.

```bash
python3 scripts/generate_solar_terms.py   # 1899–2101년 12절 입절 시각 (KST, 분 단위)
python3 scripts/generate_lunar_table.py   # 1900–2100년 음력 월 길이
python3 scripts/generate_fixtures.py      # 검증용 기준값 62개 (lunar_python 대조)
```

---

## 3. 검증

만세력은 **틀리면 바로 티가 나는** 부분이라, 엔진과 데이터를 여러 경로로 교차검증했습니다.

```bash
npm run verify            # TypeScript 엔진 자기검증 99건
python3 scripts/verify_saju.py   # 독립 구현(파이썬) + lunar_python 대조 86,629건
```

| 검사 | 건수 | 결과 |
| --- | --- | --- |
| 절기 표 vs 한국천문연구원(KASI) 발표 시각 | 17 | 일치 (분 단위) |
| 절기 표 vs lunar_python 재계산 (1899–2101, 12절 전수) | 2,436 | 불일치 0 |
| 사주 네 기둥 vs lunar_python (무작위 + 경계 3,011건) | 3,011 | 불일치 0 |
| 일진 전수 (1900–2100, 매일) | 73,414 | 불일치 0 |
| 음력→양력 (1900–2100, 모든 월 1일·중간·마지막) | 7,458 | 불일치 0 |
| TypeScript ↔ 파이썬 독립 구현 대조 | 248 | 불일치 0 |
| 대운 순행/역행 규칙 표본 | 62 | 일치 |
| 내부 불변식 (오행 합계·십성 기준표·납음·시간 모름 처리 등) | 15 | 통과 |

전체 내역은 **[docs/VERIFICATION.md](docs/VERIFICATION.md)** 참고.

---

## 4. 로컬 실행

```bash
# Node.js 20.9+ (Next.js 15)
npm install
cp .env.example .env.local     # GEMINI_API_KEY 는 없어도 됩니다
npm run dev                    # http://localhost:3000
```

```bash
npm run build && npm start     # 프로덕션 빌드 확인
npm run verify                 # 엔진 검증
```

### 환경변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `GEMINI_API_KEY` | ✕ | Google Gemini API 키(무료 티어). 있으면 Gemini 로 실제 생성, 없으면 다음 후보로 폴백 |
| `GEMINI_MODEL` | ✕ | 기본 `gemini-3.5-flash-lite` |
| `OPENAI_API_KEY` | ✕ | 대안. Gemini 키가 없거나 실패할 때만 사용. 둘 다 없으면 mock 리포트 |
| `OPENAI_MODEL` | ✕ | 기본 `gpt-4o-mini` |
| `NEXT_PUBLIC_TOSS_CLIENT_KEY` 등 | ✕ | 결제 연결 시 사용 (아래 5장) |

---

## 5. Vercel 배포

1. 이 저장소를 GitHub 에 올린 뒤 [vercel.com/new](https://vercel.com/new) 에서 **Import**.
2. Framework Preset 은 자동으로 **Next.js** 로 잡힙니다. 빌드 설정은 그대로 두면 됩니다.
3. Environment Variables 에 `GEMINI_API_KEY` 를 넣으면 AI 리포트가 켜집니다. (비워 두면 mock)
4. Deploy.

CLI 로 하려면:

```bash
npm i -g vercel
vercel            # 프리뷰
vercel --prod     # 프로덕션
```

별도 서버·DB 가 없어서(계산은 모두 요청 시점에 수행) 무료 플랜에서도 그대로 돌아갑니다.

---

## 6. 추후 확장 — 결제 붙이는 법

지금 결과 화면의 "더 깊은 풀이" 카드가 결제 진입점 자리입니다. 붙이는 순서만 정리하면:

### (a) 토스페이먼츠 (국내 카드·간편결제)

1. [토스페이먼츠 개발자센터](https://developers.tosspayments.com) 에서 상점 키 발급
   (`NEXT_PUBLIC_TOSS_CLIENT_KEY`, `TOSS_SECRET_KEY`).
2. `npm i @tosspayments/payment-sdk`
3. 잠금 카드의 버튼에서 결제창 호출:

```tsx
import { loadTossPayments } from "@tosspayments/payment-sdk";

const toss = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!);
await toss.requestPayment("카드", {
  amount: 4900,
  orderId: `saju-${crypto.randomUUID()}`,
  orderName: "사주 상세 풀이",
  customerName: chart.name,
  successUrl: `${location.origin}/result/premium?status=success`,
  failUrl: `${location.origin}/result/premium?status=fail`,
});
```

4. 서버 라우트(`/api/payment/confirm`)에서 `paymentKey`·`orderId`·`amount` 로 승인 API 호출 →
   승인 응답의 금액과 주문 금액을 **반드시 비교**한 뒤 잠금을 해제.

### (b) 포트원 (여러 PG 를 한 번에)

1. [포트원 콘솔](https://admin.portone.io) 에서 채널·키 발급
   (`NEXT_PUBLIC_PORTONE_IMP_CODE`, `PORTONE_API_SECRET`).
2. `npm i @portone/browser-sdk`
3. `PortOne.requestPayment({ storeId, channelKey, paymentId, orderName, totalAmount, currency: "CURRENCY_KRW", payMethod: "CARD" })`
4. 웹훅(`POST /api/payment/webhook`)에서 `paymentId` 로 결제 단건 조회 후 금액 검증 → 잠금 해제.

두 방식 모두 **금액 검증은 서버에서** 하고, 결제 결과는 DB(없으면 서명된 쿠키)에 남기는 것을 권합니다.
이 프로토타입에는 DB 가 없으므로, 실제 수익화 단계에서는 Supabase/Prisma 등을 붙이는 편이 좋습니다.

---

## 7. 추후 확장 — AI 이미지 생성 붙이는 법

리포트의 성향 카드에 "이 사람의 상징 동물/분위기" 이미지를 생성해 붙일 수 있습니다.

1. `OPENAI_API_KEY` 로 Images API(`gpt-image-1`) 호출:

```ts
const res = await fetch("https://api.openai.com/v1/images/generations", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "gpt-image-1",
    prompt: `${chart.elements.dominant} 기운이 강한 ${chart.dayMaster.stem.ko} 일간의 상징, 한국 전통 수묵화 풍, 텍스트 없음`,
    size: "1024x1024",
  }),
});
```

2. 결과를 `public/generated/{hash}.png` 로 캐시(같은 사주면 다시 만들지 않음)하고 리포트 카드에 표시.
3. 생성 이미지는 비용이 발생하므로 **유료 플랜 전용**으로 두는 것을 권합니다.

---

## 8. 지원 범위와 한계

- **지원 기간**: 1900–2100년. 절기 표는 1899–2101년을 담고 있어 연말·연초 경계도 안전합니다.
- **절기 시각**: 분 단위. 초 단위는 반올림했습니다(한국천문연구원 표기 방식과 동일).
- **일주 교체**: 기본은 자정(00:00) 기준. 23:00 기준(야자시설)을 쓰는 유파는 입력 화면 고급 설정에서
  바꿀 수 있습니다.
- **진태양시**: 옵션. 경도 보정 + 균시차(NOAA 근사식, 오차 ±1분)를 적용합니다. 기본은 표준시.
- **지지의 십성**: 정기(正氣) 기준입니다. 여기·중기까지 반영한 세밀한 해석은 넣지 않았습니다.
- **신강/신약**: 용신을 정하는 정밀 산출이 아니라 화면 요약용 휴리스틱입니다. 유료 기능으로 확장할 때
  조후·통관까지 반영한 엔진으로 교체하는 것을 권합니다.
- **mock 리포트**: 규칙 기반 문장 조합입니다. 같은 사람에게는 항상 같은 결과가 나오고, 사람마다 문장이
  달라집니다. 실제 AI 품질은 `GEMINI_API_KEY`(또는 `OPENAI_API_KEY`)를 넣었을 때 확인할 수 있습니다.

---

## 9. 스크립트

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `npm run verify` | TypeScript 엔진 검증 99건 (`tsx scripts/verify.ts`) |
| `python3 scripts/verify_saju.py` | 독립 파이썬 구현 + lunar_python 교차검증 |
| `python3 scripts/generate_solar_terms.py` | 절기 표 재생성 |
| `python3 scripts/generate_lunar_table.py` | 음력 표 재생성 |
| `python3 scripts/generate_fixtures.py` | 검증 기준값 재생성 |

검증 스크립트의 파이썬 쪽은 `pip install lunar_python` 이 필요합니다(생성·검증용이며, 앱 실행에는
필요 없습니다).

---

## 10. 라이선스 / 고지

- 코드: MIT (자유롭게 가져다 쓰세요)
- 랜딩의 캐릭터 이미지는 AI 생성 이미지입니다.
- 후기 카드는 **데모용 예시**이며 실제 이용자 후기가 아닙니다.
- 사주 풀이는 오락·자기이해 목적입니다.
