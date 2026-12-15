"use client";

import { memo } from "react";

import { APP_COPY } from "@/lib/copy";
import type { AppCopy } from "@/lib/copy";
import type { Locale } from "@/lib/locale";

export interface PreviewTableProps {
  rows: string[][];
  /** 첫 행을 머리글로 볼지 */
  header: boolean;
  locale?: Locale;
  onChangeCell: (rowIndex: number, columnIndex: number, value: string) => void;
  onDeleteRow: (rowIndex: number) => void;
}

/**
 * 변환 결과 미리보기.
 * 칸을 직접 고칠 수 있고, 행을 지울 수 있다. (PDF 에서 딸려온 제목·페이지 번호 정리용)
 */
function PreviewTable({
  rows,
  header,
  locale = "ko",
  onChangeCell,
  onDeleteRow,
}: PreviewTableProps) {
  const t = APP_COPY[locale];
  const columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
  if (rows.length === 0 || columnCount === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-ink-950/40 px-6 py-14 text-center text-sm text-muted">
        {t.previewEmpty}
      </div>
    );
  }

  const headerRow = header ? rows[0] : null;
  const bodyRows = header ? rows.slice(1) : rows;
  const bodyOffset = header ? 1 : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-950/50">
      <div className="max-h-[min(62vh,640px)] overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[13px]">
          <thead className={header ? "sticky top-0 z-20" : "sticky top-0 z-20 bg-ink-800"}>
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-30 w-11 min-w-11 border-b border-r border-white/10 bg-ink-800 px-2 py-2.5 text-center text-[11px] font-semibold text-muted-soft"
              >
                #
              </th>
              {(headerRow ?? Array.from({ length: columnCount }, (_, i) => t.previewColumn(i))).map(
                (cell, columnIndex) => (
                  <th
                    key={columnIndex}
                    scope="col"
                    className="min-w-[7rem] border-b border-r border-white/10 bg-ink-800 px-3 py-2.5 text-left text-[12px] font-semibold text-paper last:border-r-0"
                  >
                    <span className="block max-w-[16rem] truncate" title={cell}>
                      {cell || <span className="text-muted-soft">{t.previewEmptyHeader}</span>}
                    </span>
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {bodyRows.map((row, index) => (
              <Row
                key={`${bodyOffset + index}`}
                row={row}
                rowIndex={bodyOffset + index}
                displayIndex={index + 1}
                columnCount={columnCount}
                copy={t}
                onChangeCell={onChangeCell}
                onDeleteRow={onDeleteRow}
              />
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 bg-ink-900/70 px-3 py-2 text-[11.5px] text-muted-soft">
          <span>{t.previewCount(rows.length, columnCount, header)}</span>
          <span>{t.previewHint}</span>
        </div>
      ) : null}
    </div>
  );
}

interface RowProps {
  row: string[];
  rowIndex: number;
  displayIndex: number;
  columnCount: number;
  copy: AppCopy;
  onChangeCell: (rowIndex: number, columnIndex: number, value: string) => void;
  onDeleteRow: (rowIndex: number) => void;
}

const Row = memo(function Row({
  row,
  rowIndex,
  displayIndex,
  columnCount,
  copy,
  onChangeCell,
  onDeleteRow,
}: RowProps) {
  return (
    <tr className="group">
      <th
        scope="row"
        className="sticky left-0 z-10 w-11 min-w-11 border-b border-r border-white/8 bg-ink-900 px-1 py-1 text-center align-middle text-[11px] font-normal text-muted-soft"
      >
        <span className="group-hover:hidden">{displayIndex}</span>
        <button
          type="button"
          onClick={() => onDeleteRow(rowIndex)}
          className="mx-auto hidden h-6 w-6 items-center justify-center rounded-md text-muted-soft transition hover:bg-red-500/15 hover:text-red-300 group-hover:flex"
          aria-label={copy.previewDelete(displayIndex)}
          title={copy.previewDelete(displayIndex)}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
          </svg>
        </button>
      </th>
      {Array.from({ length: columnCount }, (_, columnIndex) => (
        <td
          key={columnIndex}
          className="border-b border-r border-white/8 p-0 align-middle last:border-r-0 focus-within:bg-brand-cyan/8"
        >
          <input
            value={row[columnIndex] ?? ""}
            onChange={(event) => onChangeCell(rowIndex, columnIndex, event.target.value)}
            spellCheck={false}
            autoComplete="off"
            aria-label={copy.previewCell(displayIndex, columnIndex + 1)}
            title={row[columnIndex] ?? ""}
            className="w-full min-w-0 bg-transparent px-3 py-2 text-[13px] text-paper outline-none placeholder:text-muted-soft/50"
            placeholder=""
          />
        </td>
      ))}
    </tr>
  );
});

export default memo(PreviewTable);
