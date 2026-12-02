import type { SajuChart } from "../saju/types";
import { buildMockReport } from "./mock";
import { requestOpenAIReport } from "./openai";
import type { SajuReport } from "./types";

export type { SajuReport, ReportSection } from "./types";

/**
 * 리포트 생성 진입점.
 * OPENAI_API_KEY 가 있으면 실제 생성, 없거나 실패하면 만세력 기반 mock 으로 폴백한다.
 * (프로토타입 배포 직후 키를 넣기 전에도 퍼널 전체를 시연할 수 있게 하기 위함)
 */
export async function generateReport(chart: SajuChart, theme = chart.theme): Promise<SajuReport> {
  const ai = await requestOpenAIReport(chart, theme);
  if (ai) return ai;
  return buildMockReport(chart);
}
