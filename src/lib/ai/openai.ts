import type { SajuChart } from "../saju/types";
import { normalizeSections } from "./normalize";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";
import type { SajuReport } from "./types";

/**
 * OpenAI Chat Completions 로 리포트를 만든다.
 * 키가 없거나 호출이 실패하면 null 을 돌려주고, 호출부가 mock 으로 폴백한다.
 */

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

type OpenAIResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

export async function requestOpenAIReport(
  chart: SajuChart,
  theme: string,
): Promise<SajuReport | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);

  try {
    const response = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        temperature: 0.85,
        max_tokens: 1800,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildSystemPrompt() },
          { role: "user", content: buildUserPrompt(chart, theme) },
        ],
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.warn("[saju] OpenAI error", response.status, text.slice(0, 300));
      return null;
    }

    const data = (await response.json()) as OpenAIResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content) as {
      headline?: unknown;
      summary?: unknown;
      sections?: unknown;
      lucky?: { color?: string; number?: string; direction?: string; item?: string };
    };

    const sections = normalizeSections(parsed.sections);
    if (!sections) return null;

    return {
      headline:
        typeof parsed.headline === "string" && parsed.headline.trim()
          ? parsed.headline.trim()
          : `${chart.name}님의 사주 리포트`,
      summary:
        typeof parsed.summary === "string" && parsed.summary.trim()
          ? parsed.summary.trim()
          : sections[0].body.slice(0, 120),
      sections,
      lucky: {
        color: parsed.lucky?.color ?? "청록색",
        number: parsed.lucky?.number ?? "3 · 8",
        direction: parsed.lucky?.direction ?? "동쪽",
        item: parsed.lucky?.item ?? "화분",
      },
      source: "openai",
      model: DEFAULT_MODEL,
    };
  } catch (error) {
    console.warn("[saju] OpenAI request failed", (error as Error).message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
