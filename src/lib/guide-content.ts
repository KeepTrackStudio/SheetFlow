import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Guide } from "./guides";
import { parseMarkdown, tableOfContents } from "./markdown";
import type { Block } from "./markdown";

/**
 * 가이드 원고는 src/content/guides 아래 .md 파일로 두고, 빌드할 때 읽어 화면으로 바꾼다.
 * (페이지는 모두 정적으로 생성되므로 배포 후에는 파일을 읽지 않는다.)
 */
const CONTENT_DIR = join(process.cwd(), "src", "content", "guides");
const sourceCache = new Map<string, string>();
const blockCache = new Map<string, Block[]>();

/** YAML 머리말을 걷어낸 본문 */
function guideSource(file: string): string {
  const cached = sourceCache.get(file);
  if (cached) return cached;
  const raw = readFileSync(join(CONTENT_DIR, file), "utf8").replace(/\r\n/g, "\n");
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  sourceCache.set(file, body);
  return body;
}

export function guideBlocks(guide: Guide): Block[] {
  const cached = blockCache.get(guide.slug);
  if (cached) return cached;
  const blocks = parseMarkdown(guideSource(guide.file));
  blockCache.set(guide.slug, blocks);
  return blocks;
}

/** 본문의 ## 제목으로 만든 목차 */
export function guideToc(guide: Guide): { id: string; text: string }[] {
  return tableOfContents(guideBlocks(guide));
}

/** 본문 글자 수에서 읽는 시간을 어림한다. (한국어 기준 분당 450자) */
export function readingMinutes(guide: Guide): number {
  const length = guideBlocks(guide)
    .map((block) => {
      switch (block.kind) {
        case "table":
          return [...block.head, ...block.rows.flat()].join(" ").length;
        case "list":
        case "checklist":
          return block.items.join(" ").length;
        default:
          return block.text.length;
      }
    })
    .reduce((sum, current) => sum + current, 0);
  return Math.max(3, Math.ceil(length / 450));
}
