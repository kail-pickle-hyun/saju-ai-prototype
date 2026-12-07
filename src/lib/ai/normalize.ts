import type { ReportSection } from "./types";

/**
 * AI 응답의 sections 를 ReportSection[4] 로 정규화한다.
 *
 * 모델마다 형태가 조금씩 달라서 두 가지를 모두 받는다.
 *   1) 배열: [{ id: "core", title, body, points }, ...]
 *   2) 객체 맵: { core: { title, body, points }, love: {...}, ... }
 * 각 섹션의 값은 문자열(body 만 있는 축약형)이어도 된다.
 * id 가 빠진 배열은 순서(core, love, year, advice)로 채운다.
 */

const SECTION_IDS = ["core", "love", "year", "advice"] as const;

type SectionInput = { title?: unknown; body?: unknown; points?: unknown };

function normalizeSection(id: ReportSection["id"], value: unknown): ReportSection | null {
  if (!value) return null;

  // "본문만 문자열로 준" 형태
  if (typeof value === "string") {
    return value.trim().length >= 20
      ? { id, title: defaultTitle(id), body: value.trim(), points: [] }
      : null;
  }

  if (typeof value !== "object") return null;

  const section = value as SectionInput;
  if (typeof section.body !== "string" || section.body.trim().length < 20) return null;

  return {
    id,
    title:
      typeof section.title === "string" && section.title.trim()
        ? section.title.trim()
        : defaultTitle(id),
    body: section.body.trim(),
    points: Array.isArray(section.points)
      ? section.points
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .slice(0, 4)
      : [],
  };
}

export function defaultTitle(id: ReportSection["id"]): string {
  return {
    core: "타고난 성향",
    love: "연애와 인연",
    year: "올해의 흐름",
    advice: "조언",
  }[id];
}

export function normalizeSections(raw: unknown): ReportSection[] | null {
  const byId = new Map<ReportSection["id"], unknown>();

  if (Array.isArray(raw)) {
    for (const [index, item] of raw.entries()) {
      if (!item || typeof item !== "object") continue;
      const id = (item as { id?: unknown }).id;
      if (typeof id === "string" && (SECTION_IDS as readonly string[]).includes(id)) {
        byId.set(id as ReportSection["id"], item);
      } else if (typeof id !== "string" && index < SECTION_IDS.length) {
        // id 없는 배열은 순서를 믿는다.
        byId.set(SECTION_IDS[index], item);
      }
    }
  } else if (raw && typeof raw === "object") {
    const map = raw as Record<string, unknown>;
    for (const id of SECTION_IDS) {
      // { core: {...} } 뿐 아니라 { "core": { id: "core", ... } } 도 같은 자리다.
      if (map[id] !== undefined) byId.set(id, map[id]);
    }
  }

  const sections: ReportSection[] = [];
  for (const id of SECTION_IDS) {
    const section = normalizeSection(id, byId.get(id));
    if (section) sections.push(section);
  }

  return sections.length === SECTION_IDS.length ? sections : null;
}
