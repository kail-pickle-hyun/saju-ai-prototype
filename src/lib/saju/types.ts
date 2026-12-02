/**
 * 사주 계산 결과의 공용 타입.
 * UI 컴포넌트와 API 라우트가 모두 이 타입을 사용한다.
 */

export type Gender = "female" | "male";
export type CalendarType = "solar" | "lunar";
export type Element = "목" | "화" | "토" | "금" | "수";
export type TenGod =
  | "비견"
  | "겁재"
  | "식신"
  | "상관"
  | "편재"
  | "정재"
  | "편관"
  | "정관"
  | "편인"
  | "정인";

/** 일주(日柱)가 바뀌는 기준. midnight = 자정(00:00), jasi = 야자시설(23:00) */
export type DayBoundary = "midnight" | "jasi";

export type Theme = "종합" | "연애" | "재물" | "직업";

export interface BirthInput {
  calendar: CalendarType;
  year: number;
  month: number;
  day: number;
  /** 음력 입력에서 윤달 여부 (calendar === "lunar" 일 때만 의미 있음) */
  isLeapMonth?: boolean;
  /** 0~23. 태어난 시간을 모르면 undefined */
  hour?: number;
  minute?: number;
  hourUnknown?: boolean;
}

export interface SajuRequest {
  name?: string;
  gender: Gender;
  birth: BirthInput;
  /** 기본값 midnight */
  dayBoundary?: DayBoundary;
  theme?: Theme;
  /**
   * 진태양시 보정. 켜면 경도 보정 + 균시차를 적용한다.
   * (한국 표준시는 동경 135도 기준이므로 서울 127도에서는 약 -32분 보정)
   */
  useTrueSolarTime?: boolean;
  /** 동경 기준 경도. 예: 서울 126.98 */
  longitude?: number;
}

export interface StemInfo {
  ko: string;
  hanja: string;
  element: Element;
  yang: boolean;
}

export interface HiddenStem {
  ko: string;
  hanja: string;
  tenGod: TenGod;
  weight: number;
}

export interface BranchInfo {
  ko: string;
  hanja: string;
  element: Element;
  yang: boolean;
  animal: string;
  /** 지장간(여기 → 중기 → 정기 순 가중치와 함께) */
  hidden: HiddenStem[];
}

export interface PillarView {
  label: "년주" | "월주" | "일주" | "시주";
  stem: StemInfo & { tenGod: TenGod };
  branch: BranchInfo & { tenGod: TenGod };
  /** 예: "병자" */
  ganji: string;
  /** 예: "丙子" */
  ganjiHanja: string;
  /** 납음오행, 예: "간하수" */
  nayin: string;
  /** 일간(나) 열 여부 */
  isDayMaster: boolean;
}

export interface ElementDistribution {
  /** 8글자 기준 단순 개수 */
  counts: Record<Element, number>;
  /** 8글자 기준 비율(%) */
  ratio: Record<Element, number>;
  /** 지장간 가중치까지 포함한 점수 (합계 8.0) */
  weighted: Record<Element, number>;
  /** 8글자에 없는 오행 */
  missing: Element[];
  /** 가장 많은 오행 */
  dominant: Element;
  /** 가장 적은(0 포함) 오행 */
  weakest: Element;
}

export interface StrengthResult {
  /** 0~100, 높을수록 신강 */
  score: number;
  label: "신강" | "중화" | "신약";
  /** 비겁+인성 비중(%) */
  supportRatio: number;
  detail: string;
}

export interface LuckCycle {
  index: number;
  /** 대운 시작 나이(만 나이 기준 근사) */
  startAge: number;
  /** 대운이 시작하는 해 */
  startYear: number;
  ganji: string;
  ganjiHanja: string;
  stem: StemInfo & { tenGod: TenGod };
  branch: BranchInfo & { tenGod: TenGod };
}

export interface LuckResult {
  direction: "순행" | "역행";
  /** 대운수(대운 시작까지의 나이, 소수 1자리) */
  startAgeExact: number;
  /** 대운수 반올림 값 */
  startAge: number;
  /** 기준이 된 절입 정보 */
  basis: { term: string; time: string; daysFromBirth: number };
  cycles: LuckCycle[];
}

export interface SajuChart {
  name: string;
  gender: Gender;
  theme: Theme;
  /** 실제 계산에 사용한 양력 날짜/시각 (진태양시 보정 전) */
  solar: {
    year: number;
    month: number;
    day: number;
    hour: number | null;
    minute: number | null;
    /** 예: "1996-10-11 12:00" */
    text: string;
    /** 음력 입력이었다면 변환 안내 문구 */
    conversionNote?: string;
  };
  /** 진태양시 보정/일주 기준 등 계산 옵션 설명 */
  notes: string[];
  pillars: {
    year: PillarView;
    month: PillarView;
    day: PillarView;
    hour: PillarView | null;
  };
  dayMaster: {
    stem: StemInfo;
    element: Element;
    /** 일간의 십성 관계 요약용 */
    description: string;
  };
  elements: ElementDistribution;
  strength: StrengthResult;
  luck: LuckResult;
  /** 조회 시점 기준 세운(올해) */
  currentYear: {
    year: number;
    ganji: string;
    ganjiHanja: string;
    stem: StemInfo & { tenGod: TenGod };
    branch: BranchInfo & { tenGod: TenGod };
  };
  /** 절입 정보 (월주 판정 근거) */
  term: {
    name: string;
    time: string;
    nextName: string;
    nextTime: string;
  };
}

export class SajuError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "SajuError";
    this.code = code;
  }
}
