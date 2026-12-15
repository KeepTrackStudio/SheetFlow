/**
 * SheetFlow 표 추출 엔진
 *
 * PDF 안에는 "표"라는 개념이 없다. 페이지 위에 글자 조각(text item)이
 * 좌표와 함께 흩어져 있을 뿐이고, 표는 사람 눈에만 표로 보인다.
 * 그래서 여기서는 두 단계로 표를 되살린다.
 *
 *  1) 행 복원: 글자 조각의 y(세로) 좌표를 묶어 같은 줄끼리 모은다.
 *  2) 열 복원: 페이지 전체에서 "세로로 비어 있는 통로"를 찾아 열 경계로 삼는다.
 *     (좌표 투영 방식이라 왼쪽 정렬·오른쪽 정렬·가운데 정렬을 가리지 않는다.)
 *
 * 마지막으로 (행, 열) 격자에 글자를 채우고, 빈 행과 빈 열을 정리한다.
 * pdf.js 에서 좌표를 읽는 부분(extractPdfItems)과 순수 계산 부분(itemsToTable)을
 * 분리해 두어서, 계산 규칙은 Node 테스트에서 그대로 검증할 수 있다.
 */

/** pdf.js TextItem 을 화면 좌표(좌상단 기준, PDF 포인트)로 옮긴 조각. */
export interface PdfTextItem {
  /** 글자 내용 */
  str: string;
  /** 왼쪽 끝 x */
  x: number;
  /** 기준선(baseline) y. 값이 작을수록 페이지 위쪽이다. */
  y: number;
  /** 글자 폭 */
  width: number;
  /** 글자 높이(폰트 크기) */
  height: number;
  /** 1부터 시작하는 페이지 번호 */
  page: number;
}

/** 한 페이지에서 뽑아낸 결과. */
export interface PageResult {
  page: number;
  /** 복원된 표 (머리글 포함) */
  rows: string[][];
  /** 이 페이지에서 글자를 하나도 찾지 못했는지 (스캔 이미지 PDF 의심) */
  empty: boolean;
}

/** 문서 전체 추출 결과. */
export interface ExtractResult {
  pages: PageResult[];
  /** 모든 페이지를 하나로 합친 표 (머리글은 맨 위 한 번) */
  merged: string[][];
  pageCount: number;
  /** 찾은 글자 조각 수 */
  itemCount: number;
  /** 스캔 이미지로만 이루어진 PDF 로 보이는지 */
  looksScanned: boolean;
  /** 변환에 걸린 시간(ms) */
  elapsedMs: number;
}

export interface TableOptions {
  /** 같은 행으로 묶을 y 허용 오차(포인트). 기본값은 글자 높이에 비례해 자동 계산 */
  rowTolerance?: number;
  /** 열 사이 빈 통로로 인정할 최소 폭(포인트). 기본값 자동 */
  minColumnGap?: number;
  /** 열 경계 판정 시 "비어 있어도 되는 행"의 비율 (0~1). 기본 0.35 */
  columnGapRowRatio?: number;
  /** 같은 셀 안의 글자 조각을 붙일 때 공백을 넣을 간격 비율. 기본 0.28 */
  joinGapRatio?: number;
  /** 모든 값이 빈 행을 제거할지. 기본 true */
  dropEmptyRows?: boolean;
  /** 모든 값이 빈 열을 제거할지. 기본 true */
  dropEmptyColumns?: boolean;
  /** 페이지가 바뀌며 되풀이되는 머리글 행을 제거할지. 기본 true */
  dropRepeatedHeader?: boolean;
  /** 페이지 번호처럼 표 바깥에 찍힌 한 칸짜리 행을 제거할지. 기본 true */
  dropPageMarkers?: boolean;
}

/**
 * 같은 줄에 있는 글자 조각들을 모아 행 단위로 만든다.
 * 반환값은 위에서 아래 순서이고, 각 행 안의 조각은 왼쪽에서 오른쪽 순서다.
 */
export function groupItemsIntoRows(
  items: PdfTextItem[],
  options: TableOptions = {},
): PdfTextItem[][] {
  const usable = items.filter((item) => item.str.trim().length > 0);
  if (usable.length === 0) return [];

  const tolerance = options.rowTolerance ?? Math.max(2, median(usable.map((i) => i.height)) * 0.6);
  const sorted = [...usable].sort((a, b) => (a.y === b.y ? a.x - b.x : a.y - b.y));

  const rows: PdfTextItem[][] = [];
  // 행의 기준 y 는 그 행에 들어온 조각들의 평균이다.
  const rowY: number[] = [];

  for (const item of sorted) {
    const lastIndex = rows.length - 1;
    if (lastIndex >= 0 && Math.abs(item.y - rowY[lastIndex]) <= tolerance) {
      const row = rows[lastIndex];
      row.push(item);
      // 기준선이 조금씩 다른 조각들을 평균으로 흡수한다.
      rowY[lastIndex] = (rowY[lastIndex] * (row.length - 1) + item.y) / row.length;
    } else {
      rows.push([item]);
      rowY.push(item.y);
    }
  }

  return rows.map((row) => [...row].sort((a, b) => a.x - b.x));
}

/**
 * 페이지 전체의 글자 조각을 세로선 위에 투영해 "비어 있는 통로"를 찾는다.
 * 그 통로의 한가운데를 열 경계로 쓴다. 정렬 방식과 무관하게 동작하는 것이 장점이다.
 */
export function detectColumnBoundaries(
  rows: PdfTextItem[][],
  options: TableOptions = {},
): number[] {
  const items = rows.flat();
  if (items.length === 0 || rows.length === 0) return [];

  const heights = items.map((item) => item.height).filter((h) => h > 0);
  const basedOnHeight = heights.length > 0 ? median(heights) : 10;
  const minGap = options.minColumnGap ?? Math.max(4, basedOnHeight * 0.9);
  const allowedEmptyRatio = options.columnGapRowRatio ?? 0.35;

  const left = Math.min(...items.map((item) => item.x));
  const right = Math.max(...items.map((item) => item.x + item.width));
  if (!(right > left)) return [];

  const binSize = 0.5;
  const binCount = Math.max(1, Math.ceil((right - left) / binSize));
  // 각 구간을 지나가는 행의 수 (한 행에서 여러 조각이 겹쳐도 한 번만 센다)
  const blocked = new Array<number>(binCount).fill(0);
  const touchedAt = new Array<number | null>(binCount).fill(null);

  // 여러 칸으로 나뉜 행만 표의 행으로 본다.
  // "받는 분 ..." 처럼 페이지 폭을 거의 다 차지하는 설명줄은 열 사이 통로를 막지만,
  // 표의 열을 정하는 근거로 삼으면 안 된다. 다칸 행이 너무 적으면 모든 행을 쓴다.
  const multiCellRows = rows.filter((row) => row.length >= 3);
  const gridRows = multiCellRows.length >= 3 ? multiCellRows : rows;

  gridRows.forEach((row, gridRowIndex) => {
    for (const item of row) {
      if (item.width <= 0) continue;
      const start = Math.max(0, Math.floor((item.x - left) / binSize));
      const end = Math.min(binCount - 1, Math.floor((item.x + item.width - left) / binSize));
      for (let b = start; b <= end; b += 1) {
        if (touchedAt[b] !== gridRowIndex) {
          touchedAt[b] = gridRowIndex;
          blocked[b] += 1;
        }
      }
    }
  });

  const emptyLimit = Math.floor(gridRows.length * allowedEmptyRatio);
  const boundaries: number[] = [];
  let runStart = -1;

  const flush = (endExclusive: number) => {
    if (runStart < 0) return;
    const width = (endExclusive - runStart) * binSize;
    if (width >= minGap) {
      const center = left + ((runStart + endExclusive) / 2) * binSize;
      // 페이지 양 끝 바깥은 열 경계가 아니다.
      const isOuterLeft = runStart === 0;
      const isOuterRight = endExclusive >= binCount;
      if (!isOuterLeft && !isOuterRight) boundaries.push(round(center, 2));
    }
    runStart = -1;
  };

  for (let b = 0; b < binCount; b += 1) {
    const isEmpty = blocked[b] <= emptyLimit;
    if (isEmpty && runStart < 0) runStart = b;
    if (!isEmpty) flush(b);
  }
  flush(binCount);

  // 너무 가까운 경계는 하나로 합친다 (같은 통로를 두 번 자르지 않도록).
  const merged: number[] = [];
  for (const b of boundaries.sort((a, b) => a - b)) {
    if (merged.length === 0 || b - merged[merged.length - 1] >= minGap * 0.5) merged.push(b);
  }
  return merged;
}

/** 글자 조각을 (행, 열) 격자로 채운다. */
export function buildGrid(
  rows: PdfTextItem[][],
  boundaries: number[],
  options: TableOptions = {},
): string[][] {
  const joinGap = (options.joinGapRatio ?? 0.28) * (median(rows.flat().map((i) => i.height)) || 10);

  return rows.map((row) => {
    const cells: string[] = new Array(boundaries.length + 1).fill("");
    const parts: { text: string; x: number; width: number }[][] = Array.from(
      { length: boundaries.length + 1 },
      () => [],
    );

    for (const item of row) {
      const text = item.str.replace(/\s+/g, " ").trim();
      if (!text) continue;
      const center = item.x + item.width / 2;
      let index = 0;
      while (index < boundaries.length && center > boundaries[index]) index += 1;
      parts[index].push({ text, x: item.x, width: item.width });
    }

    parts.forEach((group, index) => {
      if (group.length === 0) return;
      let text = "";
      let cursor: number | null = null;
      for (const part of group.sort((a, b) => a.x - b.x)) {
        // 조각 사이 간격이 글자 폭보다 넓으면 원래 공백이 있던 자리로 본다.
        if (cursor !== null && part.x - cursor > joinGap) text += " ";
        text += part.text;
        cursor = part.x + part.width;
      }
      cells[index] = text.trim();
    });

    return cells;
  });
}

/** 한 페이지 분량을 표로 만든다. */
export function itemsToTable(
  items: PdfTextItem[],
  options: TableOptions = {},
): string[][] {
  const rows = groupItemsIntoRows(items, options);
  if (rows.length === 0) return [];
  const boundaries = detectColumnBoundaries(rows, options);
  const grid = buildGrid(rows, boundaries, options);
  return tidyTable(grid, options);
}

/** 여러 페이지를 하나의 표로 합친다. 페이지마다 되풀이되는 머리글은 한 번만 남긴다. */
export function mergeTables(tables: string[][][], options: TableOptions = {}): string[][] {
  const nonEmpty = tables.filter((table) => table.length > 0);
  if (nonEmpty.length === 0) return [];
  if (nonEmpty.length === 1) return nonEmpty[0];

  const width = Math.max(...nonEmpty.map((table) => table[0].length));
  const normalized = nonEmpty.map((table) =>
    table.map((row) => {
      const copy = [...row];
      while (copy.length < width) copy.push("");
      return copy;
    }),
  );

  const header = normalized[0][0];
  const looksLikeHeader = header.filter((cell) => cell.trim() !== "").length >= 2;
  const merged: string[][] = [];
  const dropRepeated = options.dropRepeatedHeader ?? true;

  normalized.forEach((table, pageIndex) => {
    let skip = 0;
    if (dropRepeated && pageIndex > 0) {
      // 문서 제목·회사 정보처리 같이 페이지마다 똑같이 되풀이되는 첫부분을 찾는다.
      // 앞에서부터 2줄 이상 그대로 겹치면 같은 양식의 머리 부분으로 보고 통째로 생략한다.
      while (skip < table.length && skip < normalized[0].length && isSameRow(table[skip], normalized[0][skip])) {
        skip += 1;
      }
      if (skip < 2) {
        // 첫줄만 겹치는 경우는 표 머리글 한 줄이 되풀이된 것으로 본다.
        skip =
          looksLikeHeader && table.length > 0 && isSameRow(table[0], header) ? 1 : 0;
      }
    }

    table.forEach((row, rowIndex) => {
      if (rowIndex < skip) return;
      merged.push(row);
    });
  });

  return tidyTable(merged, options);
}

/** 빈 행과 빈 열을 정리한다. */
export function tidyTable(table: string[][], options: TableOptions = {}): string[][] {
  if (table.length === 0) return [];
  const width = Math.max(...table.map((row) => row.length));
  const square = table.map((row) => {
    const copy = [...row];
    while (copy.length < width) copy.push("");
    return copy.map((cell) => cell.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").trim());
  });

  let result = square;
  if (options.dropEmptyRows ?? true) {
    result = result.filter((row) => row.some((cell) => cell !== ""));
  }
  if (options.dropEmptyColumns ?? true) {
    const keep = Array.from({ length: width }, (_, c) => result.some((row) => row[c] !== ""));
    result = result.map((row) => row.filter((_, c) => keep[c]));
  }
  return result;
}

/**
 * 페이지별 결과와 합친 결과를 함께 돌려주는 상위 함수.
 * pages: 페이지별 글자 조각 목록 (1페이지부터)
 */
export function tablesFromPages(
  pages: PdfTextItem[][],
  options: TableOptions = {},
): { pages: string[][][]; merged: string[][] } {
  const perPage = pages.map((items) => {
    const table = itemsToTable(items, options);
    return (options.dropPageMarkers ?? true) ? stripPageMarkers(table) : table;
  });
  return { pages: perPage, merged: mergeTables(perPage, options) };
}

const PAGE_MARKER = /^(?:\d{1,3}\s*[/／]\s*\d{1,3}|-\s*\d{1,3}\s*-|page\s*\d{1,3}(?:\s*(?:of|[/／])\s*\d{1,3})?|\d{1,3})$/i;

/**
 * 표 맨 위/아래에 홀로 찍힌 페이지 번호("1 / 2", "- 3 -")를 걷어낸다.
 * 세로줄이 3개 이상인 표에서만 동작해, 한 칸짜리 숫자 표를 실수로 비우지 않는다.
 */
export function stripPageMarkers(table: string[][]): string[][] {
  if (table.length < 4) return table;
  const columnCount = table[0]?.length ?? 0;
  if (columnCount < 3) return table;
  const isMarker = (row: string[]) => {
    const filled = row.filter((cell) => cell.trim() !== "");
    return filled.length === 1 && PAGE_MARKER.test(filled[0].trim());
  };
  let result = table;
  if (result.length > 0 && isMarker(result[result.length - 1])) result = result.slice(0, -1);
  if (result.length > 0 && isMarker(result[0])) result = result.slice(1);
  return result;
}

/**
 * 표의 머리글 행을 추정한다.
 * PDF 에서는 문서 제목과 회사 정보가 표 위에 붙어 오는 경우가 많다.
 * 그 줄들을 먼저 걷어내려면 "어느 줄부터 표인가"를 알아야 한다.
 * 규칙: 위에서 8줄 안에서 칸이 3개 이상 채워진 행 중, 바로 아래 행과 채움 정도가 비슷한 행을 고른다.
 */
export function detectHeaderRow(table: string[][]): number {
  const limit = Math.min(table.length, 8);
  let best = 0;
  let bestScore = 0;

  for (let index = 0; index < limit; index += 1) {
    const row = table[index];
    const filled = row.filter((cell) => cell.trim() !== "").length;
    if (filled < 3) continue;
    const below = table[index + 1]
      ? table[index + 1].filter((cell) => cell.trim() !== "").length
      : 0;
    let score = filled;
    // 바로 아래 행도 비슷하게 채워져 있으면 표의 첫 줄일 가능성이 크다.
    if (Math.abs(below - filled) <= 1) score += 3;
    // 한 칸에 문장이 통째로 들어 있는 줄은 머리글이 아니다.
    if (row.some((cell) => cell.length > 60)) score -= 4;
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }

  return bestScore > 0 ? best : 0;
}

/* ------------------------------------------------------------------ */
/* pdf.js 연결 (브라우저 전용)                                          */
/* ------------------------------------------------------------------ */

type PdfJsModule = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfJsModule> | null = null;
let workerSrcOverride: string | null = null;

/** 워커 경로를 바꿔야 하는 환경(테스트, 오프라인 사본)을 위한 통로. */
export function setPdfWorkerSrc(src: string | null): void {
  workerSrcOverride = src;
  pdfjsPromise = null;
}

/**
 * pdf.js 를 지연 로딩하고 워커 경로를 지정한다.
 * 워커 파일은 postinstall 스크립트가 node_modules 에서 public/ 으로 복사해 둔다.
 * (빌드 결과물에서 node_modules 경로는 서빙되지 않기 때문에 로컬 워커를 public 에 두는 방식이 안전하다.)
 * 브라우저가 아닌 환경(Node 테스트)에서는 pdf.js 가 알아서 가짜 워커를 쓰도록 경로를 건드리지 않는다.
 */
export async function loadPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((mod) => {
      if (typeof window !== "undefined" || workerSrcOverride) {
        mod.GlobalWorkerOptions.workerSrc = workerSrcOverride ?? "/pdf.worker.min.mjs";
      }
      return mod;
    });
  }
  return pdfjsPromise;
}

export interface ExtractPdfOptions extends TableOptions {
  /** 페이지 처리 진행 상황 (1부터) */
  onProgress?: (done: number, total: number) => void;
  /** 암호가 걸린 PDF 의 비밀번호 */
  password?: string;
}

/** PDF 파일(ArrayBuffer)에서 표를 뽑아낸다. */
export async function extractPdfTables(
  data: ArrayBuffer | Uint8Array,
  options: ExtractPdfOptions = {},
): Promise<ExtractResult> {
  const started = typeof performance !== "undefined" ? performance.now() : Date.now();
  const pdfjs = await loadPdfJs();
  const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new Uint8Array(data);

  const doc = await pdfjs.getDocument({
    data: bytes,
    isEvalSupported: false,
    useSystemFonts: true,
    // 표준 폰트가 PDF 에 심어져 있지 않을 때를 대비해 pdf.js 기본 폰트 경로를 쓴다.
    standardFontDataUrl: undefined,
  }).promise;

  const pageItems: PdfTextItem[][] = [];
  let itemCount = 0;

  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const items: PdfTextItem[] = [];

    for (const raw of content.items) {
      if (!("str" in raw)) continue;
      const str = String(raw.str ?? "");
      if (str.trim() === "") continue;
      // 회전/스케일이 반영된 실제 배치 좌표로 변환한다.
      const tx = pdfjs.Util.transform(viewport.transform, raw.transform as number[]);
      const fontHeight = Math.hypot(tx[2], tx[3]) || 10;
      // viewport 배율(scale)입니다. scale:1 이면 1 이고, raw.width 는 이미 PDF 포인트 단위입니다.
      const pageScale = Math.hypot(viewport.transform[0], viewport.transform[1]) || 1;
      const width = typeof raw.width === "number" ? raw.width * pageScale : str.length * fontHeight * 0.5;
      items.push({
        str,
        x: tx[4],
        y: tx[5],
        width: Math.max(width, 0),
        height: fontHeight,
        page: pageNumber,
      });
    }

    itemCount += items.length;
    pageItems.push(items);
    options.onProgress?.(pageNumber, doc.numPages);
  }

  const { pages, merged } = tablesFromPages(pageItems, options);
  const elapsed = (typeof performance !== "undefined" ? performance.now() : Date.now()) - started;

  return {
    pages: pages.map((rows, index) => ({
      page: index + 1,
      rows,
      empty: pageItems[index].length === 0,
    })),
    merged,
    pageCount: doc.numPages,
    itemCount,
    looksScanned: itemCount === 0,
    elapsedMs: Math.round(elapsed),
  };
}

/* ------------------------------------------------------------------ */
/* 작은 도움 함수                                                       */
/* ------------------------------------------------------------------ */

export function median(values: number[]): number {
  const clean = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (clean.length === 0) return 0;
  const middle = Math.floor(clean.length / 2);
  return clean.length % 2 === 0 ? (clean[middle - 1] + clean[middle]) / 2 : clean[middle];
}

export function round(value: number, digits = 0): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function isSameRow(a: string[], b: string[]): boolean {
  const normalize = (row: string[]) => row.map((cell) => cell.replace(/\s+/g, "")).join("|");
  return normalize(a) === normalize(b);
}
