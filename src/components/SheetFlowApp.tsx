"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import PreviewTable from "@/components/PreviewTable";
import { APP_COPY } from "@/lib/copy";
import type { Locale } from "@/lib/locale";
import type { ExtractResult, PageResult } from "@/lib/pdf-table";
import { sampleTable } from "@/lib/sample";

type Status = "idle" | "parsing" | "ready" | "error";
type View = "all" | number;

const MAX_BYTES = 40 * 1024 * 1024; // 40MB. 그 이상은 브라우저 메모리가 버티기 어렵다.

interface Notice {
  tone: "info" | "warn" | "error";
  text: string;
}

export default function SheetFlowApp({ locale = "ko" }: { locale?: Locale }) {
  const t = APP_COPY[locale];
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<number>(0);
  const [pageTables, setPageTables] = useState<string[][][]>([]);
  const [mergedTable, setMergedTable] = useState<string[][]>([]);
  const [view, setView] = useState<View>("all");
  const [header, setHeader] = useState(true);
  const [parseNumbers, setParseNumbers] = useState(true);
  const [sheetName, setSheetName] = useState("");
  const [stats, setStats] = useState<{ pages: number; elapsed: number; items: number } | null>(null);
  // 표 위에서 걷어낸 줄(문서 제목·회사 정보). 탭별로 보관해 되돌릴 수 있게 한다.
  const [leadRows, setLeadRows] = useState<Record<string, string[][]>>({});
  const [busy, setBusy] = useState<"xlsx" | "csv" | "copy" | null>(null);
  const [copied, setCopied] = useState(false);
  // 지금 보고 있는 예시(거래명세서 / 견적서)
  const [sampleKind, setSampleKind] = useState<"trade" | "quote">("trade");

  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);

  const viewKey = view === "all" ? "all" : String(view);
  const leadCount = leadRows[viewKey]?.length ?? 0;
  const multiPage = pageTables.length > 1;
  const currentRows = useMemo(() => {
    if (view === "all") return mergedTable;
    return pageTables[view] ?? [];
  }, [view, mergedTable, pageTables]);

  /** 현재 보고 있는 표를 통째로 갈아 끼운다 (탭별 편집 내용을 따로 보관) */
  const setCurrentRows = useCallback(
    (updater: (rows: string[][]) => string[][]) => {
      if (view === "all") {
        setMergedTable((rows) => updater(rows));
      } else {
        setPageTables((tables) =>
          tables.map((table, index) => (index === view ? updater(table) : table)),
        );
      }
    },
    [view],
  );

  const handleCell = useCallback(
    (rowIndex: number, columnIndex: number, value: string) => {
      setCurrentRows((rows) => {
        const next = rows.map((row) => [...row]);
        if (!next[rowIndex]) return rows;
        while (next[rowIndex].length <= columnIndex) next[rowIndex].push("");
        next[rowIndex][columnIndex] = value;
        return next;
      });
    },
    [setCurrentRows],
  );

  const handleDeleteRow = useCallback(
    (rowIndex: number) => {
      setCurrentRows((rows) => rows.filter((_, index) => index !== rowIndex));
    },
    [setCurrentRows],
  );

  const handleAddRow = useCallback(() => {
    setCurrentRows((rows) => {
      const columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0) || 1;
      return [...rows, new Array<string>(columnCount).fill("")];
    });
  }, [setCurrentRows]);

  const restoreLead = useCallback(() => {
    const lead = leadRows[viewKey];
    if (!lead) return;
    setCurrentRows((rows) => [...lead.map((row) => [...row]), ...rows]);
    setLeadRows((prev) => {
      const next = { ...prev };
      delete next[viewKey];
      return next;
    });
  }, [leadRows, setCurrentRows, viewKey]);

  const reset = useCallback(() => {
    setStatus("idle");
    setNotice(null);
    setProgress(null);
    setFileName("");
    setFileSize(0);
    setPageTables([]);
    setMergedTable([]);
    setView("all");
    setHeader(true);
    setParseNumbers(true);
    setSheetName("");
    setStats(null);
    setCopied(false);
    setLeadRows({});
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  const loadSample = useCallback(
    (kind: "trade" | "quote" = "trade") => {
      const source = sampleTable(locale, kind);
      const label = kind === "quote" ? t.sampleQuoteLabel : t.sampleTradeLabel;
      setSampleKind(kind);
      setFileName(label);
      setFileSize(0);
      setPageTables([source.map((row) => [...row])]);
      setMergedTable(source.map((row) => [...row]));
      setSheetName(label);
      setHeader(true);
      setView("all");
      setStats({ pages: 1, elapsed: 0, items: 0 });
      setLeadRows({});
      setStatus("ready");
      setNotice({
        tone: "info",
        text: t.noteSampleMode,
      });
      requestAnimationFrame(() => {
        document.getElementById("tool-result")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    },
    [locale, t],
  );

  const handleFile = useCallback(
    async (file: File) => {
      if (file.size > MAX_BYTES) {
        setStatus("error");
        setNotice({
          tone: "error",
          text: t.errorTooLarge,
        });
        return;
      }
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        setStatus("error");
        setNotice({ tone: "error", text: t.errorNotPdf });
        return;
      }

      setStatus("parsing");
      setNotice(null);
      setLeadRows({});
      setProgress({ done: 0, total: 1 });
      setFileName(file.name);
      setFileSize(file.size);
      setCopied(false);

      try {
        const buffer = await file.arrayBuffer();
        const { extractPdfTables } = await import("@/lib/pdf-table");
        const result: ExtractResult = await extractPdfTables(buffer, {
          onProgress: (done, total) => setProgress({ done, total }),
        });

        const usablePages = result.pages.filter(
          (page: PageResult) => page.rows.length > 0,
        );

        // 표 위에 붙은 문서 제목·회사 정보를 걷어내고 표의 머리글 줄부터 보여 준다.
        const { detectHeaderRow } = await import("@/lib/pdf-table");
        const trim = (rows: string[][], key: string) => {
          const headerIndex = detectHeaderRow(rows);
          if (headerIndex <= 0) return rows;
          const lead = rows.slice(0, headerIndex).map((row) => [...row]);
          setLeadRows((prev) => ({ ...prev, [key]: lead }));
          return rows.slice(headerIndex).map((row) => [...row]);
        };
        const mergedTrimmed = trim(result.merged, "all");
        const pagesTrimmed = usablePages.map((page, index) => trim(page.rows, String(index)));

        setPageTables(pagesTrimmed);
        setMergedTable(mergedTrimmed);
        setStats({
          pages: result.pageCount,
          elapsed: result.elapsedMs,
          items: result.itemCount,
        });
        setSheetName(file.name.replace(/\.pdf$/i, ""));
        setView("all");
        setHeader(true);
        setStatus("ready");

        if (result.looksScanned) {
          setNotice({
            tone: "warn",
            text: t.warnScanned,
          });
        } else if (result.merged.length === 0) {
          setNotice({
            tone: "warn",
            text: t.warnNoTable,
          });
        } else {
          setNotice({
            tone: "info",
            text: t.noteSuccess(result.pageCount, result.itemCount, result.elapsedMs),
          });
        }
      } catch (error) {
        const message = (error as Error)?.message ?? "";
        const isPassword = /password/i.test(message);
        setStatus("error");
        setNotice({
          tone: "error",
          text: isPassword ? t.errorPassword : t.errorRead(message),
        });
      } finally {
        setProgress(null);
      }
    },
    [t],
  );

  /** 사이트에 들어 있는 샘플 PDF 를 받아 실제 변환 과정을 그대로 보여 준다. */
  const loadSamplePdf = useCallback(async () => {
    setStatus("parsing");
    setNotice(null);
    setProgress({ done: 0, total: 1 });
    try {
      const response = await fetch(t.samplePdfUrl);
      if (!response.ok) throw new Error(t.samplePdfFailed);
      const blob = await response.blob();
      const file = new File([blob], t.samplePdfName, { type: "application/pdf" });
      await handleFile(file);
    } catch (error) {
      setStatus("error");
      setNotice({
        tone: "error",
        text: t.errorSamplePdf((error as Error).message),
      });
      setProgress(null);
    }
    // handleFile 이 상태를 마무리하므로 여기서는 진행 표시만 정리한다.
  }, [handleFile, t]);


  const onPick = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) void handleFile(file);
    },
    [handleFile],
  );

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      const file = event.dataTransfer.files?.[0];
      if (file) void handleFile(file);
    },
    [handleFile],
  );

  const exportRows = useMemo(() => {
    return currentRows.map((row) => row.map((cell) => cell ?? ""));
  }, [currentRows]);

  const runExport = useCallback(
    async (kind: "xlsx" | "csv") => {
      if (exportRows.length === 0) return;
      setBusy(kind);
      try {
        const { downloadXlsx, downloadCsv } = await import("@/lib/export-sheet");
        const baseName = sheetName.trim() || fileName.replace(/\.pdf$/i, "") || "sheetflow";
        const payload = {
          rows: exportRows,
          fileName: baseName,
          sheetName: baseName,
          header,
          parseNumbers,
        };
        if (kind === "xlsx") downloadXlsx(payload);
        else downloadCsv(payload);
      } catch (error) {
        setNotice({
          tone: "error",
          text: t.errorExport((error as Error).message),
        });
      } finally {
        setBusy(null);
      }
    },
    [exportRows, fileName, header, parseNumbers, sheetName, t],
  );

  const copyTsv = useCallback(async () => {
    if (exportRows.length === 0) return;
    setBusy("copy");
    try {
      const text = exportRows.map((row) => row.join("\t")).join("\n");
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice({ tone: "warn", text: t.warnClipboard });
    } finally {
      setBusy(null);
    }
  }, [exportRows, t]);

  const rowCount = header ? Math.max(0, currentRows.length - 1) : currentRows.length;
  const columnCount = currentRows.reduce((max, row) => Math.max(max, row.length), 0);

  return (
    <section id="app" className="shell scroll-mt-24">
      <div className="card relative overflow-hidden p-4 sm:p-6">
        <div
          className="pointer-events-none absolute -right-28 -top-32 h-72 w-72 rounded-full glow-cyan"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full glow-emerald"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-paper">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-brand-cyan to-brand-emerald text-ink-900">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
                  <path d="M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15" />
                </svg>
              </span>
              {t.converterTitle}
            </h2>
            <div className="flex items-center gap-1.5">
              <span className="pill">
                <Dot /> {t.pillInBrowser}
              </span>
              <span className="pill">{t.pillNoSignup}</span>
            </div>
          </div>

          {status !== "ready" ? (
            <div
              onDragEnter={(event) => {
                event.preventDefault();
                dragDepth.current += 1;
                setDragging(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={() => {
                dragDepth.current -= 1;
                if (dragDepth.current <= 0) setDragging(false);
              }}
              onDrop={onDrop}
              className={`mt-4 rounded-2xl border-2 border-dashed p-6 text-center transition sm:p-10 ${
                dragging
                  ? "border-brand-cyan bg-brand-cyan/10"
                  : "border-white/14 bg-ink-950/40 hover:border-brand-cyan/40"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={onPick}
                className="sr-only"
                id="pdf-input"
              />

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-cyan/20 to-brand-emerald/20 ring-1 ring-white/10">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="url(#up)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="up" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <path d="M14 3v5h5" />
                  <path d="M19 8.5V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5.5Z" />
                  <path d="M9 14.5h6M9 17.5h4" />
                </svg>
              </div>

              <p className="mt-4 text-[15px] font-semibold text-paper">
                {status === "parsing" ? t.parsingTitle : t.dropTitle}
              </p>
              <p className="mt-1.5 text-[13px] text-muted">
                {t.dropHint}
              </p>

              {status === "parsing" ? (
                <div className="mx-auto mt-5 w-full max-w-sm">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-brand-cyan to-brand-emerald transition-all"
                      style={{
                        width: `${
                          progress ? Math.max(8, (progress.done / Math.max(1, progress.total)) * 100) : 8
                        }%`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[12px] text-muted-soft">
                    {progress ? t.progress(progress.done, progress.total) : t.progressPreparing}
                  </p>
                </div>
              ) : (
                <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="btn btn-primary w-full sm:w-auto"
                  >
                    {t.chooseFile}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSample("trade")}
                    className="btn btn-secondary w-full sm:w-auto"
                  >
                    {t.trySample}
                  </button>
                </div>
              )}

              {status === "idle" ? (
                <button
                  type="button"
                  onClick={() => void loadSamplePdf()}
                  className="mt-3 text-[12px] font-medium text-brand-cyan-soft underline decoration-brand-cyan/30 underline-offset-2 transition hover:text-brand-cyan"
                >
                  {t.tryRealSample}
                </button>
              ) : null}

              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11.5px] text-muted-soft">
                <span>{t.limitNote}</span>
                <span aria-hidden="true">·</span>
                <span>{t.dropPrivacyNote}</span>
              </p>
            </div>
          ) : null}

          {notice ? (
            <p
              className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                notice.tone === "error"
                  ? "border-red-500/30 bg-red-500/10 text-red-200"
                  : notice.tone === "warn"
                    ? "border-amber-400/30 bg-amber-400/10 text-amber-100"
                    : "border-white/10 bg-white/4 text-muted"
              }`}
              role={notice.tone === "error" ? "alert" : "status"}
            >
              <NoticeIcon tone={notice.tone} />
              <span className="min-w-0">{notice.text}</span>
            </p>
          ) : null}

          {status === "ready" ? (
            <div id="tool-result" className="mt-4 scroll-mt-24">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-ink-950/40 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-cyan/15 text-brand-cyan-soft">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M14 3v5h5" />
                      <path d="M19 8.5V19a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5.5Z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-paper" title={fileName}>
                      {fileName || t.tableFallbackName}
                    </p>
                    <p className="text-[11px] text-muted-soft">
                      {t.sizeLabel(rowCount, columnCount)}
                      {stats && stats.pages > 1 ? t.pageSuffix(stats.pages) : ""}
                      {fileSize > 0 ? ` · ${formatSize(fileSize)}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-ghost !text-[12.5px]">
                    {t.otherFile}
                  </button>
                  <button type="button" onClick={reset} className="btn btn-ghost !text-[12.5px]">
                    {t.reset}
                  </button>
                </div>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={onPick}
                className="sr-only"
                id="pdf-input-again"
              />

              {multiPage ? (
                <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label={t.tabLabel}>
                  <TabButton active={view === "all"} onClick={() => setView("all")}>
                    {t.allPages}
                  </TabButton>
                  {pageTables.map((table, index) => (
                    <TabButton key={index} active={view === index} onClick={() => setView(index)}>
                      {t.pageTab(index + 1)}
                      <span className="ml-1 text-[10.5px] text-muted-soft">{Math.max(0, table.length - 1)}</span>
                    </TabButton>
                  ))}
                </div>
              ) : null}

              {leadCount > 0 ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/8 bg-white/3 px-3 py-2 text-[12px] text-muted-soft">
                  <span>{t.leadRemoved(leadCount)}</span>
                  <button
                    type="button"
                    onClick={restoreLead}
                    className="rounded-md px-2 py-1 font-medium text-brand-cyan-soft transition hover:bg-brand-cyan/10"
                  >
                    {t.leadRestore}
                  </button>
                </div>
              ) : null}

              <div className="mt-3">
                <PreviewTable
                  rows={currentRows}
                  header={header}
                  locale={locale}
                  onChangeCell={handleCell}
                  onDeleteRow={handleDeleteRow}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-ink-950/30 px-3 py-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
                  <input
                    type="checkbox"
                    checked={header}
                    onChange={(event) => setHeader(event.target.checked)}
                    className="h-4 w-4 rounded border-white/25 bg-ink-800 accent-brand-cyan"
                  />
                  {t.headerToggle}
                </label>
                <span className="hidden h-4 w-px bg-white/10 sm:block" aria-hidden="true" />
                <label className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
                  <input
                    type="checkbox"
                    checked={parseNumbers}
                    onChange={(event) => setParseNumbers(event.target.checked)}
                    className="h-4 w-4 rounded border-white/25 bg-ink-800 accent-brand-cyan"
                  />
                  {t.numbersToggle}
                </label>
                <span className="hidden h-4 w-px bg-white/10 sm:block" aria-hidden="true" />
                <label className="flex items-center gap-2 text-[12.5px] text-muted">
                  {t.sheetName}
                  <input
                    value={sheetName}
                    onChange={(event) => setSheetName(event.target.value)}
                    maxLength={31}
                    placeholder="SheetFlow"
                    className="w-40 rounded-md border border-white/12 bg-ink-900 px-2 py-1 text-[12.5px] text-paper outline-none transition focus:border-brand-cyan/60"
                  />
                </label>
                <button type="button" onClick={handleAddRow} className="btn btn-ghost ml-auto !text-[12.5px]">
                  {t.addRow}
                </button>
                <button
                  type="button"
                  onClick={copyTsv}
                  disabled={busy === "copy" || currentRows.length === 0}
                  className="btn btn-ghost !text-[12.5px]"
                >
                  {copied ? t.copied : t.copyTable}
                </button>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void runExport("xlsx")}
                  disabled={busy !== null || currentRows.length === 0}
                  className="btn btn-primary flex-1"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
                    <path d="M5 19h14" />
                  </svg>
                  {busy === "xlsx" ? t.building : t.downloadXlsx}
                </button>
                <button
                  type="button"
                  onClick={() => void runExport("csv")}
                  disabled={busy !== null || currentRows.length === 0}
                  className="btn btn-secondary flex-1"
                >
                  {busy === "csv" ? t.building : t.downloadCsv}
                </button>
                <button
                  type="button"
                  onClick={() => loadSample(sampleKind === "trade" ? "quote" : "trade")}
                  className="btn btn-ghost sm:w-auto"
                >
                  {sampleKind === "trade" ? t.showQuote : t.showInvoice}
                </button>
              </div>

              <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-muted-soft">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="4" y="10.5" width="16" height="10.5" rx="2.5" />
                  <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                </svg>
                {t.privacyNote}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function NoticeIcon({ tone }: { tone: Notice["tone"] }) {
  const stroke =
    tone === "error" ? "text-red-300" : tone === "warn" ? "text-amber-200" : "text-brand-cyan-soft";
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`mt-0.5 shrink-0 ${stroke}`}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      {tone === "info" ? (
        <>
          <path d="M12 11v5.5" />
          <path d="M12 7.6h.01" />
        </>
      ) : (
        <>
          <path d="M12 7.5v5" />
          <path d="M12 16h.01" />
        </>
      )}
    </svg>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition ${
        active
          ? "border-brand-cyan/50 bg-brand-cyan/12 text-brand-cyan-soft"
          : "border-white/10 bg-white/3 text-muted hover:border-white/20 hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}

function Dot() {
  return <span className="h-1.5 w-1.5 rounded-full bg-brand-emerald" aria-hidden="true" />;
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}
