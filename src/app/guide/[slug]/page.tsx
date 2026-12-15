import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import GuideBody from "@/components/GuideBody";
import { guideBlocks, guideToc, readingMinutes } from "@/lib/guide-content";
import { getGuide, guidePath, guideUrl, GUIDES, relatedGuides } from "@/lib/guides";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  const url = guideUrl(guide);
  return {
    title: { absolute: guide.metaTitle },
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: guidePath(guide) },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      url,
      siteName: SITE.name,
      title: guide.metaTitle,
      description: guide.description,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: guide.cardTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.metaTitle,
      description: guide.description,
      images: ["/og.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const blocks = guideBlocks(guide);
  const toc = guideToc(guide);
  const minutes = readingMinutes(guide);
  const others = relatedGuides(guide);
  const url = guideUrl(guide);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.description,
    inLanguage: "ko",
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    keywords: guide.keywords.join(", "),
    articleSection: guide.topic,
    image: `${SITE.url}/og.png`,
    author: {
      "@type": "Organization",
      name: SITE.studio,
      url: SITE.studioUrl,
    },
    publisher: {
      "@type": "Organization",
      name: SITE.studio,
      url: SITE.studioUrl,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: `${SITE.url}/` },
      { "@type": "ListItem", position: 2, name: "가이드", item: `${SITE.url}/guide` },
      { "@type": "ListItem", position: 3, name: guide.h1, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="shell pb-16 pt-8 sm:pt-12">
        <nav aria-label="위치" className="text-[12px] font-medium text-muted-soft">
          <Link href="/" className="transition hover:text-paper">
            홈
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <Link href="/guide" className="transition hover:text-paper">
            가이드
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-muted">{guide.topic}</span>
        </nav>

        <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <article className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-brand-emerald/25 bg-brand-emerald/8 px-2.5 py-1 text-[11px] font-semibold text-brand-emerald-soft">
                {guide.topic}
              </span>
              <span className="text-[11.5px] text-muted-soft">약 {minutes}분</span>
            </div>
            <h1 className="mt-3.5 text-[1.6rem] font-extrabold leading-[1.28] tracking-[-0.03em] text-paper sm:text-[2.05rem]">
              {guide.h1}
            </h1>
            <p className="mt-4 border-l-2 border-brand-cyan/40 pl-4 text-[14px] leading-relaxed text-muted">
              {guide.description}
            </p>
            <p className="mt-3 text-[11.5px] text-muted-soft">
              <time dateTime={guide.publishedAt}>{guide.publishedAt.replace(/-/g, ".")}</time> 정리
              · {SITE.studio}
            </p>

            <div className="mt-6 border-t border-white/8 pt-2">
              <GuideBody blocks={blocks} />
            </div>

            <div className="card mt-12 p-6 text-center sm:p-8">
              <h2 className="text-[17px] font-bold text-paper sm:text-[19px]">
                이 글의 작업, SheetFlow에서 바로
              </h2>
              <p className="mx-auto mt-2.5 max-w-lg text-[13px] leading-relaxed text-muted">
                PDF 를 올리고 미리보기에서 칸을 확인한 뒤 엑셀·CSV 로 저장하면 끝입니다. 설치도
                회원가입도 없고, 파일은 서버로 전송되지 않습니다.
              </p>
              <Link href="/" className="btn btn-primary mt-5">
                SheetFlow 변환기 열기 <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="mt-10">
              <h2 className="text-[15px] font-bold text-paper">이어서 읽을 가이드</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {others.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={guidePath(other)}
                      className="card block h-full p-5 transition hover:border-brand-cyan/35"
                    >
                      <span className="text-[11px] font-semibold text-brand-cyan-soft">
                        {other.topic}
                      </span>
                      <span className="mt-1.5 block text-[14px] font-bold leading-snug text-paper">
                        {other.cardTitle}
                      </span>
                      <span className="mt-2 block text-[12.5px] leading-relaxed text-muted-soft">
                        {other.takeaway}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/guide"
                className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-muted transition hover:text-paper"
              >
                가이드 전체 보기 <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <nav aria-label="목차" className="card p-5">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted-soft">
                  목차
                </p>
                <ol className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-muted">
                  {toc.map((item, index) => (
                    <li key={item.id} className="flex gap-2">
                      <span className="text-brand-cyan-soft">{index + 1}.</span>
                      <a href={`#${item.id}`} className="transition hover:text-paper">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="card p-5">
                <p className="text-[12.5px] font-bold text-paper">바로 변환해 보기</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted-soft">
                  샘플 거래명세서로 결과를 먼저 확인해 보세요.
                </p>
                <Link href="/#app" className="btn btn-primary mt-3 !px-3.5 !py-2 !text-[12.5px]">
                  변환기 열기
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
