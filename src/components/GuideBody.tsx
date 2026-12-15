import Link from "next/link";
import type { ReactNode } from "react";

import { SITE } from "@/lib/site";
import type { Block } from "@/lib/markdown";

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

const LINK_CLASS =
  "font-semibold text-brand-cyan-soft underline decoration-brand-cyan/40 underline-offset-[3px] transition hover:text-paper hover:decoration-brand-cyan-soft";

/** **굵게**, `코드`, [링크](주소) 를 살려서 그린다. 같은 사이트 주소는 내부 링크로 바꾼다. */
function renderInline(text: string, prefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let index = 0;

  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > cursor) nodes.push(text.slice(cursor, start));
    const token = match[0];
    const key = `${prefix}-${index}`;
    index += 1;

    if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-paper">
          {renderInline(token.slice(2, -2), key)}
        </strong>
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-brand-emerald-soft"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      if (!link) {
        nodes.push(token);
      } else {
        const label = renderInline(link[1], key);
        let href = link[2];
        if (href.startsWith(SITE.url)) href = href.slice(SITE.url.length) || "/";
        if (href.startsWith("/") || href.startsWith("#")) {
          nodes.push(
            <Link key={key} href={href} className={LINK_CLASS}>
              {label}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASS}
            >
              {label} <span aria-hidden="true">↗</span>
              <span className="sr-only">(새 창)</span>
            </a>
          );
        }
      }
    }

    cursor = start + token.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

export default function GuideBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[14.5px] leading-[1.9] text-muted">
      {blocks.map((block, index) => {
        const key = `b-${index}`;

        switch (block.kind) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  id={block.id}
                  className="mt-12 scroll-mt-28 border-t border-white/8 pt-8 text-[1.25rem] font-bold leading-snug tracking-[-0.02em] text-paper sm:text-[1.35rem]"
                >
                  {renderInline(block.text, key)}
                </h2>
              );
            }
            return (
              <h3
                key={key}
                id={block.id}
                className="mt-7 scroll-mt-28 text-[16px] font-bold leading-snug text-paper"
              >
                {renderInline(block.text, key)}
              </h3>
            );

          case "paragraph":
            return (
              <p key={key} className="mt-4">
                {renderInline(block.text, key)}
              </p>
            );

          case "list":
            if (block.ordered) {
              return (
                <ol
                  key={key}
                  className="mt-4 list-decimal space-y-2 pl-5 marker:font-bold marker:text-brand-emerald-soft"
                >
                  {block.items.map((item, itemIndex) => (
                    <li key={`${key}-${itemIndex}`} className="pl-1">
                      {renderInline(item, `${key}-${itemIndex}`)}
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={key} className="mt-4 space-y-2">
                {block.items.map((item, itemIndex) => (
                  <li key={`${key}-${itemIndex}`} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-[0.3em] text-brand-cyan">
                      ·
                    </span>
                    <span>{renderInline(item, `${key}-${itemIndex}`)}</span>
                  </li>
                ))}
              </ul>
            );

          case "checklist":
            return (
              <ul key={key} className="mt-4 grid gap-2 sm:grid-cols-2">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={`${key}-${itemIndex}`}
                    className="flex gap-2.5 rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[0.4em] h-3.5 w-3.5 shrink-0 rounded-[4px] border border-brand-cyan/50 bg-brand-cyan/10"
                    />
                    <span className="text-[13px] leading-relaxed text-muted">
                      {renderInline(item, `${key}-${itemIndex}`)}
                    </span>
                  </li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <blockquote
                key={key}
                className="mt-5 rounded-xl border border-brand-cyan/25 bg-brand-cyan/10 px-4 py-3.5 text-[15px] font-semibold leading-relaxed text-brand-cyan-soft"
              >
                {renderInline(block.text, key)}
              </blockquote>
            );

          case "table":
            return (
              <div key={key} className="mt-5 overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[34rem] border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="bg-white/[0.05]">
                      {block.head.map((cell, cellIndex) => (
                        <th
                          key={`${key}-h-${cellIndex}`}
                          scope="col"
                          className="whitespace-nowrap border-b border-white/10 px-3 py-2.5 font-bold text-paper"
                        >
                          {renderInline(cell, `${key}-h-${cellIndex}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr
                        key={`${key}-r-${rowIndex}`}
                        className="border-b border-white/8 last:border-0 odd:bg-white/[0.015]"
                      >
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${key}-r-${rowIndex}-${cellIndex}`}
                            className={`px-3 py-2.5 align-top leading-relaxed ${
                              cellIndex === 0 ? "font-semibold text-paper" : "text-muted"
                            }`}
                          >
                            {renderInline(cell, `${key}-r-${rowIndex}-${cellIndex}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
