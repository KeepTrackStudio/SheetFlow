/**
 * 표 → 엑셀(.xlsx) / CSV 변환
 *
 * 브라우저에서만 동작한다. 서버 업로드 없이 Blob 으로 만들어 바로 내려받는다.
 * Node 테스트에서도 같은 함수를 쓸 수 있도록, 파일 만들기(buildWorkbook)와
 * 다운로드(downloadBlob)를 분리해 두었다.
 */
import * as XLSX from "xlsx";

export interface ExportOptions {
  /** 시트 이름 (엑셀 탭 이름). 31자 제한, 사용할 수 없는 문자는 자동 정리 */
  sheetName?: string;
  /** 첫 행을 머리글로 굵게 표시할지 */
  header?: boolean;
  /** "1,200" 같은 숫자 모양 문자열을 실제 숫자로 바꿀지 */
  parseNumbers?: boolean;
  /** 열 너비를 내용에 맞춰 자동 조정할지 */
  autoWidth?: boolean;
  /** CSV 줄바꿈 (기본 CRLF) */
  newline?: "\r\n" | "\n";
}

const NUMBER_LIKE = /^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;

/** "1,200" 처럼 사람이 읽는 숫자 모양인지 (사업자번호·날짜·전화번호는 제외) */
export function isNumberLike(value: string): boolean {
  const text = value.trim();
  if (!NUMBER_LIKE.test(text)) return false;
  // 010-1234, 2026-12-15 같은 값은 위 정규식에 걸리지 않지만,
  // 0으로 시작하는 코드(01234)는 숫자로 바꾸면 앞자리가 사라지므로 문자열로 둔다.
  if (/^-?0\d/.test(text) && !/^-?0\./.test(text)) return false;
  return text.replace(/[^0-9]/g, "").length <= 15;
}

/** 숫자로 바꿀 수 있으면 숫자, 아니면 문자열 그대로 */
export function castCell(value: string, parseNumbers: boolean): string | number {
  if (!parseNumbers) return value;
  const text = value.trim();
  if (text === "") return "";
  if (!isNumberLike(text)) return value;
  const parsed = Number(text.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : value;
}

/** 한글은 폭 2, 영문/숫자는 폭 1로 세어 열 너비를 정한다. */
export function displayWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (code === 0x200b) continue;
    width += code > 0x2e80 ? 2 : 1;
  }
  return width;
}

/** 엑셀 열 너비(문자 단위) 자동 계산. 너무 좁거나 넓지 않게 잘라 준다. */
export function computeColumnWidths(rows: string[][], min = 8, max = 46): { wch: number }[] {
  const columnCount = rows.reduce((maxWidth, row) => Math.max(maxWidth, row.length), 0);
  const widths: { wch: number }[] = [];
  for (let column = 0; column < columnCount; column += 1) {
    let longest = 0;
    for (const row of rows) {
      const cell = row[column] ?? "";
      // 긴 메모 열이 화면을 다 차지하지 않도록 2줄 정도까지만 반영한다.
      const width = displayWidth(cell);
      longest = Math.max(longest, Math.min(width, 60));
    }
    widths.push({ wch: Math.min(max, Math.max(min, longest + 3)) });
  }
  return widths;
}

/** 시트 이름 정리: 엑셀에서 쓸 수 없는 문자 제거, 31자 제한 */
export function safeSheetName(name: string, fallback = "SheetFlow"): string {
  const cleaned = name.replace(/[\\/?*[\]:]/g, " ").replace(/\s+/g, " ").trim();
  const sliced = cleaned.slice(0, 31).trim();
  return sliced.length > 0 ? sliced : fallback;
}

/** 파일 이름 정리: 운영체제에서 문제가 되는 문자 제거 */
export function safeFileName(name: string, extension: string): string {
  const base = name
    .replace(/\.(pdf|xlsx|csv)$/i, "")
    .replace(/[\\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const stem = base.length > 0 ? base : "sheetflow";
  return `${stem}.${extension}`;
}

export interface BuildSheetInput {
  rows: string[][];
  sheetName?: string;
  header?: boolean;
  parseNumbers?: boolean;
}

/** 표 데이터를 엑셀 워크북으로 만든다. */
export function buildWorkbook(input: BuildSheetInput): XLSX.WorkBook {
  const { rows, sheetName = "SheetFlow", header = true, parseNumbers = true } = input;
  const aoa: (string | number)[][] = rows.map((row, rowIndex) =>
    row.map((cell) => {
      // 첫 행(머리글)은 숫자로 보여도 글자로 남긴다. "2024" 같은 머리글이 숫자가 되면 보기 나빠진다.
      if (header && rowIndex === 0) return cell;
      return castCell(cell, parseNumbers);
    }),
  );

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  worksheet["!cols"] = computeColumnWidths(rows.map((row) => row.map((cell) => String(cell))));

  // 머리글 범위를 자동 필터로 잡아 두면 엑셀에서 바로 정렬/필터를 쓸 수 있다.
  if (header && rows.length > 1) {
    const width = Math.max(...rows.map((row) => row.length));
    worksheet["!autofilter"] = {
      ref: XLSX.utils.encode_range({
        s: { r: 0, c: 0 },
        e: { r: rows.length - 1, c: Math.max(0, width - 1) },
      }),
    };
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName(sheetName));
  return workbook;
}

/** 엑셀 파일 바이트 (브라우저와 Node 모두에서 사용) */
export function workbookToArrayBuffer(workbook: XLSX.WorkBook): ArrayBuffer {
  return XLSX.write(workbook, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
}

/** CSV 문자열. 엑셀에서 한글이 깨지지 않도록 UTF-8 BOM 을 붙인다. */
export function toCsv(rows: string[][], options: ExportOptions = {}): string {
  const newline = options.newline ?? "\r\n";
  const body = rows
    .map((row) => row.map((cell) => quoteCsvCell(cell, newline)).join(","))
    .join(newline);
  return `\uFEFF${body}`;
}

export function quoteCsvCell(cell: string, newline: string = "\r\n"): string {
  const text = cell ?? "";
  const needsQuote =
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r") ||
    text !== text.trim() ||
    text.includes(";");
  if (!needsQuote) return text;
  if (newline === "\n") return `"${text.replace(/"/g, '""').replace(/\r\n/g, "\n")}"`;
  return `"${text.replace(/"/g, '""')}"`;
}

/* ------------------------------------------------------------------ */
/* 브라우저 다운로드                                                    */
/* ------------------------------------------------------------------ */

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // 사파리에서 즉시 회수하면 다운로드가 취소되므로 조금 뒤에 정리한다.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export interface DownloadInput extends ExportOptions {
  rows: string[][];
  fileName: string;
}

/** 엑셀 다운로드 */
export function downloadXlsx(input: DownloadInput): void {
  const workbook = buildWorkbook({
    rows: input.rows,
    sheetName: input.sheetName ?? input.fileName,
    header: input.header ?? true,
    parseNumbers: input.parseNumbers ?? true,
  });
  const buffer = workbookToArrayBuffer(workbook);
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  downloadBlob(blob, safeFileName(input.fileName, "xlsx"));
}

/** CSV 다운로드 */
export function downloadCsv(input: DownloadInput): void {
  const csv = toCsv(input.rows, input);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, safeFileName(input.fileName, "csv"));
}

/** 파일 크기를 사람이 읽기 좋게 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
}
