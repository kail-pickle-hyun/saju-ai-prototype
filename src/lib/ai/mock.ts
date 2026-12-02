import type { SajuChart } from "../saju/types";
import type { Element, TenGod } from "../saju/types";
import { DAY_MASTER_TRAITS, ELEMENT_HANJA } from "../saju/constants";
import { TEN_GOD_GROUP, type TenGodGroup } from "../saju/tenGods";
import type { ReportSection, SajuReport } from "./types";

/**
 * API 키가 없는 환경에서도 퍼널 전체를 테스트할 수 있게 하는 폴백 리포트.
 * 만세력 계산 결과(일간·오행·십성·세운)를 문장 틀에 규칙적으로 조합하므로,
 * 같은 사람에게는 항상 같은 리포트가 나오고, 사람마다 내용은 달라진다.
 */

const ELEMENT_META: Record<
  Element,
  { color: string; number: string; direction: string; item: string; verb: string; adverb: string }
> = {
  목: { color: "청록색", number: "3 · 8", direction: "동쪽", item: "화분·나무 소재 소품", verb: "뻗어 나가는", adverb: "곧게 뻗어 나가며" },
  화: { color: "붉은색", number: "2 · 7", direction: "남쪽", item: "향초·따뜻한 조명", verb: "환하게 드러나는", adverb: "환하게 빛나며" },
  토: { color: "노란색·베이지", number: "5 · 10", direction: "중앙(집 안)", item: "도자기·흙 소재 그릇", verb: "단단하게 쌓는", adverb: "묵묵히 쌓아 올리며" },
  금: { color: "흰색·은색", number: "4 · 9", direction: "서쪽", item: "금속 액세서리·시계", verb: "깔끔하게 정리하는", adverb: "단단하게 벼려 가며" },
  수: { color: "검정·남색", number: "1 · 6", direction: "북쪽", item: "유리컵·물을 담은 화병", verb: "깊게 흐르는", adverb: "깊고 넓게 흐르며" },
};

const GROUP_SENTENCE: Record<TenGodGroup, string> = {
  비겁:
    "내 힘으로 밀고 나가는 자리가 강합니다. 동료·친구와 함께할 때 추진력이 두 배가 되지만, 이해관계가 얽히면 손해를 보기 쉬우니 돈과 역할은 처음에 정해두는 편이 좋습니다.",
  식상:
    "표현하고 만들어내는 힘이 강합니다. 말·글·콘텐츠·서비스처럼 내 안의 것을 꺼내 보여주는 일에서 성과가 잘 나고, 반대로 참고만 있으면 스트레스가 몸으로 옵니다.",
  재성:
    "현실을 다루는 감각이 강합니다. 숫자와 돈의 흐름을 빨리 읽고 성과를 현금으로 바꾸는 데 능합니다. 다만 사람보다 결과를 앞세우면 신뢰를 잃기 쉬우니 속도를 한 번씩 늦추세요.",
  관성:
    "책임과 규율이 강점입니다. 조직·자격·계약처럼 틀이 있는 자리에서 인정받고, 맡은 일은 끝까지 해냅니다. 반대로 통제를 참으면 소화가 안 되니 스스로 규칙을 정하는 쪽이 맞습니다.",
  인성:
    "배우고 보호받는 힘이 강합니다. 공부·자격·문서로 힘을 만들고, 좋은 스승이나 윗사람을 만나면 빠르게 큽니다. 생각이 길어져 실행이 늦어지는 것만 조심하면 됩니다.",
};

const SPOUSE_PALACE_NOTE: Record<TenGodGroup, string> = {
  비겁: "친구 같은 사람, 함께 일하는 사람",
  식상: "표현이 풍부하고 말이 재미있는 사람",
  재성: "현실감 있고 생활력이 강한 사람",
  관성: "책임감 있고 안정감을 주는 사람",
  인성: "잘 들어주고 배려가 깊은 사람",
};

/** 결정적 해시: 이름+생년월일로 항상 같은 문장 조합을 고른다. */
function seedOf(chart: SajuChart): number {
  const text = `${chart.name}|${chart.solar.year}-${chart.solar.month}-${chart.solar.day}-${chart.solar.hour}|${chart.pillars.day.ganji}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(items: T[], seed: number, salt: number): T {
  return items[(seed + salt * 7919) % items.length];
}

function groupScores(chart: SajuChart): Array<{ group: TenGodGroup; score: number }> {
  const scores: Record<TenGodGroup, number> = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 };
  const pillars = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour];
  for (const p of pillars) {
    if (!p) continue;
    scores[TEN_GOD_GROUP[p.stem.tenGod]] += 1;
    scores[TEN_GOD_GROUP[p.branch.tenGod]] += 1;
  }
  return (Object.keys(scores) as TenGodGroup[])
    .map((group) => ({ group, score: scores[group] }))
    .sort((a, b) => b.score - a.score);
}

function countGroup(chart: SajuChart, group: TenGodGroup): number {
  return groupScores(chart).find((g) => g.group === group)?.score ?? 0;
}

/** 부족한 오행을 채우는 방향(억부 요약) — 정밀 용신이 아닌 참고용 */
function balancingElement(chart: SajuChart): Element {
  const { counts } = chart.elements;
  const me = chart.dayMaster.element;
  const GENERATE: Record<Element, Element> = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
  const CONTROL: Record<Element, Element> = { 목: "토", 화: "금", 토: "수", 금: "목", 수: "화" };
  const RESOURCE: Record<Element, Element> = { 목: "수", 화: "목", 토: "화", 금: "토", 수: "금" };

  if (chart.strength.label === "신강") {
    // 넘치는 힘을 흘려보내는 쪽: 내가 생하는 오행(식상) 또는 내가 극하는 오행(재성)
    const saeng = GENERATE[me];
    const geuk = CONTROL[me];
    return counts[saeng] <= counts[geuk] ? saeng : geuk;
  }
  if (chart.strength.label === "신약") {
    // 나를 돕는 쪽: 나를 생하는 오행(인성) 또는 같은 오행(비겁)
    const resource = RESOURCE[me];
    return counts[resource] <= counts[me] ? resource : me;
  }
  return chart.elements.weakest;
}

function loveCount(chart: SajuChart): { score: number; label: string } {
  // 여성은 관성, 남성은 재성
  const group: TenGodGroup = chart.gender === "female" ? "관성" : "재성";
  const score = countGroup(chart, group);
  const label = chart.gender === "female" ? "남자 인연(관성)" : "여자 인연(재성)";
  return { score, label };
}

export function buildMockReport(chart: SajuChart): SajuReport {
  const seed = seedOf(chart);
  const name = chart.name;
  const dayStem = chart.dayMaster.stem.ko;
  const trait = DAY_MASTER_TRAITS[dayStem] ?? { keyword: "균형", summary: "" };
  const dominant = chart.elements.dominant;
  const meta = ELEMENT_META[dominant];
  const groups = groupScores(chart);
  const top = groups[0];
  const second = groups[1];
  const balance = balancingElement(chart);
  const balanceMeta = ELEMENT_META[balance];
  const love = loveCount(chart);
  const spousePalace = chart.pillars.day.branch;
  const spouseGroup = TEN_GOD_GROUP[spousePalace.tenGod];
  const yearStemGroup = TEN_GOD_GROUP[chart.currentYear.stem.tenGod];
  const yearBranchGroup = TEN_GOD_GROUP[chart.currentYear.branch.tenGod];
  const missing = chart.elements.missing;

  const yearFlavor: Record<
    TenGodGroup,
    { adjective: string; noun: string; caution: string }
  > = {
    비겁: {
      adjective: "동료·경쟁·자기 주장이 커지는",
      noun: "동료와 경쟁",
      caution: "사람 사이 약속과 돈 거래는 문서로 남기세요",
    },
    식상: {
      adjective: "표현·창작·새로운 시도가 열리는",
      noun: "표현과 새 시도",
      caution: "말이 앞서 나가 오해를 사지 않게 하세요",
    },
    재성: {
      adjective: "돈과 성과가 구체적으로 움직이는",
      noun: "돈과 성과",
      caution: "버는 속도만큼 쓰는 속도도 함께 올라옵니다",
    },
    관성: {
      adjective: "책임·직장·계약처럼 틀이 잡히는",
      noun: "책임과 계약",
      caution: "맡은 일이 늘수록 거절하는 연습이 필요합니다",
    },
    인성: {
      adjective: "배움·정리·회복이 힘을 주는",
      noun: "배움과 회복",
      caution: "생각만 길어져 결정이 늦어지지 않게 하세요",
    },
  };

  const headline = pick(
    [
      `${name}님은 ${trait.keyword}의 사람, ${dominant}의 기운으로 세상을 ${meta.adverb} 살아갑니다`,
      `${name}님의 사주는 ${dayStem}(${chart.dayMaster.stem.hanja}) 일간, ${dominant} 기운이 가장 짙은 구조입니다`,
      `${name}님은 ${trait.keyword} 쪽으로 인생이 풀리는 사람입니다`,
    ],
    seed,
    1,
  );

  const summary = `${dayStem}(${chart.dayMaster.stem.hanja}) ${chart.dayMaster.element} 일간에 ${dominant}(${ELEMENT_HANJA[dominant]}) 기운이 ${chart.elements.counts[dominant]}자로 가장 많습니다. 신강·신약으로 보면 ${chart.strength.label}(${chart.strength.score}점) 쪽이고, 십성은 ${top.group}이 가장 강합니다. ${yearFlavor[yearStemGroup].adjective} 한 해, ${chart.currentYear.year}년을 지나고 있습니다.`;

  const core: ReportSection = {
    id: "core",
    title: `타고난 결 — ${dayStem}(${chart.dayMaster.stem.hanja}) ${chart.dayMaster.element} 일간`,
    body: [
      trait.summary,
      `여기에 ${dominant}(${ELEMENT_HANJA[dominant]}) 기운이 ${chart.elements.counts[dominant]}자로 가장 많아, ${meta.verb} 방식이 삶의 기본 리듬이 됩니다.`,
      `${chart.strength.detail}`,
      GROUP_SENTENCE[top.group],
    ].join(" "),
    points: [
      `가장 강한 힘: ${top.group} ${top.score}자 · 그다음은 ${second.group} ${second.score}자`,
      `부족한 오행: ${missing.length ? missing.map((e) => `${e}(${ELEMENT_HANJA[e]})`).join(", ") : "없음 — 오행이 고르게 갖춰져 있습니다"}`,
      `잘 맞는 환경: ${top.group === "관성" ? "규칙과 평가 기준이 분명한 조직" : top.group === "식상" ? "내 이름으로 결과물을 남기는 일" : top.group === "재성" ? "성과가 숫자로 확인되는 일" : top.group === "인성" ? "배우고 가르치는 자리" : "내 판단으로 밀고 나갈 수 있는 자리"}`,
    ],
  };

  const loveBody = [
    `배우자 자리(일지)에 ${spousePalace.ko}(${spousePalace.hanja}) ${spousePalace.element}가 앉아 있고, 그 기운은 ${spousePalace.tenGod}입니다. 인연의 결은 ${SPOUSE_PALACE_NOTE[spouseGroup]} 쪽으로 기울어 있습니다.`,
    love.score >= 3
      ? `${love.label}이 ${love.score}자로 넉넉합니다. 인연이 들어오는 문이 여러 개라 선택지가 많고, 대신 누구와 오래 갈지를 고르는 안목이 관건입니다.`
      : love.score === 0
        ? `${love.label}이 원국에 없습니다. 인연이 없다는 뜻이 아니라, 스스로 찾아 나설 때 열리는 구조라는 뜻입니다. 소개·모임처럼 우연이 생기는 자리에 일부러 나가 보세요.`
        : `${love.label}이 ${love.score}자 있습니다. 인연은 한 번에 확 오기보다 한 사람과 깊어지는 쪽으로 흐릅니다.`,
    chart.gender === "female"
      ? "관성은 나를 세워주는 사람이에요. 상대가 나를 존중하는지, 내 결정을 인정하는지를 기준으로 보면 실패가 적습니다."
      : "재성은 내가 지키고 싶은 사람이에요. 상대를 '내 사람'으로 두려는 마음이 강해지면, 먼저 상대의 속도를 물어보세요.",
  ].join(" ");

  const loveSection: ReportSection = {
    id: "love",
    title: "연애와 인연 — 누가 오래 남는가",
    body: loveBody,
    points: [
      `일지(배우자궁): ${spousePalace.ko}(${spousePalace.hanja}) — ${spousePalace.tenGod}`,
      `인연의 문: ${love.label} ${love.score}자`,
      chart.elements.counts.화 >= 3
        ? "화(火)가 많아 첫 만남의 온도가 높습니다. 뜨거웠다가 빨리 식지 않도록 3번째 만남까지는 관찰해 보세요."
        : "감정 표현을 아끼는 편이라 상대가 마음을 확신하기까지 시간이 걸립니다. 한 번은 먼저 말해 주세요.",
    ],
  };

  const yearSection: ReportSection = {
    id: "year",
    title: `올해의 흐름 — ${chart.currentYear.year}년 ${chart.currentYear.ganji}년`,
    body: [
      `${chart.currentYear.year}년은 ${chart.currentYear.ganji}(${chart.currentYear.ganjiHanja})년입니다. 년간이 ${chart.currentYear.stem.tenGod}, 년지가 ${chart.currentYear.branch.tenGod}으로 들어와 ${yearFlavor[yearStemGroup].adjective} 한 해입니다.`,
      `여기에 ${yearFlavor[yearBranchGroup].noun} 기운이 겹칩니다. 상반기보다 ${seed % 2 === 0 ? "하반기" : "상반기"}에 결정이 몰리니, 큰 선택은 ${seed % 2 === 0 ? "9~11월" : "3~5월"}로 미루면 한결 편합니다.`,
      `${yearFlavor[yearStemGroup].caution}. 이 한 가지만 지켜도 올해의 절반은 지킨 셈입니다.`,
    ].join(" "),
    points: [
      `세운 간지: ${chart.currentYear.ganji} (${chart.currentYear.ganjiHanja})`,
      `년간 십성: ${chart.currentYear.stem.tenGod} — ${yearStemGroup}`,
      `년지 십성: ${chart.currentYear.branch.tenGod} — ${yearBranchGroup}`,
    ],
  };

  const adviceSection: ReportSection = {
    id: "advice",
    title: "조언 — 지금 눌러야 할 버튼",
    body: [
      missing.length
        ? `${name}님의 원국에서 비어 있는 오행은 ${missing.map((e) => `${e}(${ELEMENT_HANJA[e]})`).join(", ")}입니다. 이 기운을 생활에 작게라도 넣으면 흐름이 부드러워집니다.`
        : `${name}님의 원국은 오행이 모두 있어 기본 그릇은 갖춰져 있습니다. 문제는 부족함이 아니라 과한 쪽이 흐름을 막을 때 생깁니다.`,
      `${balance}(${ELEMENT_HANJA[balance]}) 기운이 지금의 균형을 잡아주는 열쇠입니다. ${balanceMeta.verb} 것을 한 가지 골라 3주만 반복해 보세요.`,
      chart.strength.label === "신강"
        ? "힘이 넘칠 때는 '더 버티기'가 아니라 '내놓기'가 답입니다. 만든 것을 공유하고, 아는 것을 가르치면 운이 트입니다."
        : chart.strength.label === "신약"
          ? "힘이 빠지는 구조라 혼자 오래 버티는 방식이 맞지 않습니다. 사람을 붙이고, 도구를 쓰고, 쉬는 시간을 일정처럼 확보하세요."
          : "균형이 좋은 구조입니다. 지금 하는 일을 크게 바꾸기보다 한 분야를 깊게 파는 쪽이 오래 갑니다.",
    ].join(" "),
    points: [
      `행운의 색: ${balanceMeta.color}`,
      `행운의 숫자: ${balanceMeta.number}`,
      `행운의 방향: ${balanceMeta.direction} · ${balanceMeta.item}`,
    ],
  };

  return {
    headline,
    summary,
    sections: [core, loveSection, yearSection, adviceSection],
    lucky: {
      color: balanceMeta.color,
      number: balanceMeta.number,
      direction: balanceMeta.direction,
      item: balanceMeta.item,
    },
    source: "mock",
    model: null,
  };
}

export function tenGodLabel(tenGod: TenGod): string {
  return tenGod;
}
