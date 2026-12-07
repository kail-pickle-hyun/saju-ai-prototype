import type { SajuChart } from "../saju/types";
import { requestGeminiReport } from "./gemini";
import { buildMockReport } from "./mock";
import { requestOpenAIReport } from "./openai";
import type { SajuReport } from "./types";

export type { SajuReport, ReportSection } from "./types";

/**
 * 리포트 생성 진입점.
 * GEMINI_API_KEY 가 있으면 Gemini(무료 티어)로, 없거나 실패하면 OPENAI_API_KEY 로,
 * 그것도 없거나 실패하면 만세력 기반 mock 으로 폴백한다.
 * (키를 넣기 전에도 퍼널 전체를 시연할 수 있게 하기 위함)
 */
export async function generateReport(chart: SajuChart, theme = chart.theme): Promise<SajuReport> {
  const gemini = await requestGeminiReport(chart, theme);
  if (gemini) return gemini;

  const openai = await requestOpenAIReport(chart, theme);
  if (openai) return openai;

  return buildMockReport(chart);
}
