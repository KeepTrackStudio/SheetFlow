import { SITE } from "./site";

export type Guide = {
  slug: string;
  order: number;
  /** 페이지 H1 */
  h1: string;
  /** 검색 결과에 보일 제목 (레이아웃이 "| SheetFlow"를 붙이지 않도록 absolute 로 쓴다) */
  metaTitle: string;
  /** 목록 카드에 쓰는 짧은 제목 */
  cardTitle: string;
  description: string;
  keywords: string[];
  /** 원고 파일 이름 (src/content/guides) */
  file: string;
  topic: string;
  takeaway: string;
  publishedAt: string;
  updatedAt: string;
};

export const GUIDES: Guide[] = [
  {
    slug: "pdf-table-to-excel-without-breaking",
    order: 1,
    h1: "PDF 표를 엑셀로 변환할 때 깨지지 않게 옮기는 방법",
    metaTitle: "PDF 표 엑셀 변환 표 깨짐 해결 — 원인별 순서 | SheetFlow",
    cardTitle: "PDF 표를 엑셀로 변환할 때 깨지지 않게 옮기는 방법",
    description:
      "PDF 표가 엑셀에서 깨지는 5가지 유형과 원인, 변환 전 확인부터 숫자 검산까지 순서대로. 거래명세서·견적서 변환에 바로 쓰는 가이드.",
    keywords: [
      "PDF 엑셀 변환 표 깨짐",
      "PDF 표 엑셀 변환",
      "거래명세서 엑셀 변환",
      "견적서 PDF 엑셀",
      "PDF 복사 붙여넣기 깨짐",
    ],
    file: "pdf-table-to-excel-without-breaking.md",
    topic: "PDF → 엑셀",
    takeaway: "깨짐 5유형, 해결 6단계, 10분 검수 루틴",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
  },
  {
    slug: "scanned-pdf-vs-text-pdf-how-to-convert",
    order: 2,
    h1: "스캔 PDF와 텍스트 PDF 구분법 — 복사가 안 되는 PDF를 엑셀로 옮기는 순서",
    metaTitle: "스캔 PDF 텍스트 PDF 구분법 — 복사 안 되는 PDF 변환 순서 | SheetFlow",
    cardTitle: "스캔 PDF와 텍스트 PDF 구분법",
    description:
      "드래그 한 번으로 스캔 PDF와 텍스트 PDF를 구분하고, 스캔본을 글자 인식(OCR)으로 처리할 때의 한계와 검수 기준을 정리했습니다.",
    keywords: [
      "스캔 PDF 텍스트 추출",
      "스캔 PDF 엑셀 변환",
      "PDF 텍스트 선택 안됨",
      "OCR PDF 표",
      "스캔한 PDF 편집",
    ],
    file: "scanned-pdf-vs-text-pdf-how-to-convert.md",
    topic: "스캔 PDF·OCR",
    takeaway: "3초 구분법, 처리 경로 3가지, OCR 검수 기준",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function guidePath(guide: Guide): string {
  return `/guide/${guide.slug}`;
}

export function guideUrl(guide: Guide): string {
  return `${SITE.url}${guidePath(guide)}`;
}

/** 현재 글을 뺀 나머지 가이드 (관련 글 링크) */
export function relatedGuides(guide: Guide): Guide[] {
  return GUIDES.filter((item) => item.slug !== guide.slug);
}
