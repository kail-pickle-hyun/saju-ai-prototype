import type { Element, StemInfo, BranchInfo } from "./types";

/** 천간 10개 (갑 → 계) */
export const STEMS: StemInfo[] = [
  { ko: "갑", hanja: "甲", element: "목", yang: true },
  { ko: "을", hanja: "乙", element: "목", yang: false },
  { ko: "병", hanja: "丙", element: "화", yang: true },
  { ko: "정", hanja: "丁", element: "화", yang: false },
  { ko: "무", hanja: "戊", element: "토", yang: true },
  { ko: "기", hanja: "己", element: "토", yang: false },
  { ko: "경", hanja: "庚", element: "금", yang: true },
  { ko: "신", hanja: "辛", element: "금", yang: false },
  { ko: "임", hanja: "壬", element: "수", yang: true },
  { ko: "계", hanja: "癸", element: "수", yang: false },
];

/**
 * 지지 12개 (자 → 해).
 * hidden 은 지장간으로, [여기, 중기, 정기] 순서. weight 합은 1.0.
 * 정기(마지막 항목)가 지지의 대표 십성을 만든다.
 */
interface BranchSeed {
  ko: string;
  hanja: string;
  element: Element;
  yang: boolean;
  animal: string;
  /** 천간 인덱스와 가중치 */
  hidden: Array<{ stem: number; weight: number }>;
}

const BRANCH_SEEDS: BranchSeed[] = [
  { ko: "자", hanja: "子", element: "수", yang: true, animal: "쥐", hidden: [{ stem: 8, weight: 1 }] },
  { ko: "축", hanja: "丑", element: "토", yang: false, animal: "소", hidden: [{ stem: 5, weight: 0.6 }, { stem: 8, weight: 0.3 }, { stem: 7, weight: 0.1 }] },
  { ko: "인", hanja: "寅", element: "목", yang: true, animal: "호랑이", hidden: [{ stem: 0, weight: 0.6 }, { stem: 2, weight: 0.3 }, { stem: 4, weight: 0.1 }] },
  { ko: "묘", hanja: "卯", element: "목", yang: false, animal: "토끼", hidden: [{ stem: 1, weight: 1 }] },
  { ko: "진", hanja: "辰", element: "토", yang: true, animal: "용", hidden: [{ stem: 4, weight: 0.6 }, { stem: 1, weight: 0.3 }, { stem: 8, weight: 0.1 }] },
  { ko: "사", hanja: "巳", element: "화", yang: false, animal: "뱀", hidden: [{ stem: 2, weight: 0.6 }, { stem: 4, weight: 0.3 }, { stem: 6, weight: 0.1 }] },
  { ko: "오", hanja: "午", element: "화", yang: true, animal: "말", hidden: [{ stem: 3, weight: 0.7 }, { stem: 5, weight: 0.3 }] },
  { ko: "미", hanja: "未", element: "토", yang: false, animal: "양", hidden: [{ stem: 5, weight: 0.6 }, { stem: 3, weight: 0.3 }, { stem: 1, weight: 0.1 }] },
  { ko: "신", hanja: "申", element: "금", yang: true, animal: "원숭이", hidden: [{ stem: 6, weight: 0.6 }, { stem: 8, weight: 0.3 }, { stem: 4, weight: 0.1 }] },
  { ko: "유", hanja: "酉", element: "금", yang: false, animal: "닭", hidden: [{ stem: 7, weight: 1 }] },
  { ko: "술", hanja: "戌", element: "토", yang: true, animal: "개", hidden: [{ stem: 4, weight: 0.6 }, { stem: 7, weight: 0.3 }, { stem: 3, weight: 0.1 }] },
  { ko: "해", hanja: "亥", element: "수", yang: true, animal: "돼지", hidden: [{ stem: 8, weight: 0.7 }, { stem: 0, weight: 0.3 }] },
];

export const ELEMENTS: Element[] = ["목", "화", "토", "금", "수"];

export const ELEMENT_HANJA: Record<Element, string> = {
  목: "木",
  화: "火",
  토: "土",
  금: "金",
  수: "水",
};

export const ELEMENT_COLOR: Record<Element, string> = {
  목: "#4ade80",
  화: "#f87171",
  토: "#fbbf24",
  금: "#e5e7eb",
  수: "#60a5fa",
};

/** 상생: 목→화→토→금→수→목 */
export const GENERATES: Record<Element, Element> = {
  목: "화",
  화: "토",
  토: "금",
  금: "수",
  수: "목",
};

/** 상극: 목→토, 토→수, 수→화, 화→금, 금→목 */
export const CONTROLS: Record<Element, Element> = {
  목: "토",
  토: "수",
  수: "화",
  화: "금",
  금: "목",
};

/** 기본 지지 정보 (지장간은 tenGods.ts 에서 십성으로 채운다) */
export const BRANCH_SEED_INFO = BRANCH_SEEDS;

/** 60갑자 납음오행 (2개씩 같은 이름) */
export const NAYIN = [
  "해중금", "노중화", "대림목", "노방토", "검봉금", "산두화",
  "간하수", "성두토", "백랍금", "양류목", "천중수", "옥상토",
  "벽력화", "송백목", "장류수", "사중금", "산하화", "평지목",
  "벽상토", "금박금", "복등화", "천하수", "대역토", "차천금",
  "상자목", "대계수", "사중토", "천상화", "석류목", "대해수",
];

/** 시진 이름 (자시 → 해시) */
export const HOUR_BRANCH_LABELS = [
  { branch: 0, name: "자시", range: "23:00~00:59" },
  { branch: 1, name: "축시", range: "01:00~02:59" },
  { branch: 2, name: "인시", range: "03:00~04:59" },
  { branch: 3, name: "묘시", range: "05:00~06:59" },
  { branch: 4, name: "진시", range: "07:00~08:59" },
  { branch: 5, name: "사시", range: "09:00~10:59" },
  { branch: 6, name: "오시", range: "11:00~12:59" },
  { branch: 7, name: "미시", range: "13:00~14:59" },
  { branch: 8, name: "신시", range: "15:00~16:59" },
  { branch: 9, name: "유시", range: "17:00~18:59" },
  { branch: 10, name: "술시", range: "19:00~20:59" },
  { branch: 11, name: "해시", range: "21:00~22:59" },
];

/** 일간 10종의 한 줄 성향 (mock 리포트 및 UI 공용) */
export const DAY_MASTER_TRAITS: Record<string, { keyword: string; summary: string }> = {
  갑: { keyword: "곧은 성장", summary: "큰 나무처럼 위로 뻗는 힘. 한번 세운 기준은 쉽게 꺾지 않고, 시작한 일은 책임지는 편입니다." },
  을: { keyword: "유연한 생존", summary: "풀과 덩굴처럼 휘어지며 자라는 힘. 상황을 읽고 사람 사이를 잇는 감각이 뛰어납니다." },
  병: { keyword: "환한 존재감", summary: "태양처럼 드러나는 사람. 분위기를 밝히고 주변에 온기를 퍼뜨리는 재주가 있습니다." },
  정: { keyword: "섬세한 온기", summary: "촛불처럼 은은하게 비추는 사람. 작은 것을 오래 돌보고, 마음이 머문 곳에 깊이 남습니다." },
  무: { keyword: "든든한 중심", summary: "산처럼 자리를 지키는 힘. 급한 일에도 흔들리지 않고 사람을 품는 넓이가 있습니다." },
  기: { keyword: "쌓는 지혜", summary: "밭처럼 키워내는 힘. 작은 것을 꾸준히 모아 실속 있는 결과로 바꿉니다." },
  경: { keyword: "단호한 결단", summary: "쇠를 벼리는 힘. 결론이 빠르고 옳고 그름이 분명해, 조직에서 신뢰를 얻습니다." },
  신: { keyword: "정교한 감각", summary: "보석을 다듬는 힘. 디테일에 강하고 자기 기준이 높아 결과물의 완성도가 좋습니다." },
  임: { keyword: "넓은 흐름", summary: "큰 물처럼 넓게 흐르는 사람. 생각이 깊고 스케일이 커서 큰 판을 그립니다." },
  계: { keyword: "조용한 통찰", summary: "이슬비처럼 스며드는 힘. 직관과 관찰이 섬세해 사람의 마음을 먼저 읽습니다." },
};
