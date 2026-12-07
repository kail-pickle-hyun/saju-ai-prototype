import type { SajuChart } from "../saju/types";

export type ReportSource = "gemini" | "openai" | "mock";

export interface ReportSection {
  id: "core" | "love" | "year" | "advice";
  title: string;
  body: string;
  points: string[];
}

export interface SajuReport {
  /** 카드 상단 한 줄 후킹 문구 */
  headline: string;
  /** 2~3문장 요약 */
  summary: string;
  sections: ReportSection[];
  lucky: {
    color: string;
    number: string;
    direction: string;
    item: string;
  };
  source: ReportSource;
  /** 사용한 모델 (mock 이면 null) */
  model: string | null;
}

export interface ReportInput {
  chart: SajuChart;
  theme: string;
}
