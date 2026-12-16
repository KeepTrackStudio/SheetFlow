import Image from "next/image";
import Link from "next/link";

import type { Locale } from "@/lib/locale";
import { SITE } from "@/lib/site";

const COFFEE_URL = "https://buymeacoffee.com/keeptrackstudio";

const TEXT = {
  ko: {
    tagline:
      "PDF 속 표를 엑셀과 CSV로 바꾸는 가장 빠른 방법. 업로드 없이 브라우저 안에서만 변환하고, 거래명세서·견적서·재무자료 정리를 가볍게 만듭니다.",
    badge: "파일은 서버로 전송되지 않습니다",
    serviceTitle: "서비스",
    service: [
      { href: "/#app", label: "PDF 표 → 엑셀 변환기" },
      { href: "/#how", label: "사용법 3단계" },
      { href: "/#guide", label: "활용 가이드" },
      { href: "/guide", label: "PDF 표 변환 가이드" },
      { href: "/#faq", label: "자주 묻는 질문" },
    ],
    sampleHref: "/samples/trade-statement.pdf",
    sampleLabel: "샘플 PDF 내려받기",
    legalTitle: "약관·운영",
    privacyLabel: "개인정보처리방침",
    notionLabel: "노션 공식 문서로 보기",
    termsLabel: "이용약관",
    legalNote: "",
    operator: `제작·운영 ${SITE.studio}`,
    coffee: "☕ 커피 한 잔 후원하기",
    coffeeNote: "무료로 잘 쓰고 계시다면, 개발 유지에 작은 응원이 됩니다.",
    coffeeSr: "(새 창)",
    otherLanguage: "English version",
    otherLanguageHref: "/en",
    otherToolsTitle: "KeepTrackStudio의 다른 도구",
    otherToolsSr: "(새 창)",
    otherTools: [
      {
        href: "https://painpick.vercel.app/",
        name: "PainPick KR",
        description: "1인 개발자용 불편함 데이터·아이디어 큐레이션",
      },
      {
        href: "https://seller-pass.vercel.app/",
        name: "SellerPass",
        description: "구매대행·위탁판매 셀러용 엑셀 변환",
      },
      {
        href: "https://taxmate-jet.vercel.app/",
        name: "TaxMate",
        description: "홈택스 자료 공제 분류·부가세 계산",
      },
      {
        href: "https://keeptrackstudio.github.io/",
        name: "KeepTrackStudio 공식 사이트",
        description: "전체 제품과 스튜디오 소개",
      },
    ],
  },
  en: {
    tagline:
      "The fastest way to turn the tables inside a PDF into Excel and CSV. Nothing is uploaded, every step runs in your browser, and invoices, quotes and reports stop costing you an evening.",
    badge: "Your file is never sent to a server",
    serviceTitle: "Product",
    service: [
      { href: "/en#app", label: "PDF table to Excel converter" },
      { href: "/en#how", label: "How it works" },
      { href: "/en#guide", label: "Conversion guide" },
      { href: "/en#faq", label: "FAQ" },
    ],
    sampleHref: "/samples/invoice-en.pdf",
    sampleLabel: "Download a sample invoice (PDF)",
    legalTitle: "Legal and contact",
    privacyLabel: "Privacy Policy",
    notionLabel: "Official policy document",
    termsLabel: "Terms of Use",
    legalNote: "Legal documents are published in the Korean version of this site.",
    operator: `Built and run by ${SITE.studio}`,
    coffee: "☕ Buy Me a Coffee",
    coffeeNote: "If SheetFlow saves you time, a coffee helps keep it free.",
    coffeeSr: "(opens in a new tab)",
    otherLanguage: "Korean version",
    otherLanguageHref: "/",
    otherToolsTitle: "More tools by KeepTrackStudio",
    otherToolsSr: "(opens in a new tab)",
    otherTools: [
      {
        href: "https://painpick.vercel.app/",
        name: "PainPick KR",
        description: "Pain-point data and product ideas for indie makers",
      },
      {
        href: "https://seller-pass.vercel.app/",
        name: "SellerPass",
        description: "Spreadsheet conversion for marketplace sellers",
      },
      {
        href: "https://taxmate-jet.vercel.app/",
        name: "TaxMate",
        description: "Expense sorting and VAT estimates for small businesses",
      },
      {
        href: "https://keeptrackstudio.github.io/",
        name: "KeepTrackStudio",
        description: "All products and about the studio",
      },
    ],
  },
} as const;

export default function SiteFooter({ locale = "ko" }: { locale?: Locale }) {
  const text = TEXT[locale];

  return (
    <footer className="border-t border-white/8 bg-ink-950/60">
      <div className="shell pt-14">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-soft">
          {text.otherToolsTitle}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {text.otherTools.map((tool) => (
            <li key={tool.href}>
              <a
                href={tool.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-white/25 hover:bg-white/8"
              >
                <span className="flex items-center gap-1 text-[13.5px] font-semibold text-paper">
                  {tool.name}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">{text.otherToolsSr}</span>
                </span>
                <span className="mt-1.5 block text-[12.5px] leading-relaxed text-muted">
                  {tool.description}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13.5px] leading-relaxed text-amber-100/90">{text.coffeeNote}</p>
          <a
            href={COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-amber-300 px-5 py-2.5 text-[14px] font-bold text-amber-950 shadow-[0_8px_24px_rgba(252,211,77,0.25)] transition hover:bg-amber-200"
          >
            {text.coffee} <span aria-hidden="true">↗</span>
            <span className="sr-only">{text.coffeeSr}</span>
          </a>
        </div>
      </div>

      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo-mark.png"
              alt=""
              width={30}
              height={30}
              className="h-[30px] w-[30px]"
              aria-hidden="true"
            />
            <span className="text-base font-bold tracking-tight text-paper">
              Sheet<span className="text-gradient">Flow</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-muted-soft">
            {text.tagline}
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-brand-emerald/25 bg-brand-emerald/8 px-2.5 py-1.5 text-[12px] font-medium text-brand-emerald-soft">
            <LockIcon />
            {text.badge}
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-soft">
            {text.serviceTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 text-[13.5px] text-muted">
            {text.service.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-paper">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={text.sampleHref} download className="transition hover:text-paper">
                {text.sampleLabel}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-soft">
            {text.legalTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 text-[13.5px] text-muted">
            <li>
              <Link href="/privacy" className="transition hover:text-paper">
                {text.privacyLabel}
              </Link>
            </li>
            <li>
              <a
                href={SITE.notionPrivacy}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-paper"
              >
                {text.notionLabel}
                <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <Link href="/terms" className="transition hover:text-paper">
                {text.termsLabel}
              </Link>
            </li>
            <li>
              <a
                href={SITE.studioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-paper"
              >
                {SITE.studio}
                <span aria-hidden="true">↗</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="transition hover:text-paper">
                {SITE.email}
              </a>
            </li>
          </ul>
          {locale === "en" ? (
            <p className="mt-3 max-w-[15rem] text-[11.5px] leading-relaxed text-muted-soft">
              {text.legalNote}
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-t border-white/6">
        <div className="shell flex flex-col gap-2 py-6 text-[12px] text-muted-soft sm:flex-row sm:items-center sm:justify-between">
          <p>{`© 2026 ${SITE.studio}. All rights reserved.`}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{text.operator}</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <a
              href={SITE.studioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-white/20 underline-offset-2 transition hover:text-paper"
            >
              keeptrackstudio.github.io
            </a>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <Link
              href={text.otherLanguageHref}
              hrefLang={locale === "ko" ? "en" : "ko"}
              lang={locale === "ko" ? "en" : "ko"}
              className="underline decoration-white/20 underline-offset-2 transition hover:text-paper"
            >
              {text.otherLanguage}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function LockIcon() {
  return (
    <svg
      width="13"
      height="13"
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
  );
}
