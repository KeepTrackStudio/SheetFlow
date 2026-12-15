/**
 * 1클릭 체험용 샘플 표
 *
 * 실제 거래명세서·견적서에서 흔히 보이는 모양 그대로 넣었다.
 * PDF 없이도 표 복원과 엑셀 내보내기를 바로 눌러볼 수 있다.
 */

import type { Locale } from "./locale";

export const SAMPLE_HEADER = [
  "연번",
  "품명",
  "규격",
  "수량",
  "단가",
  "공급가액",
  "세액",
  "비고",
];

export const SAMPLE_ROWS: string[][] = [
  ["1", "A4 복사용지", "80g / 500매", "12", "4,200", "50,400", "5,040", "박스"],
  ["2", "토너 카트리지", "CF258A", "3", "89,000", "267,000", "26,700", ""],
  ["3", "볼펜 세트", "0.7mm 혼합", "20", "3,500", "70,000", "7,000", "사무실"],
  ["4", "화이트보드", "1200 x 900", "1", "128,000", "128,000", "12,800", ""],
  ["5", "파일 철", "3공 A4", "40", "1,200", "48,000", "4,800", ""],
  ["6", "라벨 스티커", "100매", "15", "2,800", "42,000", "4,200", "재고"],
  ["7", "박스 테이프", "50m 투명", "24", "1,500", "36,000", "3,600", ""],
  ["8", "문서 보관함", "A4 서류함", "6", "12,000", "72,000", "7,200", "납품 완료"],
];

export const SAMPLE_TOTALS: string[][] = [
  ["", "", "", "", "합계", "713,400", "71,340", ""],
];

/** 샘플 표 전체 (머리글 + 본문 + 합계) */
export const SAMPLE_TABLE: string[][] = [SAMPLE_HEADER, ...SAMPLE_ROWS, ...SAMPLE_TOTALS];

/** 견적서 샘플 (두 번째 시트로 쓰기 좋은 데이터) */
export const SAMPLE_QUOTE_TABLE: string[][] = [
  ["항목", "내용", "수량", "단가", "금액"],
  ["기본 상담", "요구사항 정리 및 일정 협의", "1", "150,000", "150,000"],
  ["디자인 시안", "메인 화면 2안", "2", "220,000", "440,000"],
  ["퍼블리싱", "반응형 웹 5페이지", "5", "180,000", "900,000"],
  ["검수 및 수정", "2회 무상 수정 포함", "1", "120,000", "120,000"],
  ["합계", "부가세 별도", "", "", "1,610,000"],
];

/** 영문 거래명세서 샘플 표 (invoice) */
export const SAMPLE_HEADER_EN = [
  "No.",
  "Item",
  "Specification",
  "Qty",
  "Unit Price",
  "Amount",
  "Tax",
  "Note",
];

export const SAMPLE_ROWS_EN: string[][] = [
  ["1", "A4 copy paper", "80 gsm / 500 sheets", "12", "4,200", "50,400", "5,040", "box"],
  ["2", "Toner cartridge", "CF258A", "3", "89,000", "267,000", "26,700", ""],
  ["3", "Ballpoint pen set", "0.7 mm mixed", "20", "3,500", "70,000", "7,000", "office"],
  ["4", "Whiteboard", "1200 x 900", "1", "128,000", "128,000", "12,800", ""],
  ["5", "File clip", "3-ring A4", "40", "1,200", "48,000", "4,800", ""],
  ["6", "Label stickers", "100 sheets", "15", "2,800", "42,000", "4,200", "stock"],
  ["7", "Packing tape", "50 m clear", "24", "1,500", "36,000", "3,600", ""],
  ["8", "Document box", "A4 archive", "6", "12,000", "72,000", "7,200", "delivered"],
];

export const SAMPLE_TOTALS_EN: string[][] = [
  ["", "", "", "", "Total", "713,400", "71,340", ""],
];

/** 영문 샘플 표 전체 (머리글 + 본문 + 합계) */
export const SAMPLE_TABLE_EN: string[][] = [
  SAMPLE_HEADER_EN,
  ...SAMPLE_ROWS_EN,
  ...SAMPLE_TOTALS_EN,
];

/** 영문 견적서 샘플 (quote) */
export const SAMPLE_QUOTE_TABLE_EN: string[][] = [
  ["Item", "Description", "Qty", "Unit Price", "Amount"],
  ["Discovery", "Requirements review and schedule", "1", "150,000", "150,000"],
  ["Design concepts", "Two options for the main screen", "2", "220,000", "440,000"],
  ["Front-end build", "Responsive site, 5 pages", "5", "180,000", "900,000"],
  ["QA and revisions", "Two rounds included", "1", "120,000", "120,000"],
  ["Total", "VAT excluded", "", "", "1,610,000"],
];

/** 그 언어에서 1클릭 체험에 쓰는 샘플 표 */
export function sampleTable(locale: Locale, kind: "trade" | "quote"): string[][] {
  if (locale === "en") return kind === "quote" ? SAMPLE_QUOTE_TABLE_EN : SAMPLE_TABLE_EN;
  return kind === "quote" ? SAMPLE_QUOTE_TABLE : SAMPLE_TABLE;
}

export interface SampleFile {
  name: string;
  href: string;
  description: string;
}

/** 샘플 PDF 파일 안내 (public/samples 에 실제 파일을 넣어 두었다) */
export const SAMPLE_PDF_FILES: SampleFile[] = [
  {
    name: "거래명세서_샘플.pdf",
    href: "/samples/trade-statement.pdf",
    description: "2페이지 거래명세서. 머리글이 페이지마다 되풀이되는 실제 양식과 같습니다.",
  },
  {
    name: "견적서_샘플.pdf",
    href: "/samples/quotation.pdf",
    description: "1페이지 견적서. 숫자가 오른쪽 정렬된 표를 복원합니다.",
  },
];

/** 영문 안내용 샘플 PDF (public/samples 의 영문 문서) */
export const SAMPLE_PDF_FILES_EN: SampleFile[] = [
  {
    name: "invoice-sample.pdf",
    href: "/samples/invoice-en.pdf",
    description: "Two-page invoice with the header repeated on every page.",
  },
  {
    name: "quote-sample.pdf",
    href: "/samples/quote-en.pdf",
    description: "One-page quotation with right-aligned numbers.",
  },
];

export function sampleFiles(locale: Locale): SampleFile[] {
  return locale === "en" ? SAMPLE_PDF_FILES_EN : SAMPLE_PDF_FILES;
}
