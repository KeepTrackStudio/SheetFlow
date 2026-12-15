import type { Locale } from "./locale";

/**
 * 변환기(SheetFlowApp)와 결과 표(PreviewTable)의 화면 문구.
 * 한국어 문구는 이 사이트의 원래 문구 그대로이고, 영문은 /en 용으로 새로 쓴 것이다.
 */
export interface AppCopy {
  converterTitle: string;
  pillInBrowser: string;
  pillNoSignup: string;
  dropTitle: string;
  parsingTitle: string;
  dropHint: string;
  dropPrivacyNote: string;
  chooseFile: string;
  trySample: string;
  tryRealSample: string;
  limitNote: string;
  privacyNote: string;
  progress: (done: number, total: number) => string;
  progressPreparing: string;

  errorTooLarge: string;
  errorNotPdf: string;
  errorPassword: string;
  errorRead: (message: string) => string;
  errorExport: (message: string) => string;
  errorSamplePdf: (message: string) => string;
  samplePdfFailed: string;
  warnScanned: string;
  warnNoTable: string;
  warnClipboard: string;
  noteSampleMode: string;
  noteSuccess: (pages: number, items: number, elapsed: number) => string;

  tableFallbackName: string;
  sizeLabel: (rows: number, columns: number) => string;
  pageSuffix: (pages: number) => string;
  otherFile: string;
  reset: string;
  tabLabel: string;
  allPages: string;
  pageTab: (page: number) => string;
  leadRemoved: (rows: number) => string;
  leadRestore: string;
  headerToggle: string;
  numbersToggle: string;
  sheetName: string;
  addRow: string;
  copyTable: string;
  copied: string;
  downloadXlsx: string;
  downloadCsv: string;
  building: string;
  showQuote: string;
  showInvoice: string;
  sampleTradeLabel: string;
  sampleQuoteLabel: string;
  samplePdfUrl: string;
  samplePdfName: string;

  previewEmpty: string;
  previewEmptyHeader: string;
  previewColumn: (index: number) => string;
  previewCount: (rows: number, columns: number, header: boolean) => string;
  previewHint: string;
  previewDelete: (row: number) => string;
  previewCell: (row: number, column: number) => string;
}

const KO: AppCopy = {
  converterTitle: "PDF 표 → 엑셀 변환기",
  pillInBrowser: "100% 브라우저 처리",
  pillNoSignup: "회원가입 없음",
  dropTitle: "PDF 파일을 여기에 끌어다 놓으세요",
  parsingTitle: "표를 읽는 중…",
  dropHint: "거래명세서 · 견적서 · 재무제표처럼 표가 들어 있는 PDF",
  dropPrivacyNote: "파일은 업로드되지 않고 브라우저 메모리에서만 처리됩니다",
  chooseFile: "PDF 선택하기",
  trySample: "샘플 거래명세서로 체험하기",
  tryRealSample: "샘플 PDF로 실제 변환 과정 보기",
  limitNote: "최대 40MB",
  privacyNote:
    "내려받은 파일은 이 브라우저에서 바로 만들어집니다. 어떤 파일도 서버로 전송되지 않습니다.",
  progress: (done, total) => `${done} / ${total} 페이지`,
  progressPreparing: "준비 중…",

  errorTooLarge:
    "40MB 를 넘는 PDF 는 브라우저에서 처리하기 어렵습니다. 페이지를 나눠 올려 주세요.",
  errorNotPdf: "PDF 파일만 올릴 수 있습니다.",
  errorPassword: "암호가 걸린 PDF 입니다. 암호를 해제한 뒤 다시 올려 주세요.",
  errorRead: (message) =>
    `PDF 를 읽지 못했습니다. (${message || "알 수 없는 오류"}) 파일이 손상되지 않았는지 확인해 주세요.`,
  errorExport: (message) => `파일을 만들지 못했습니다. (${message})`,
  errorSamplePdf: (message) => `샘플 PDF를 불러오지 못했습니다. (${message})`,
  samplePdfFailed: "샘플 PDF를 받지 못했습니다",
  warnScanned:
    "이 PDF 에서는 글자를 찾지 못했습니다. 스캔 이미지로만 만들어진 PDF 는 OCR 없이 변환할 수 없습니다.",
  warnNoTable:
    "글자는 읽었지만 표로 묶을 만한 줄을 찾지 못했습니다. 표가 이미지로 들어 있지 않은지 확인해 주세요.",
  warnClipboard: "클립보드에 복사하지 못했습니다. 브라우저 권한을 확인해 주세요.",
  noteSampleMode:
    "PDF 없이 체험 중입니다. 실제 파일을 올리면 같은 방식으로 표를 읽어 옵니다.",
  noteSuccess: (pages, items, elapsed) =>
    `${pages}페이지에서 ${items.toLocaleString("ko-KR")}개 글자 조각을 읽어 표를 복원했습니다. (${elapsed}ms) 어긋난 칸은 직접 고칠 수 있습니다.`,

  tableFallbackName: "붙여넣은 표",
  sizeLabel: (rows, columns) => `${rows}행 × ${columns}열`,
  pageSuffix: (pages) => ` · ${pages}페이지`,
  otherFile: "다른 파일",
  reset: "초기화",
  tabLabel: "페이지 선택",
  allPages: "전체 합치기",
  pageTab: (page) => `${page}페이지`,
  leadRemoved: (rows) => `표 위 ${rows}줄(문서 제목·회사 정보)은 자동으로 정리했습니다.`,
  leadRestore: "다시 포함하기",
  headerToggle: "첫 행을 머리글로 사용",
  numbersToggle: "숫자를 숫자로 저장",
  sheetName: "시트 이름",
  addRow: "+ 행 추가",
  copyTable: "표 복사",
  copied: "복사됨",
  downloadXlsx: "엑셀(.xlsx) 내려받기",
  downloadCsv: "CSV 내려받기",
  building: "만드는 중…",
  showQuote: "견적서 예시 보기",
  showInvoice: "거래명세서 예시 보기",
  sampleTradeLabel: "거래명세서_샘플",
  sampleQuoteLabel: "견적서_샘플",
  samplePdfUrl: "/samples/trade-statement.pdf",
  samplePdfName: "거래명세서_샘플.pdf",

  previewEmpty:
    "표를 찾지 못했습니다. 스캔 이미지로만 된 PDF 라면 글자를 읽을 수 없습니다.",
  previewEmptyHeader: "(빈 머리글)",
  previewColumn: (index) => `열 ${index + 1}`,
  previewCount: (rows, columns, header) =>
    `${header ? `${rows - 1}개 행` : `${rows}개 행`} · ${columns}개 열`,
  previewHint: "칸을 눌러 바로 고칠 수 있습니다 · 왼쪽 번호의 휴지통으로 행 삭제",
  previewDelete: (row) => `${row}번째 행 삭제`,
  previewCell: (row, column) => `${row}행 ${column}열`,
};

const EN: AppCopy = {
  converterTitle: "PDF table to Excel converter",
  pillInBrowser: "100% in your browser",
  pillNoSignup: "No sign-up",
  dropTitle: "Drop your PDF here",
  parsingTitle: "Reading the table…",
  dropHint: "Any PDF with a table inside: invoices, quotes, financial reports",
  dropPrivacyNote: "Your file is never uploaded — it is read in browser memory",
  chooseFile: "Choose a PDF",
  trySample: "Try a sample invoice",
  tryRealSample: "See a real conversion with a sample PDF",
  limitNote: "Up to 40 MB",
  privacyNote:
    "Your download is built right here in this tab. No file is ever sent to a server.",
  progress: (done, total) => `Page ${done} of ${total}`,
  progressPreparing: "Getting ready…",

  errorTooLarge:
    "PDFs over 40 MB are hard for a browser to handle. Please split the file into smaller parts.",
  errorNotPdf: "Only PDF files can be converted here.",
  errorPassword: "This PDF is password protected. Remove the password and try again.",
  errorRead: (message) =>
    `The PDF could not be read. (${message || "unknown error"}) Check that the file is not damaged.`,
  errorExport: (message) => `The file could not be created. (${message})`,
  errorSamplePdf: (message) => `The sample PDF could not be loaded. (${message})`,
  samplePdfFailed: "The sample PDF could not be downloaded",
  warnScanned:
    "No text was found in this PDF. A file made only of scanned images cannot be converted without OCR.",
  warnNoTable:
    "The text was read, but no rows looked like a table. Check that the table is not an embedded image.",
  warnClipboard: "Could not copy to the clipboard. Check the browser permission for this site.",
  noteSampleMode:
    "You are trying SheetFlow without a PDF. Upload a real file and it will be read the same way.",
  noteSuccess: (pages, items, elapsed) =>
    `Rebuilt the table from ${items.toLocaleString("en-US")} text pieces across ${pages} ${
      pages === 1 ? "page" : "pages"
    } in ${elapsed} ms. Click any cell to fix it before you download.`,

  tableFallbackName: "Table",
  sizeLabel: (rows, columns) => `${rows} rows × ${columns} columns`,
  pageSuffix: (pages) => ` · ${pages} pages`,
  otherFile: "Another file",
  reset: "Start over",
  tabLabel: "Choose a page",
  allPages: "All pages",
  pageTab: (page) => `Page ${page}`,
  leadRemoved: (rows) => `Removed ${rows} row(s) above the table (title and company details).`,
  leadRestore: "Put them back",
  headerToggle: "Use the first row as a header",
  numbersToggle: "Store numbers as numbers",
  sheetName: "Sheet name",
  addRow: "+ Add row",
  copyTable: "Copy table",
  copied: "Copied",
  downloadXlsx: "Download Excel (.xlsx)",
  downloadCsv: "Download CSV",
  building: "Building…",
  showQuote: "Show a quote example",
  showInvoice: "Show an invoice example",
  sampleTradeLabel: "invoice-sample",
  sampleQuoteLabel: "quote-sample",
  samplePdfUrl: "/samples/invoice-en.pdf",
  samplePdfName: "invoice-sample.pdf",

  previewEmpty:
    "No table found. If the PDF is a scan, its text cannot be read without OCR.",
  previewEmptyHeader: "(empty header)",
  previewColumn: (index) => `Column ${index + 1}`,
  previewCount: (rows, columns, header) => {
    const count = header ? rows - 1 : rows;
    return `${count} ${count === 1 ? "row" : "rows"} · ${columns} ${
      columns === 1 ? "column" : "columns"
    }`;
  },
  previewHint: "Click a cell to edit it · use the bin next to the row number to delete a row",
  previewDelete: (row) => `Delete row ${row}`,
  previewCell: (row, column) => `Row ${row}, column ${column}`,
};

export const APP_COPY: Record<Locale, AppCopy> = { ko: KO, en: EN };
