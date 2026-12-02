import { NextResponse } from "next/server";
import { generateReport } from "@/lib/ai";
import { calculateSaju, SajuError, normalizeBirthInput } from "@/lib/saju";
import type { DayBoundary, Gender, Theme } from "@/lib/saju/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ReportBody {
  name?: string;
  gender?: Gender;
  birth?: Record<string, unknown>;
  dayBoundary?: DayBoundary;
  theme?: Theme;
  useTrueSolarTime?: boolean;
}

export async function POST(request: Request) {
  let body: ReportBody;
  try {
    body = (await request.json()) as ReportBody;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "요청 형식이 올바르지 않습니다." },
      { status: 400 },
    );
  }

  try {
    const chart = calculateSaju({
      name: body.name,
      gender: body.gender === "male" ? "male" : "female",
      birth: normalizeBirthInput(body.birth ?? {}),
      dayBoundary: body.dayBoundary === "jasi" ? "jasi" : "midnight",
      theme: body.theme,
      useTrueSolarTime: body.useTrueSolarTime,
    });

    const report = await generateReport(chart, body.theme ?? chart.theme);
    return NextResponse.json({ ok: true, chart, report });
  } catch (error) {
    if (error instanceof SajuError) {
      return NextResponse.json(
        { ok: false, code: error.code, message: error.message },
        { status: 400 },
      );
    }
    console.error("[api/saju/report]", error);
    return NextResponse.json(
      { ok: false, code: "INTERNAL", message: "리포트 생성 중 문제가 생겼습니다." },
      { status: 500 },
    );
  }
}

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "saju-ai-prototype",
    hint: "POST { name, gender, birth: { calendar, year, month, day, hour?, hourUnknown? }, theme }",
  });
}
