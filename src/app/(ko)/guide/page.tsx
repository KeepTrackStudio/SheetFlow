import type { Metadata } from "next";
import Link from "next/link";

import { readingMinutes } from "@/lib/guide-content";
import { guidePath, GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

const TITLE = `PDF 표 엑셀 변환 가이드 ${GUIDES.length}편 — 깨짐 해결·후처리·거래명세서 정리 | SheetFlow`;
const DESCRIPTION =
  "PDF 표가 엑셀에서 깨지는 이유와 해결 순서, 스캔 PDF 구분법, 한글·숫자·날짜 오류 해결, 거래명세서·견적서 정리까지. SheetFlow가 정리한 실무 가이드 모음과 변환기 빠른 참고.";

/** 상황별로 어떤 가이드를 읽으면 되는지 안내 */
const SITUATIONS: { slug: string; symptom: string }[] = [
  { slug: "pdf-table-to-excel-without-breaking", symptom: "PDF 표를 복사해 붙였더니 한 칸에 몰리고 금액이 합계에 안 잡힌다" },
  { slug: "scanned-pdf-vs-text-pdf-how-to-convert", symptom: "글자를 드래그할 수 없고 검색도 안 된다. 스캔본인지 모르겠다" },
  { slug: "pdf-to-excel-korean-number-date-fixes", symptom: "엑셀에서 한글이 깨지고, 숫자가 글자로 들어가 합계가 0이 된다" },
  { slug: "trade-statement-pdf-to-excel-vat", symptom: "한 달치 거래명세서를 한 파일로 모아 공급가액과 세액을 검산하고 싶다" },
  { slug: "quote-pdf-to-excel-comparison", symptom: "거래처 여러 곳의 견적서 단가를 나란히 비교하고 인상률을 보고 싶다" },
  { slug: "pdf-table-to-excel-methods-compared", symptom: "복사·온라인 변환기·브라우저 변환 중 무엇을 써야 할지 모르겠다" },
];

/** 변환기 사양과 한계를 한 표로 정리 */
const QUICK_REFERENCE: [string, string][] = [
  ["변환할 수 있는 파일", "글자를 드래그해 선택할 수 있는 텍스트 PDF 의 표 (거래명세서·견적서·재무제표 등)"],
  ["변환할 수 없는 파일", "스캔 이미지로만 된 PDF (OCR 미지원), 암호가 걸린 PDF (암호 해제 후 사용)"],
  ["파일 크기", "최대 40MB. 그보다 크면 페이지를 나눠 올리기"],
  ["출력 형식", "엑셀(.xlsx, 열 너비 자동·숫자 인식)과 CSV(UTF-8 BOM)"],
  ["여러 쪽 표", "페이지별로 보거나 전체 합치기. 페이지마다 반복되는 머리글과 페이지 번호 정리"],
  ["내려받기 전 편집", "미리보기에서 셀 클릭 수정, 행 삭제·추가, 첫 행 머리글 토글, 숫자를 숫자로 저장 토글"],
  ["처리 위치", "브라우저 안에서만 처리. 파일은 서버로 전송되지 않고 새로고침하면 사라짐"],
  ["비용·가입", "무료, 회원가입·설치 없음. 운영을 위해 화면 일부에 Google AdSense 광고 표시"],
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "PDF 표 변환은 정말 무료인가요?",
    a: "네. SheetFlow 의 PDF 표 변환과 엑셀·CSV 내려받기는 무료이고 회원가입도 필요 없습니다. 운영을 위해 화면 일부에 Google AdSense 광고가 표시되지만 변환 기능과는 무관하게 동작합니다.",
  },
  {
    q: "변환한 파일은 어디로 저장되나요?",
    a: "내려받은 파일은 이용자의 브라우저가 직접 만들어 기기에 저장합니다. PDF 가 서버로 업로드되지 않으므로 저희 쪽에 사본이 남지 않으며, 탭을 닫거나 새로고침하면 브라우저 메모리에서도 사라집니다.",
  },
  {
    q: "스캔한 PDF 는 왜 변환되지 않나요?",
    a: "스캔 PDF 는 글자가 아니라 사진입니다. SheetFlow 는 PDF 안의 글자 조각과 좌표를 읽어 표를 복원하므로, 글자가 이미지로만 들어 있으면 읽을 내용이 없습니다. 휴대폰 문서 스캔 앱 등으로 글자를 먼저 추출한 뒤 올려 주세요.",
  },
  {
    q: "변환 결과의 열이 어긋났을 때는 어떻게 하나요?",
    a: "결과 화면의 미리보기에서 어긋난 칸을 눌러 직접 고칠 수 있습니다. 필요 없는 행은 왼쪽 번호의 휴지통으로 지우고, 첫 행이 머리글이면 머리글 토글을 켭니다. 고친 다음 엑셀·CSV 로 내려받으면 됩니다.",
  },
  {
    q: "엑셀과 CSV 중 어떤 형식으로 받아야 하나요?",
    a: "계산과 서식이 목적이면 .xlsx 가 안전합니다. 다른 프로그램이나 쇼핑몰·회계 시스템에 올릴 목적이라면 CSV 가 편합니다. SheetFlow 의 CSV 는 UTF-8 BOM 을 붙여 엑셀에서 한글이 깨지지 않게 만들어집니다.",
  },
];

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "PDF 표 엑셀 변환",
    "PDF 엑셀 변환 표 깨짐",
    "스캔 PDF 텍스트 추출",
    "거래명세서 엑셀 변환",
    "PDF 엑셀 한글 깨짐",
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

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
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
            표라는 구조가 없다는 점, 그리고 파일이 스캔본인지 아닌지입니다. 여기에 옮긴 뒤
            엑셀에서 한글이 깨지거나 숫자가 글자로 들어가는 문제, 여러 장을 모아 검산하는
            순서까지 더해 순서대로 정리했습니다. 글을 읽으며 바로 변환해 보고 싶다면 아래
            버튼으로 이동하세요.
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
      </section>

      {/* 상황별 안내 */}
      <section className="shell py-10">
        <h2 className="text-[1.35rem] font-bold tracking-[-0.02em] text-paper sm:text-[1.6rem]">
          지금 겪는 상황에서 바로 찾기
        </h2>
        <p className="mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-muted">
          증상이 비슷한 가이드를 바로 열어 보세요. 각 가이드는 원인 설명, 해결 순서, 점검
          체크리스트 순으로 되어 있습니다.
        </p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[36rem] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="bg-white/[0.05]">
                <th scope="col" className="border-b border-white/10 px-4 py-3 font-bold text-paper">
                  이런 상황이라면
                </th>
                <th scope="col" className="border-b border-white/10 px-4 py-3 font-bold text-paper">
                  읽을 가이드
                </th>
              </tr>
            </thead>
            <tbody>
              {SITUATIONS.map((item) => {
                const guide = GUIDES.find((g) => g.slug === item.slug);
                if (!guide) return null;
                return (
                  <tr key={item.slug} className="border-b border-white/8 last:border-0">
                    <td className="px-4 py-3 align-top leading-relaxed text-muted">
                      {item.symptom}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <Link
                        href={guidePath(guide)}
                        className="font-semibold text-brand-cyan-soft underline decoration-brand-cyan/40 underline-offset-[3px] transition hover:text-paper"
                      >
                        {guide.cardTitle}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 변환기 빠른 참고 */}
      <section className="shell py-10">
        <h2 className="text-[1.35rem] font-bold tracking-[-0.02em] text-paper sm:text-[1.6rem]">
          SheetFlow 변환기 빠른 참고
        </h2>
        <p className="mt-2.5 max-w-2xl text-[13.5px] leading-relaxed text-muted">
          가이드를 읽기 전에 이 사이트의 변환기가 무엇을 하고 무엇을 하지 못하는지 먼저
          확인하세요. 과장 없이 한계까지 적었습니다.
        </p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[36rem] border-collapse text-left text-[13.5px]">
            <tbody>
              {QUICK_REFERENCE.map(([label, value]) => (
                <tr key={label} className="border-b border-white/8 last:border-0 odd:bg-white/[0.015]">
                  <th
                    scope="row"
                    className="w-[11rem] px-4 py-3 align-top font-semibold text-paper"
                  >
                    {label}
                  </th>
                  <td className="px-4 py-3 align-top leading-relaxed text-muted">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="shell py-10">
        <h2 className="text-[1.35rem] font-bold tracking-[-0.02em] text-paper sm:text-[1.6rem]">
          가이드에서 자주 나오는 질문
        </h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border border-white/10 bg-ink-850/60 px-4 py-3.5 open:border-brand-cyan/30"
            >
              <summary className="cursor-pointer list-none text-[14px] font-semibold text-paper">
                {item.q}
              </summary>
              <p className="mt-2.5 text-[13.5px] leading-[1.8] text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="shell pb-16 pt-6">
        <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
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
          내려받기 전에 결과를 고칠 수 있는지 세 가지를 확인하세요. {GUIDES.length}편의 가이드 모두
          이 기준으로 작성했습니다.
        </p>
      </section>
    </>
  );
}
