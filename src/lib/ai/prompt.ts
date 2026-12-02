import type { SajuChart } from "../saju/types";
import { ELEMENT_HANJA } from "../saju/constants";
import { TEN_GOD_GROUP } from "../saju/tenGods";

/** AI 프롬프트에 넣을 만세력 요약 (계산 결과를 사람이 읽을 수 있는 형태로) */
export function chartToPromptPayload(chart: SajuChart) {
  const pillar = (p: SajuChart["pillars"]["day"] | null) =>
    p
      ? `${p.ganji}(${p.stem.tenGod}/${p.branch.tenGod}, 납음 ${p.nayin})`
      : "시간 모름";

  return {
    이름: chart.name,
    성별: chart.gender === "female" ? "여성" : "남성",
    생년월일시: `${chart.solar.text} (양력)`,
    사주팔자: {
      년주: pillar(chart.pillars.year),
      월주: pillar(chart.pillars.month),
      일주: pillar(chart.pillars.day),
      시주: pillar(chart.pillars.hour),
    },
    일간: `${chart.dayMaster.stem.ko}(${chart.dayMaster.stem.hanja}) ${chart.dayMaster.element}`,
    오행분포: Object.fromEntries(
      Object.entries(chart.elements.counts).map(([el, n]) => [
        `${el}(${ELEMENT_HANJA[el as keyof typeof ELEMENT_HANJA]})`,
        `${n}자`,
      ]),
    ),
    부족한오행: chart.elements.missing.length ? chart.elements.missing : "없음",
    강약: `${chart.strength.label} (${chart.strength.score}점, 비겁+인성 ${chart.strength.supportRatio}%)`,
    십성요약: {
      년주: `${chart.pillars.year.stem.tenGod}·${chart.pillars.year.branch.tenGod}`,
      월주: `${chart.pillars.month.stem.tenGod}·${chart.pillars.month.branch.tenGod}`,
      일주: `일간·${chart.pillars.day.branch.tenGod}`,
      시주: chart.pillars.hour
        ? `${chart.pillars.hour.stem.tenGod}·${chart.pillars.hour.branch.tenGod}`
        : "시간 모름",
    },
    배우자궁: `${chart.pillars.day.branch.ko}(${chart.pillars.day.branch.tenGod})`,
    대운: `${chart.luck.direction}, 대운수 ${chart.luck.startAgeExact} (${chart.luck.cycles
      .slice(0, 5)
      .map((c) => `${c.startAge}세 ${c.ganji}`)
      .join(", ")})`,
    올해: `${chart.currentYear.year}년 ${chart.currentYear.ganji} (${TEN_GOD_GROUP[chart.currentYear.stem.tenGod]})`,
    절입기준: `월주 기준 ${chart.term.name} ${chart.term.time}`,
  };
}

export function buildSystemPrompt(): string {
  return [
    "당신은 한국 사주 상담가입니다. 만세력 계산 결과를 받아 20~30대 사용자에게 읽히는 사주 리포트를 씁니다.",
    "",
    "원칙:",
    "1. 계산 결과에 주어진 값(간지·오행 개수·십성·강약·세운)만 근거로 삼고, 없는 사실을 만들지 않는다.",
    "2. '~하세요'로 끝나는 존댓말. 딱딱한 한자어보다 일상어를 쓰고, 한 문장은 40자 안팎으로 짧게 끊는다.",
    "3. 미래를 단정하지 않는다. '~한 흐름입니다', '~쪽으로 쓰이면 좋습니다'처럼 경향과 선택지를 말한다.",
    "4. 의료·법률·투자 판단을 대신하지 않는다. 돈 이야기는 습관과 태도 수준에서만 다룬다.",
    "5. 겁을 주는 표현(큰일 난다, 반드시 망한다)과 과장된 약속(무조건 성공)을 쓰지 않는다.",
    "6. 각 섹션은 서로 다른 내용이어야 한다. 오행 이야기를 네 번 반복하지 않는다.",
    "",
    "출력은 반드시 아래 JSON 스키마를 따르는 JSON 하나만 낸다. 코드블록이나 설명 문장을 붙이지 않는다.",
    JSON.stringify(
      {
        headline: "카드 상단 한 줄 후킹 문구 (25자 내외)",
        summary: "전체 요약 2~3문장",
        sections: [
          {
            id: "core",
            title: "타고난 성향 제목",
            body: "5~7문장",
            points: ["핵심 포인트 3개, 각 20~35자"],
          },
          {
            id: "love",
            title: "연애·인연 제목",
            body: "4~6문장",
            points: ["포인트 3개"],
          },
          {
            id: "year",
            title: "올해 흐름 제목",
            body: "4~6문장",
            points: ["포인트 3개"],
          },
          {
            id: "advice",
            title: "조언 제목",
            body: "4~6문장",
            points: ["포인트 3개"],
          },
        ],
        lucky: { color: "색", number: "숫자", direction: "방향", item: "아이템" },
      },
      null,
      2,
    ),
  ].join("\n");
}

export function buildUserPrompt(chart: SajuChart, theme: string): string {
  return [
    `아래는 실제로 계산된 만세력 결과입니다. 이 값을 근거로 사주 리포트를 작성해 주세요.`,
    "",
    JSON.stringify(chartToPromptPayload(chart), null, 2),
    "",
    `특히 신경 쓸 주제: ${theme}`,
    "sections 의 id 순서는 core, love, year, advice 로 고정합니다.",
  ].join("\n");
}
