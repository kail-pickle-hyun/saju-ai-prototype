import type { SajuChart } from "../saju/types";
import { normalizeSections } from "./normalize";
import { buildSystemPrompt, buildUserPrompt } from "./prompt";
import type { SajuReport } from "./types";

/**
 * Google Gemini API (Generative Language API) 로 리포트를 만든다.
 * 무료 티어에서 쓰는 모델이 기본값이다.
 * 키가 없거나 호출이 실패하면 null 을 돌려주고, 호출부가 다음 후보로 폴백한다.
 */

const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const TIMEOUT_MS = 30_000;

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: unknown }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
  usageMetadata?: { candidatesTokenCount?: number };
};

/** 모델이 코드블록으로 감싸 보내는 경우를 걷어낸다. */
function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  return fenced ? fenced[1] : trimmed;
}

function modelName(): string {
  return process.env.GEMINI_MODEL?.trim() || FALLBACK_MODEL;
}

export async function requestGeminiReport(
  chart: SajuChart,
  theme: string,
): Promise<SajuReport | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = modelName();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}/${model}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(chart, theme) }] }],
        generationConfig: {
          temperature: 0.85,
          maxOutputTokens: 2048,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.warn("[saju] Gemini error", model, response.status, text.slice(0, 300));
      return null;
    }

    const data = (await response.json()) as GeminiResponse;
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    // 사고(thought) 파트가 섞일 수 있어서 text 문자열만 이어 붙인다.
    const content = parts
      .filter((part): part is { text: string } => typeof part.text === "string")
      .map((part) => part.text)
      .join("");
    if (!content.trim()) {
      console.warn("[saju] Gemini empty content", model, data.promptFeedback?.blockReason ?? "");
      return null;
    }

    const parsed = JSON.parse(extractJson(content)) as {
      headline?: unknown;
      summary?: unknown;
      sections?: unknown;
      lucky?: { color?: string; number?: string; direction?: string; item?: string };
    };

    const sections = normalizeSections(parsed.sections);
    if (!sections) {
      console.warn(
        "[saju] Gemini sections invalid",
        model,
        data.candidates?.[0]?.finishReason ?? "",
        `tokens=${data.usageMetadata?.candidatesTokenCount ?? "?"}`,
      );
      return null;
    }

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
      source: "gemini",
      model,
    };
  } catch (error) {
    console.warn("[saju] Gemini request failed", model, (error as Error).message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
