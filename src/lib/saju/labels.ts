import { ELEMENTS, HOUR_BRANCH_LABELS } from "./constants";
import type { Element } from "./types";

export const HOUR_LABEL_FROM_BRANCH: string[] = Array.from({ length: 12 }, (_, i) => {
  const found = HOUR_BRANCH_LABELS.find((h) => h.branch === i);
  return found ? found.name : "";
});

export const HOUR_RANGE_FROM_BRANCH: string[] = Array.from({ length: 12 }, (_, i) => {
  const found = HOUR_BRANCH_LABELS.find((h) => h.branch === i);
  return found ? found.range : "";
});

/** 오행 한 글자 설명 */
export const ELEMENT_TRAIT: Record<Element, string> = {
  목: "성장·기획·시작",
  화: "표현·열정·관계",
  토: "중심·신뢰·축적",
  금: "결단·정리·원칙",
  수: "지혜·유연·흐름",
};

export const ELEMENT_ORDER = ELEMENTS;
