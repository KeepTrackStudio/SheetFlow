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
  {
    slug: "pdf-to-excel-korean-number-date-fixes",
    order: 3,
    h1: "PDF 표를 엑셀로 옮긴 뒤 한글·숫자·날짜가 깨질 때 해결법",
    metaTitle: "PDF 엑셀 변환 후 한글 깨짐·숫자·날짜 오류 해결 — 증상별 정리 | SheetFlow",
    cardTitle: "PDF 표를 엑셀로 옮긴 뒤 한글·숫자·날짜가 깨질 때",
    description:
      "CSV 한글 깨짐, 숫자가 글자로 들어가 합계가 0이 되는 문제, 사업자등록번호 앞자리 0 소실, 날짜가 숫자로 보이는 문제를 증상별로 원인과 해결 순서로 정리했습니다.",
    keywords: [
      "PDF 엑셀 변환 한글 깨짐",
      "CSV 한글 깨짐 해결",
      "엑셀 숫자 글자 합계 0",
      "사업자등록번호 앞자리 0",
      "엑셀 날짜 숫자 변환",
    ],
    file: "pdf-to-excel-korean-number-date-fixes.md",
    topic: "엑셀·CSV 후처리",
    takeaway: "증상 7가지, 원인별 해결 수식, 내려받기 전 점검",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
  },
  {
    slug: "trade-statement-pdf-to-excel-vat",
    order: 4,
    h1: "거래명세서 PDF를 엑셀 한 파일로 모아 부가세 자료 정리하기",
    metaTitle: "거래명세서 PDF 엑셀 합치기 — 공급가액·세액 검산과 거래처별 집계 | SheetFlow",
    cardTitle: "거래명세서 PDF를 엑셀 한 파일로 모아 부가세 자료 정리하기",
    description:
      "한 달치 거래명세서 PDF를 엑셀 한 파일로 모아 공급가액과 세액을 검산하고 거래처별로 집계하는 순서를 정리했습니다. 변환 전 확인부터 중복·누락 점검까지 단계별로 따라 할 수 있습니다.",
    keywords: [
      "거래명세서 PDF 엑셀 변환",
      "거래명세서 한 파일로 합치기",
      "부가세 자료 정리 엑셀",
      "공급가액 세액 검산",
      "거래처별 거래명세서 집계",
    ],
    file: "trade-statement-pdf-to-excel-vat.md",
    topic: "거래명세서·부가세",
    takeaway: "월 단위 모으기, 공급가액·세액 검산, 거래처별 집계 6단계",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
  },
  {
    slug: "quote-pdf-to-excel-comparison",
    order: 5,
    h1: "견적서 PDF를 엑셀로 옮겨 거래처별 단가 비교표 만들기",
    metaTitle: "견적서 PDF 엑셀 변환 — 거래처별 단가 비교표 만드는 법 | SheetFlow",
    cardTitle: "견적서 PDF를 엑셀로 옮겨 거래처별 단가 비교표 만들기",
    description:
      "여러 거래처에서 받은 견적서 PDF를 엑셀로 옮겨 항목별 단가를 나란히 비교하는 표를 만드는 순서입니다. 품명 맞추기, 최저가와 차액 계산, 인상률 확인, 흔한 함정까지 정리했습니다.",
    keywords: [
      "견적서 PDF 엑셀 변환",
      "견적서 비교표 만들기",
      "거래처 단가 비교 엑셀",
      "견적서 단가 인상률 계산",
      "견적 비교표 양식",
    ],
    file: "quote-pdf-to-excel-comparison.md",
    topic: "견적서·단가 비교",
    takeaway: "품명 맞추기, 최저가·차액·인상률 수식, 함정 5가지",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
  },
  {
    slug: "pdf-table-to-excel-methods-compared",
    order: 6,
    h1: "PDF 표를 엑셀로 옮기는 방법 5가지 비교 — 복사부터 브라우저 변환까지",
    metaTitle: "PDF 표 엑셀 변환 방법 5가지 비교 — 개인정보·정확도·한계 | SheetFlow",
    cardTitle: "PDF 표를 엑셀로 옮기는 방법 5가지 비교",
    description:
      "복사·붙여넣기, 엑셀의 PDF 가져오기, 온라인 변환 사이트, 브라우저에서 처리하는 변환기, 직접 입력까지 다섯 가지 방법을 정확도·개인정보·비용·한계 기준으로 비교했습니다.",
    keywords: [
      "PDF 표 엑셀 변환 방법",
      "PDF 엑셀 변환 비교",
      "온라인 PDF 변환 개인정보",
      "엑셀 PDF 가져오기",
      "PDF 표 추출 방법",
    ],
    file: "pdf-table-to-excel-methods-compared.md",
    topic: "방법 비교",
    takeaway: "방법 5가지 비교표, 상황별 선택 기준, SheetFlow 한계까지",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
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
