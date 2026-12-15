/**
 * 가이드 원고(.md)를 화면에 그릴 수 있는 블록 목록으로 바꾸는 작은 파서.
 * 원고에서 쓰는 문법만 다룬다: 제목(##, ###), 문단, 목록, 체크리스트, 인용, 표.
 */

export type Block =
  | { kind: "heading"; level: 2 | 3; text: string; id: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "checklist"; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "table"; head: string[]; rows: string[][] };

const TABLE_SEPARATOR = /^\|[\s:|-]+\|$/;

/** 제목 문자열에서 목차 링크에 쓸 id 를 만든다. 한글은 그대로 살린다. */
export function slugifyHeading(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function splitRow(row: string): string[] {
  return row
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function startsNewBlock(line: string): boolean {
  return (
    /^#{1,4}\s/.test(line) ||
    line.startsWith("|") ||
    line.startsWith(">") ||
    /^[-*]\s/.test(line) ||
    /^\d+\.\s/.test(line)
  );
}

export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // 제목
    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].trim();
      // 문서 맨 앞의 # 제목은 페이지 헤더에서 따로 그리므로 건너뛴다.
      if (level >= 2) {
        blocks.push({
          kind: "heading",
          level: level === 2 ? 2 : 3,
          text,
          id: slugifyHeading(text),
        });
      }
      i += 1;
      continue;
    }

    // 표
    if (trimmed.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = lines[i].trim();
        i += 1;
        if (TABLE_SEPARATOR.test(row)) continue;
        rows.push(splitRow(row));
      }
      if (rows.length > 0) {
        blocks.push({ kind: "table", head: rows[0], rows: rows.slice(1) });
      }
      continue;
    }

    // 인용 (공식·기본형 강조)
    if (trimmed.startsWith(">")) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        parts.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ kind: "quote", text: parts.join(" ").trim() });
      continue;
    }

    // 체크리스트
    if (/^[-*]\s\[[ xX]\]/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s\[[ xX]\]/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s\[[ xX]\]\s*/, ""));
        i += 1;
      }
      blocks.push({ kind: "checklist", items });
      continue;
    }

    // 목록
    if (/^[-*]\s/.test(trimmed) || /^\d+\.\s/.test(trimmed)) {
      const ordered = /^\d+\.\s/.test(trimmed);
      const marker = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      const items: string[] = [];
      while (i < lines.length && marker.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(marker, ""));
        i += 1;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }

    // 문단
    const paragraph: string[] = [];
    while (i < lines.length) {
      const current = lines[i].trim();
      if (!current) break;
      if (paragraph.length > 0 && startsNewBlock(current)) break;
      paragraph.push(current);
      i += 1;
    }
    blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

/** 본문에서 ## 제목만 뽑아 목차를 만든다. */
export function tableOfContents(blocks: Block[]): { id: string; text: string }[] {
  return blocks
    .filter((block): block is Extract<Block, { kind: "heading" }> => block.kind === "heading")
    .filter((block) => block.level === 2)
    .map((block) => ({ id: block.id, text: block.text }));
}
