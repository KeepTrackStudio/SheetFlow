/**
 * SheetFlow 검증 스크립트
 *
 * 실행: npm test   (tsx tests/verify.ts)
 *
 * 1) 좌표 → 표 복원 규칙 (행 묶기, 열 찾기, 빈 칸, 여러 조각 합치기, 다중 페이지)
 * 2) 실제 샘플 PDF 두 개를 pdf.js 로 읽어 표가 제대로 나오는지
 * 3) .xlsx 왕복(만들고 → 다시 읽어 값·시트명·열 너비 확인), CSV BOM
 * 4) 소스에 한자/일본어 문자가 섞이지 않았는지
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as XLSX from "xlsx";

import {
  buildGrid,
  detectColumnBoundaries,
  detectHeaderRow,
  extractPdfTables,
  groupItemsIntoRows,
  itemsToTable,
  mergeTables,
  stripPageMarkers,
  tidyTable,
} from "../src/lib/pdf-table";
import type { PdfTextItem } from "../src/lib/pdf-table";
import {
  buildWorkbook,
  castCell,
  computeColumnWidths,
  displayWidth,
  formatBytes,
  isNumberLike,
  quoteCsvCell,
  safeFileName,
  safeSheetName,
  toCsv,
  workbookToArrayBuffer,
} from "../src/lib/export-sheet";
import {
  SAMPLE_HEADER_EN,
  SAMPLE_QUOTE_TABLE,
  SAMPLE_QUOTE_TABLE_EN,
  SAMPLE_TABLE,
  SAMPLE_TABLE_EN,
  sampleFiles,
  sampleTable,
} from "../src/lib/sample";
import { APP_COPY } from "../src/lib/copy";
import { EN_PAGE } from "../src/content/en-home";
import sitemap from "../src/app/sitemap";
import { SITE } from "../src/lib/site";

let passed = 0;
const failures: string[] = [];

async function check(name: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
    passed += 1;
    console.log(`  통과  ${name}`);
  } catch (error) {
    failures.push(name);
    console.log(`  실패  ${name}`);
    console.log(`        ${(error as Error).message.split("\n").join("\n        ")}`);
  }
}

/** 테스트용 글자 조각 만들기 (폭은 글자 수에 비례해 대충 잡는다) */
function item(str: string, x: number, y: number, height = 10, width?: number): PdfTextItem {
  return { str, x, y, width: width ?? str.length * height * 0.6, height, page: 1 };
}

async function main(): Promise<void> {
  console.log("\n[1] 좌표 → 표 복원 규칙");

  await check("같은 줄의 글자 조각을 y 좌표로 묶는다 (미세한 흔들림 허용)", () => {
    const items = [
      item("가", 10, 100),
      item("나", 100, 100.4),
      item("다", 10, 130),
      item("라", 100, 129.7),
    ];
    const rows = groupItemsIntoRows(items);
    assert.equal(rows.length, 2);
    assert.deepEqual(rows[0].map((i) => i.str), ["가", "나"]);
    assert.deepEqual(rows[1].map((i) => i.str), ["다", "라"]);
  });

  await check("빈 문자열 조각은 표에 넣지 않는다", () => {
    const rows = groupItemsIntoRows([item("값", 10, 10), item("   ", 80, 10)]);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].length, 1);
  });

  await check("왼쪽 정렬 표에서 열 경계를 찾고 셀을 채운다", () => {
    const items: PdfTextItem[] = [];
    const layout = [
      { x: 50, y: 100, cells: ["연번", "품명", "수량"] },
      { x: 50, y: 130, cells: ["1", "볼펜", "3"] },
      { x: 50, y: 160, cells: ["2", "공책", "10"] },
      { x: 50, y: 190, cells: ["3", "지우개", "7"] },
    ];
    for (const line of layout) {
      items.push(item(line.cells[0], line.x, line.y));
      items.push(item(line.cells[1], 110, line.y));
      items.push(item(line.cells[2], 210, line.y));
    }
    const table = itemsToTable(items);
    assert.deepEqual(table, [
      ["연번", "품명", "수량"],
      ["1", "볼펜", "3"],
      ["2", "공책", "10"],
      ["3", "지우개", "7"],
    ]);
  });

  await check("오른쪽 정렬 숫자 열도 열로 분리한다 (좌표 투영 방식)", () => {
    const items: PdfTextItem[] = [];
    const numbers = ["5", "1,250", "98", "12,000", "7"];
    numbers.forEach((value, index) => {
      const y = 100 + index * 30;
      items.push(item(`항목${index}`, 50, y, 10, 40));
      // 오른쪽 끝을 300 에 맞춘다 -> 왼쪽 좌표가 값마다 달라진다.
      items.push(item(value, 300 - value.length * 6, y, 10));
      items.push(item("비고", 360, y, 10, 24));
    });
    const table = itemsToTable(items);
    assert.equal(table[0].length, 3, `열이 3개여야 하는데 ${table[0].length}개: ${JSON.stringify(table[0])}`);
    assert.deepEqual(table.map((row) => row[1]), numbers);
    assert.ok(table.every((row) => row[2] === "비고"));
  });

  await check("값이 없는 칸은 빈 문자열로 남는다", () => {
    const items = [
      item("코드", 50, 100, 10, 24),
      item("이름", 150, 100, 10, 24),
      item("수량", 250, 100, 10, 24),
      item("A-01", 50, 130, 10, 30),
      item("3", 250, 130, 10, 6),
      item("B-02", 50, 160, 10, 30),
      item("연필", 150, 160, 10, 24),
    ];
    const table = itemsToTable(items);
    assert.equal(table.length, 3);
    assert.equal(table[1][1], "", "중간 칸이 비어 있어야 한다");
    assert.equal(table[2][2], "", "마지막 칸이 비어 있어야 한다");
    assert.equal(table[1][0], "A-01");
    assert.equal(table[2][1], "연필");
  });

  await check("한 칸 안에서 쪼개진 글자 조각을 자연스럽게 붙인다", () => {
    // "0.7mm" + "혼합" (조각 사이 간격 3pt -> 공백 유지)
    // "서울" + "시" (간격 0.2pt -> 붙여 씀)
    const items = [
      item("규격", 50, 100, 10, 24),
      item("메모", 200, 100, 10, 24),
      item("0.7mm", 50, 130, 10, 28),
      item("혼합", 81, 130, 10, 18),
      item("서울", 200, 130, 10, 18),
      item("시", 218.2, 130, 10, 4),
      item("x", 50, 160, 10, 6),
      item("y", 200, 160, 10, 6),
      item("z", 50, 190, 10, 6),
      item("w", 200, 190, 10, 6),
    ];
    const table = itemsToTable(items);
    assert.equal(table[1][0], "0.7mm 혼합");
    assert.equal(table[1][1], "서울시");
  });

  await check("모두 비어 있는 행과 열을 정리한다", () => {
    const items = [
      item("이름", 50, 100, 10, 24),
      item("금액", 200, 100, 10, 24),
      item("가", 50, 130, 10, 10),
      item("1,000", 200, 130, 10, 30),
      item("나", 50, 160, 10, 10),
      item("2,000", 200, 160, 10, 30),
      item("다", 50, 190, 10, 10),
      item("3,000", 200, 190, 10, 30),
    ];
    const table = itemsToTable(items);
    assert.equal(table.length, 4);
    assert.equal(table[0].length, 2);
  });

  await check("여러 조각으로 나뉜 페이지 폭 설명줄이 열 나누기를 방해하지 않는다", () => {
    // 표는 4열인데, 위쪽에 페이지 폭을 거의 채우는 설명줄이 두 줄 있다.
    const items: PdfTextItem[] = [
      item("2026년 12월 정산 내역서 (담당: 김서준 / 확인: 이지우 / 승인: 박하늘)", 50, 80, 11, 420),
      item("본 문서는 내부 회계 확인용으로 발행되었으며 외부 배포를 금합니다", 50, 100, 11, 360),
      item("코드", 50, 140, 10, 24),
      item("품목", 140, 140, 10, 24),
      item("수량", 260, 140, 10, 24),
      item("금액", 350, 140, 10, 24),
    ];
    for (let i = 0; i < 4; i += 1) {
      const y = 170 + i * 26;
      items.push(item(`C-${i}`, 50, y, 10, 30));
      items.push(item(`품목${i}`, 140, y, 10, 36));
      items.push(item(`${i + 1}`, 260, y, 10, 6));
      items.push(item(`${(i + 1) * 1000}`, 350, y, 10, 24));
    }
    const table = itemsToTable(items);
    const headerIndex = table.findIndex((row) => row[0] === "코드");
    assert.ok(headerIndex >= 0, `머리글 행을 찾지 못했다: ${JSON.stringify(table)}`);
    assert.equal(table[headerIndex].length, 4);
    assert.deepEqual(table[headerIndex + 1], ["C-0", "품목0", "1", "1000"]);
  });

  await check("페이지마다 되풀이되는 머리글은 합칠 때 한 번만 남긴다", () => {
    const page1 = [
      ["품명", "수량"],
      ["볼펜", "1"],
      ["공책", "2"],
    ];
    const page2 = [
      ["품명", "수량"],
      ["지우개", "3"],
      ["자", "4"],
    ];
    const merged = mergeTables([page1, page2]);
    assert.deepEqual(merged, [
      ["품명", "수량"],
      ["볼펜", "1"],
      ["공책", "2"],
      ["지우개", "3"],
      ["자", "4"],
    ]);
  });

  await check("페이지 제목·회사 정보처럼 통째로 되풀이되는 첫부분도 한 번만 남긴다", () => {
    const lead = [
      ["거래명세서", "", ""],
      ["공급자", "한결오피스", ""],
      ["품명", "수량", "금액"],
    ];
    const page1 = [...lead, ["볼펜", "1", "500"]];
    const page2 = [...lead.map((row) => [...row]), ["공책", "2", "900"]];
    const merged = mergeTables([page1, page2]);
    assert.deepEqual(merged, [
      ["거래명세서", "", ""],
      ["공급자", "한결오피스", ""],
      ["품명", "수량", "금액"],
      ["볼펜", "1", "500"],
      ["공책", "2", "900"],
    ]);
  });

  await check("표 위의 문서 제목·회사 정보를 건너뛰고 머리글 행을 찾는다", () => {
    const table = [
      ["", "", "", "", "", "No. 2026-12-0015", ""],
      ["", "거래명세서", "", "", "", "", ""],
      ["공급자", "주식회사 한결오피스", "", "공급받는자", "", "주식회사 파도소프트", ""],
      ["연번", "품명", "규격", "수량", "단가", "공급가액", "세액"],
      ["1", "A4 복사용지", "80g / 500매", "12", "4,200", "50,400", "5,040"],
      ["2", "토너 카트리지", "CF258A", "3", "89,000", "267,000", "26,700"],
    ];
    assert.equal(detectHeaderRow(table), 3);
    // 이미 머리글로 시작하는 표는 0 을 돌려준다.
    assert.equal(detectHeaderRow([["품명", "수량", "금액"], ["볼펜", "1", "500"], ["공책", "2", "900"]]), 0);
    // 칸이 두 개뿐인 표는 건너뛰지 않는다.
    assert.equal(detectHeaderRow([["항목", "값"], ["가", "1"], ["나", "2"]]), 0);
  });

  await check("페이지 번호만 찍힌 행을 걷어낸다", () => {
    const table = [
      ["품명", "수량", "금액"],
      ["볼펜", "1", "500"],
      ["공책", "2", "900"],
      ["자", "3", "700"],
      ["2 / 3", "", ""],
    ];
    assert.deepEqual(stripPageMarkers(table), table.slice(0, 4));
    // 두 칸짜리 표는 건드리지 않는다.
    const narrow = [
      ["항목", "값"],
      ["1", "2"],
      ["3", "4"],
      ["5", "6"],
    ];
    assert.deepEqual(stripPageMarkers(narrow), narrow);
  });

  await check("빈 페이지와 짧은 표가 섞여 있어도 합치기가 무너지지 않는다", () => {
    const merged = mergeTables([[], [["가", "나"]], [["다", "라", "마"]]]);
    assert.equal(merged.length, 2);
    assert.equal(merged[0].length, 3);
    assert.deepEqual(merged[0], ["가", "나", ""]);
  });

  await check("열 경계는 페이지 양 끝 바깥에 생기지 않는다", () => {
    const items = [item("하나", 50, 100, 10, 24), item("둘", 200, 100, 10, 24), item("셋", 350, 100, 10, 24)];
    const rows = groupItemsIntoRows(items);
    const boundaries = detectColumnBoundaries(rows);
    assert.equal(boundaries.length, 2);
    assert.ok(boundaries.every((value) => value > 50 && value < 400));
  });

  await check("병합된 칸의 글자는 가운데가 속한 열에 들어간다", () => {
    const rows = groupItemsIntoRows([
      item("구분", 50, 100, 10, 20),
      item("값", 150, 100, 10, 12),
      item("메모", 250, 100, 10, 20),
      item("가", 50, 130, 10, 10),
      item("1", 150, 130, 10, 6),
      item("긴 메모입니다", 250, 130, 10, 60),
      item("나", 50, 160, 10, 10),
      item("2", 150, 160, 10, 6),
      item("짧다", 250, 160, 10, 20),
    ]);
    const grid = buildGrid(rows, detectColumnBoundaries(rows));
    assert.deepEqual(grid[1], ["가", "1", "긴 메모입니다"]);
    assert.deepEqual(grid[2], ["가", "2", "짧다"].map((v, i) => (i === 0 ? "나" : v)));
  });

  await check("tidyTable 은 모든 행의 길이를 맞춘다", () => {
    const result = tidyTable([
      ["가", "나"],
      ["다"],
      ["", ""],
    ]);
    assert.deepEqual(result, [
      ["가", "나"],
      ["다", ""],
    ]);
  });

  console.log("\n[2] 실제 PDF 파일 추출");

  await check("2페이지 거래명세서: 표 구조와 값이 그대로 복원된다", async () => {
    const result = await extractPdfTables(readPdf("public/samples/trade-statement.pdf"));
    assert.equal(result.pageCount, 2);
    assert.equal(result.looksScanned, false);
    assert.ok(result.itemCount > 100, `글자 조각이 너무 적다: ${result.itemCount}`);

    const page1 = result.pages[0].rows;
    const headerIndex = page1.findIndex((row) => row[0] === "연번");
    assert.ok(headerIndex >= 0, "머리글 행을 찾지 못했다");
    assert.deepEqual(page1[headerIndex], ["연번", "품명", "규격", "수량", "단가", "공급가액", "세액"]);
    assert.deepEqual(page1[headerIndex + 1], [
      "1",
      "A4 복사용지",
      "80g / 500매",
      "12",
      "4,200",
      "50,400",
      "5,040",
    ]);
    // 1페이지에 12개 품목이 들어 있다.
    const dataRows = page1.slice(headerIndex + 1).filter((row) => /^\d+$/.test(row[0]));
    assert.equal(dataRows.length, 12, `1페이지 품목 수: ${dataRows.length}`);
    assert.equal(result.pages[1].rows.filter((row) => /^\d+$/.test(row[0])).length, 8);

    // 합친 표에는 머리글이 한 번만 나오고, 20개 품목이 모두 이어진다.
    const merged = result.merged;
    assert.equal(merged.filter((row) => row[0] === "연번").length, 1, "머리글이 두 번 들어갔다");
    const numbers = merged.filter((row) => /^\d+$/.test(row[0])).map((row) => Number(row[0]));
    assert.deepEqual(numbers, Array.from({ length: 20 }, (_, i) => i + 1));
    assert.ok(
      merged.some((row) => row.includes("합계") && row.includes("1,242,600")),
      "합계 행이 없다",
    );
    // 페이지 번호(1 / 2, 2 / 2)는 표에 남지 않는다.
    assert.ok(!merged.some((row) => row.includes("1 / 2")), "페이지 번호가 남았다");
  });

  await check("1페이지 견적서: 숫자 열과 안내 문구가 분리된다", async () => {
    const result = await extractPdfTables(readPdf("public/samples/quotation.pdf"));
    assert.equal(result.pageCount, 1);
    const table = result.pages[0].rows;
    const headerIndex = table.findIndex((row) => row[0] === "항목");
    assert.ok(headerIndex >= 0);
    assert.deepEqual(table[headerIndex], ["항목", "내용", "수량", "단가", "금액"]);
    assert.deepEqual(table[headerIndex + 1], ["기본 상담", "요구사항 정리 및 일정 협의", "1", "150,000", "150,000"]);
    assert.ok(
      table.some((row) => row[4] === "1,690,000"),
      `합계 금액을 찾지 못했다: ${JSON.stringify(table)}`,
    );
  });

  console.log("\n[3] 엑셀 / CSV 내보내기");

  await check("xlsx 로 만들었다가 다시 읽어도 값·시트명이 그대로다", () => {
    const rows = SAMPLE_TABLE;
    const workbook = buildWorkbook({ rows, sheetName: "거래명세서 2026-12", header: true });
    assert.deepEqual(workbook.SheetNames, ["거래명세서 2026-12"]);

    const buffer = workbookToArrayBuffer(workbook);
    assert.ok(buffer.byteLength > 1000);
    // xlsx 는 ZIP 형식이라 앞 두 바이트가 PK 다.
    const head = new Uint8Array(buffer, 0, 2);
    assert.equal(String.fromCharCode(head[0], head[1]), "PK");

    const readBack = XLSX.read(buffer, { type: "array", cellStyles: true });
    const sheet = readBack.Sheets["거래명세서 2026-12"];
    const matrix = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, raw: true });
    assert.deepEqual(matrix[0], ["연번", "품명", "규격", "수량", "단가", "공급가액", "세액", "비고"]);
    assert.equal(matrix[1][1], "A4 복사용지");
    // 숫자 모양 값은 숫자로 저장된다.
    assert.equal(matrix[1][3], 12);
    assert.equal(typeof matrix[1][3], "number");
    // 머리글은 숫자로 보여도 글자로 남는다.
    assert.equal(typeof matrix[0][0], "string");
    // 열 너비가 지정되어 있다.
    const cols = sheet["!cols"];
    assert.ok(Array.isArray(cols) && cols.length === 8, `열 너비 정보 없음: ${JSON.stringify(cols)}`);
    assert.ok((cols?.[1]?.wch ?? 0) >= 8);
  });

  await check("시트 이름의 사용할 수 없는 문자와 길이를 정리한다", () => {
    assert.equal(safeSheetName("거래/명세서*2026"), "거래 명세서 2026");
    assert.equal(safeSheetName(""), "SheetFlow");
    assert.equal(safeSheetName("가".repeat(40)).length, 31);
    assert.equal(safeSheetName("[ ] : * ? / \\"), "SheetFlow");
  });

  await check("CSV 는 UTF-8 BOM 으로 시작하고 쉼표·따옴표를 안전하게 감싼다", () => {
    const csv = toCsv([
      ["품명", "규격", "메모"],
      ["A4 복사용지", "80g, 500매", '인용 "표시" 포함'],
      ["줄바꿈", "값", "여러\n줄"],
    ]);
    const bytes = new Uint8Array(Buffer.from(csv, "utf8"));
    assert.deepEqual([...bytes.slice(0, 3)], [0xef, 0xbb, 0xbf], "BOM 이 없다");
    const text = csv.slice(1);
    assert.ok(!text.includes("\n\n"));
    assert.ok(text.startsWith("품명,규격,메모\r\n"));
    assert.ok(text.includes('"80g, 500매"'), "쉼표가 든 값이 감싸지지 않았다");
    assert.ok(text.includes('"인용 ""표시"" 포함"'), "따옴표 이스케이프가 틀렸다");
    assert.ok(text.includes('"여러\n줄"'), "줄바꿈이 든 값이 감싸지지 않았다");
    // 줄바꿈을 \n 으로 바꾸면 CRLF 가 섞이지 않는다.
    assert.ok(!toCsv([["가", "나"]], { newline: "\n" }).slice(1).includes("\r"));
  });

  await check("quoteCsvCell 은 필요할 때만 감싼다", () => {
    assert.equal(quoteCsvCell("보통값"), "보통값");
    assert.equal(quoteCsvCell("쉼표,포함"), '"쉼표,포함"');
    assert.equal(quoteCsvCell("앞뒤 공백 "), '"앞뒤 공백 "');
    assert.equal(quoteCsvCell('"따옴표"'), '"""따옴표"""');
  });

  await check("숫자로 바꿀 값과 글자로 남길 값을 구분한다", () => {
    assert.equal(isNumberLike("1,200"), true);
    assert.equal(isNumberLike("-3500"), true);
    assert.equal(isNumberLike("0.5"), true);
    assert.equal(isNumberLike("214-88-01234"), false);
    assert.equal(isNumberLike("2026-12-15"), false);
    assert.equal(isNumberLike("010-5610-2902"), false);
    assert.equal(isNumberLike("01234"), false, "앞자리 0 은 코드로 본다");
    assert.equal(isNumberLike("A4"), false);
    assert.equal(castCell("1,200", true), 1200);
    assert.equal(castCell("1,200", false), "1,200");
    assert.equal(castCell("", true), "");
    assert.equal(castCell("CF258A", true), "CF258A");
  });

  await check("열 너비는 한글을 두 칸으로 세어 계산한다", () => {
    assert.equal(displayWidth("abc"), 3);
    assert.equal(displayWidth("가나다"), 6);
    // 가장 긴 값(한글 8자 = 16칸) + 여유 3칸
    const widths = computeColumnWidths([["가"], ["가나다라마바사아"]], 8, 46);
    assert.equal(widths[0].wch, 19);
    const wide = computeColumnWidths([["가".repeat(80)]], 8, 46);
    assert.equal(wide[0].wch, 46);
  });

  await check("파일 이름을 안전하게 만든다", () => {
    assert.equal(safeFileName("거래명세서.pdf", "xlsx"), "거래명세서.xlsx");
    assert.equal(safeFileName("a/b:c*?.pdf", "csv"), "a b c.csv");
    assert.equal(safeFileName("   ", "csv"), "sheetflow.csv");
  });

  await check("파일 크기 표기", () => {
    assert.equal(formatBytes(0), "0 B");
    assert.equal(formatBytes(900), "900 B");
    assert.equal(formatBytes(1024 * 1024), "1.0 MB");
  });

  await check("샘플 표는 모두 같은 열 수를 갖는다", () => {
    for (const row of SAMPLE_TABLE) assert.equal(row.length, 8);
    const quoteColumns = SAMPLE_QUOTE_TABLE[0].length;
    for (const row of SAMPLE_QUOTE_TABLE) assert.equal(row.length, quoteColumns);
    const workbook = buildWorkbook({ rows: SAMPLE_QUOTE_TABLE, sheetName: "견적서" });
    const again = XLSX.read(workbookToArrayBuffer(workbook), { type: "array" });
    assert.ok(again.Sheets["견적서"]);
  });

  console.log("\n[4] 표기 점검");

  await check("소스·문서에 한자와 일본어 문자가 없다", () => {
    const forbidden = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        if (["node_modules", ".next", ".git", "samples"].includes(name)) continue;
        const full = join(dir, name);
        const stat = statSync(full);
        if (stat.isDirectory()) {
          walk(full);
          continue;
        }
        if (!/\.(ts|tsx|mjs|js|css|md|json|txt|py)$/.test(name)) continue;
        const text = readFileSync(full, "utf8");
        const match = text.match(forbidden);
        if (match) {
          const index = text.indexOf(match[0]);
          offenders.push(`${full}: "${match[0]}" 근처 "${text.slice(Math.max(0, index - 12), index + 12)}"`);
        }
      }
    };
    for (const dir of ["src", "tests", "scripts", "public", "."]) {
      if (dir === ".") {
        for (const name of ["README.md", "package.json", "next.config.ts"]) {
          if (!existsSync(name)) continue;
          const text = readFileSync(name, "utf8");
          if (forbidden.test(text)) offenders.push(name);
        }
        continue;
      }
      walk(dir);
    }
    // 광고 스크립트 안내용으로 넣은 코드 조각도 검사 대상이다.
    assert.equal(offenders.length, 0, `한자/일본어 문자가 섞였다:\n${offenders.join("\n")}`);
  });

  console.log("\n[5] 영문 버전(/en)");

  await check("영문 샘플 거래명세서는 8열이고 엑셀로 다시 읽힌다", () => {
    for (const row of SAMPLE_TABLE_EN) assert.equal(row.length, 8);
    assert.deepEqual(SAMPLE_TABLE_EN[0], SAMPLE_HEADER_EN);
    assert.ok(
      SAMPLE_TABLE_EN.some((row) => row.includes("Total") && row.includes("713,400")),
      "합계 행이 없다",
    );
    const workbook = buildWorkbook({ rows: SAMPLE_TABLE_EN, sheetName: "invoice-sample" });
    const again = XLSX.read(workbookToArrayBuffer(workbook), { type: "array" });
    assert.ok(again.Sheets["invoice-sample"], "영문 시트가 만들어지지 않았다");
  });

  await check("영문 견적서 샘플은 5열이고 금액이 들어 있다", () => {
    const columns = SAMPLE_QUOTE_TABLE_EN[0].length;
    assert.equal(columns, 5);
    for (const row of SAMPLE_QUOTE_TABLE_EN) assert.equal(row.length, columns);
    assert.ok(SAMPLE_QUOTE_TABLE_EN.some((row) => row[4] === "1,610,000"));
  });

  await check("sampleTable 은 언어에 맞는 표를 돌려준다", () => {
    assert.equal(sampleTable("ko", "trade"), SAMPLE_TABLE);
    assert.equal(sampleTable("en", "quote"), SAMPLE_QUOTE_TABLE_EN);
    assert.deepEqual(
      sampleFiles("en").map((file) => file.href),
      ["/samples/invoice-en.pdf", "/samples/quote-en.pdf"],
    );
    assert.deepEqual(
      sampleFiles("ko").map((file) => file.href),
      ["/samples/trade-statement.pdf", "/samples/quotation.pdf"],
    );
  });

  await check("영문 2페이지 invoice PDF 에서 표가 영어 그대로 복원된다", async () => {
    const result = await extractPdfTables(readPdf("public/samples/invoice-en.pdf"));
    assert.equal(result.pageCount, 2);
    const page1 = result.pages[0].rows;
    const headerIndex = page1.findIndex((row) => row[0] === "No.");
    assert.ok(headerIndex >= 0, `머리글 행을 찾지 못했다: ${JSON.stringify(page1.slice(0, 5))}`);
    assert.deepEqual(page1[headerIndex], [
      "No.",
      "Item",
      "Specification",
      "Qty",
      "Unit Price",
      "Amount",
      "Tax",
    ]);
    assert.deepEqual(page1[headerIndex + 1], [
      "1",
      "A4 copy paper",
      "80 gsm / 500 sheets",
      "12",
      "4,200",
      "50,400",
      "5,040",
    ]);
    const numbers = result.merged
      .filter((row) => /^\d+$/.test(row[0]))
      .map((row) => Number(row[0]));
    assert.deepEqual(numbers, Array.from({ length: 20 }, (_, i) => i + 1));
    assert.ok(
      result.merged.some((row) => row.includes("Total") && row.includes("1,242,600")),
      "합계 행이 없다",
    );
  });

  await check("영문 1페이지 quote PDF 도 표로 복원된다", async () => {
    const result = await extractPdfTables(readPdf("public/samples/quote-en.pdf"));
    assert.equal(result.pageCount, 1);
    const table = result.pages[0].rows;
    const headerIndex = table.findIndex((row) => row[0] === "Item");
    assert.ok(headerIndex >= 0, `머리글 행을 찾지 못했다: ${JSON.stringify(table.slice(0, 4))}`);
    assert.deepEqual(table[headerIndex], ["Item", "Description", "Qty", "Unit Price", "Amount"]);
    assert.deepEqual(table[headerIndex + 1], [
      "Service scoping",
      "Requirements review and schedule",
      "1",
      "150,000",
      "150,000",
    ]);
    assert.ok(table.some((row) => row[4] === "1,690,000"), "합계 금액을 찾지 못했다");
  });

  await check("영문 화면 문구에 한글·한자가 섞이지 않는다", () => {
    const forbidden = /[\uac00-\ud7af\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;
    const strings: string[] = [];
    const collect = (value: unknown) => {
      if (typeof value === "string") {
        strings.push(value);
      } else if (typeof value === "function") {
        const call = value as (...args: unknown[]) => unknown;
        strings.push(String(call(2, 3, true)), String(call(1, 1, false)));
      } else if (Array.isArray(value)) {
        value.forEach(collect);
      } else if (value && typeof value === "object") {
        Object.values(value).forEach(collect);
      }
    };
    collect(APP_COPY.en);
    collect(EN_PAGE);
    const offenders = strings.filter((text) => forbidden.test(text));
    assert.equal(
      offenders.length,
      0,
      `영문 문구에 한글/한자가 섞였다: ${JSON.stringify(offenders.slice(0, 5))}`,
    );
  });

  await check("영문 UI 에 변환·내려받기 문구가 모두 있다", () => {
    const t = APP_COPY.en;
    assert.equal(t.downloadXlsx, "Download Excel (.xlsx)");
    assert.equal(t.downloadCsv, "Download CSV");
    assert.equal(t.chooseFile, "Choose a PDF");
    assert.equal(t.dropTitle, "Drop your PDF here");
    assert.equal(t.trySample, "Try a sample invoice");
    assert.equal(t.headerToggle, "Use the first row as a header");
    assert.ok(t.previewEmpty.startsWith("No table found"));
    assert.equal(t.progress(1, 3), "Page 1 of 3");
    assert.equal(EN_PAGE.hero.primary, "Convert a PDF now");
    assert.equal(EN_PAGE.faq.length, 5);
    assert.equal(EN_PAGE.guide.reasons.length, 3);
    assert.equal(EN_PAGE.guide.useCases.length, 6);
    assert.equal(EN_PAGE.steps.length, 3);
    assert.equal(EN_PAGE.features.length, 3);
    // 영문 검색어가 제목·설명에 들어 있어야 한다.
    assert.ok(/pdf table to excel free/i.test(EN_PAGE.metaTitle), "제목에 영문 검색어가 없다");
    assert.ok(
      /convert pdf to xlsx/i.test(EN_PAGE.metaTitle),
      "제목에 browser 변환 검색어가 없다",
    );
    assert.ok(/no upload/i.test(EN_PAGE.metaDescription));
  });

  await check("영문 페이지 소스에 한글이 남아 있지 않다", () => {
    const hangul = /[\uac00-\ud7af]/;
    const files = [
      "src/app/(en)/layout.tsx",
      "src/app/(en)/en/page.tsx",
      "src/content/en-home.ts",
    ];
    const offenders = files.filter((file) => hangul.test(readFileSync(file, "utf8")));
    assert.equal(offenders.length, 0, `영문 소스에 한글이 남았다: ${offenders.join(", ")}`);
  });

  await check("헤더에 KO/EN 전환이 있고 두 언어 레이아웃이 lang 을 지정한다", () => {
    const header = readFileSync("src/components/SiteHeader.tsx", "utf8");
    assert.ok(header.includes('href="/en"'), "헤더에 /en 링크가 없다");
    assert.ok(header.includes('hrefLang="ko"') && header.includes('hrefLang="en"'));
    assert.ok(header.includes("KO") && header.includes("EN"));
    assert.ok(
      readFileSync("src/app/(ko)/layout.tsx", "utf8").includes('lang="ko"'),
      "한국어 레이아웃에 lang=ko 가 없다",
    );
    assert.ok(
      readFileSync("src/app/(en)/layout.tsx", "utf8").includes('lang="en"'),
      "영문 레이아웃에 lang=en 이 없다",
    );
    const enPage = readFileSync("src/app/(en)/en/page.tsx", "utf8");
    assert.ok(enPage.includes('locale="en"'), "영문 페이지가 변환기에 en 을 넘기지 않는다");
    assert.ok(enPage.includes("FAQPage"), "영문 FAQ 구조화 데이터가 없다");
  });

  await check("사이트맵에 /en 과 hreflang alternates 가 들어 있다", () => {
    const list = sitemap();
    const korean = list.find((item) => item.url === `${SITE.url}/`);
    const english = list.find((item) => item.url === `${SITE.url}/en`);
    assert.ok(korean, "사이트맵에 한국어 홈이 없다");
    assert.ok(english, "사이트맵에 /en 이 없다");
    const languages = english?.alternates?.languages as unknown as Record<string, string>;
    assert.ok(languages, "/en 항목에 언어 정보가 없다");
    assert.equal(languages.ko, `${SITE.url}/`);
    assert.equal(languages.en, `${SITE.url}/en`);
    assert.equal(languages["x-default"], `${SITE.url}/en`);
    const koreanLanguages = korean?.alternates?.languages as unknown as Record<string, string>;
    assert.equal(koreanLanguages.en, `${SITE.url}/en`);
    assert.ok(list.length >= 6, "사이트맵 항목이 너무 적다");
  });

  console.log(`\n결과: ${passed}개 통과, ${failures.length}개 실패`);
  if (failures.length > 0) {
    console.log(`실패 목록: ${failures.join(", ")}`);
    process.exit(1);
  }
}

/** PDF 파일을 pdf.js 가 받아들이는 ArrayBuffer 로 읽는다. */
function readPdf(path: string): ArrayBuffer {
  const buffer = readFileSync(path);
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
