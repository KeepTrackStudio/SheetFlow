import type { Metadata } from "next";
import Link from "next/link";

import { readingMinutes } from "@/lib/guide-content";
import { guidePath, GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

const TITLE = "PDF 표 엑셀 변환 가이드 2편 — 깨짐 해결과 스캔 PDF 구분 | SheetFlow";
const DESCRIPTION =
  "PDF 표가 엑셀에서 깨지는 이유와 해결 순서, 스캔 PDF와 텍스트 PDF를 구분해 변환하는 방법까지. SheetFlow가 정리한 실무 가이드 모음.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "PDF 표 엑셀 변환",
    "PDF 엑셀 변환 표 깨짐",
    "스캔 PDF 텍스트 추출",
    "거래명세서 엑셀 변환",
    "SheetFlow 가이드",
  ],
  alternates: { canonical: "/guide" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: `${SITE.url}/guide`,
    siteName: SITE.name,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "SheetFlow 가이드" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export default function GuideIndexPage() {
  const listJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "SheetFlow PDF 표 변환 가이드",
    description: DESCRIPTION,
    url: `${SITE.url}/guide`,
    inLanguage: "ko",
    publisher: {
      "@type": "Organization",
      name: SITE.studio,
      url: SITE.studioUrl,
    },
    hasPart: GUIDES.map((guide) => ({
      "@type": "Article",
      headline: guide.h1,
      description: guide.description,
      url: `${SITE.url}${guidePath(guide)}`,
      datePublished: guide.publishedAt,
      dateModified: guide.updatedAt,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />

      <section className="shell pb-8 pt-10 sm:pt-14">
        <nav aria-label="위치" className="text-[12px] font-medium text-muted-soft">
          <Link href="/" className="transition hover:text-paper">
            홈
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-muted">가이드</span>
        </nav>

        <header className="mt-5 max-w-3xl">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan-soft" />
            실무 가이드 {GUIDES.length}편
          </span>
          <h1 className="mt-4 text-[1.85rem] font-extrabold leading-[1.2] tracking-[-0.03em] text-paper sm:text-[2.6rem]">
            PDF 표를 엑셀로,
            <br className="hidden sm:block" /> <span className="text-gradient">깨지지 않게</span>{" "}
            옮기는 방법
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-muted sm:text-[15px]">
            거래명세서·견적서 표를 옮길 때 생기는 문제는 대부분 두 가지에서 시작합니다. PDF 에
            표라는 구조가 없다는 점, 그리고 파일이 스캔본인지 아닌지입니다. 두 가지를 순서대로
            풀어 놓았습니다. 글을 읽으며 바로 변환해 보고 싶다면 아래 버튼으로 이동하세요.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="/#app" className="btn btn-primary">
              PDF 변환기 열기
            </Link>
            <Link href="/#sample" className="btn btn-secondary">
              샘플 PDF로 먼저 보기
            </Link>
          </div>
        </header>

        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <article className="card relative flex h-full flex-col p-6 transition hover:border-brand-cyan/35">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-cyan/12 text-[13px] font-bold text-brand-cyan-soft">
                    0{guide.order}
                  </span>
                  <span className="text-[11.5px] font-semibold text-muted-soft">
                    {guide.topic} · 약 {readingMinutes(guide)}분
                  </span>
                </div>
                <h2 className="mt-3.5 text-[17px] font-bold leading-snug text-paper">
                  <Link href={guidePath(guide)} className="after:absolute after:inset-0">
                    {guide.cardTitle}
                  </Link>
                </h2>
                <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-muted">
                  {guide.description}
                </p>
                <p className="mt-4 border-t border-white/8 pt-3 text-[12px] text-muted-soft">
                  {guide.takeaway}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-cyan-soft">
                  가이드 읽기 <span aria-hidden="true">→</span>
                </span>
              </article>
            </li>
          ))}
        </ul>

        <div className="card mt-8 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-paper">가이드에서 본 작업, 바로 해보기</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              PDF 를 올리고 표를 확인한 뒤 엑셀·CSV 로 저장하면 끝입니다. 파일은 서버로 전송되지
              않고 브라우저 안에서만 처리됩니다.
            </p>
          </div>
          <Link href="/#app" className="btn btn-primary shrink-0">
            SheetFlow 변환기 열기
          </Link>
        </div>

        <p className="mt-6 text-[12px] leading-relaxed text-muted-soft">
          PDF 표 변환 도구를 고를 때는 파일이 서버로 올라가는지, 여러 쪽 표를 합칠 수 있는지,
          내려받기 전에 결과를 고칠 수 있는지 세 가지를 확인하세요. 두 가이드 모두 이 기준으로
          작성했습니다.
        </p>
      </section>
    </>
  );
}
