import Image from "next/image";
import Link from "next/link";

import type { Locale } from "@/lib/locale";
import { SITE } from "@/lib/site";

const NAV: Record<Locale, { href: string; label: string }[]> = {
  ko: [
    { href: "/#app", label: "변환기" },
    { href: "/#how", label: "사용법" },
    { href: "/guide", label: "가이드" },
    { href: "/#faq", label: "자주 묻는 질문" },
  ],
  en: [
    { href: "/en#app", label: "Converter" },
    { href: "/en#how", label: "How it works" },
    { href: "/en#guide", label: "Guide" },
    { href: "/en#faq", label: "FAQ" },
  ],
};

const TEXT: Record<
  Locale,
  { home: string; logoAlt: string; navLabel: string; cta: string; ctaShort: string; coffee: string; coffeeShort: string; coffeeSr: string; studio: string; studioTitle: string; switchLabel: string }
> = {
  ko: {
    home: "홈",
    logoAlt: "SheetFlow 로고",
    navLabel: "주요 메뉴",
    cta: "무료로 변환하기",
    ctaShort: "변환하기",
    coffee: "☕ 커피 한 잔 후원하기",
    coffeeShort: "☕ 후원",
    coffeeSr: "(새 창)",
    studio: `by ${SITE.studio}`,
    studioTitle: `${SITE.studio} 공식 사이트 (새 창)`,
    switchLabel: "언어 선택",
  },
  en: {
    home: "Home",
    logoAlt: "SheetFlow logo",
    navLabel: "Main menu",
    cta: "Convert for free",
    ctaShort: "Convert",
    coffee: "☕ Buy Me a Coffee",
    coffeeShort: "☕ Coffee",
    coffeeSr: "(opens in a new tab)",
    studio: `by ${SITE.studio}`,
    studioTitle: `${SITE.studio} website (opens in a new tab)`,
    switchLabel: "Language",
  },
};

/** KO / EN 언어 전환. 서로의 주소로 바로 이동한다. */
function LanguageSwitch({ locale }: { locale: Locale }) {
  const active = "rounded-full bg-brand-cyan/15 px-2.5 py-1 text-brand-cyan-soft";
  const idle = "rounded-full px-2.5 py-1 text-muted transition hover:text-paper";
  return (
    <div
      role="group"
      aria-label={TEXT[locale].switchLabel}
      className="flex items-center gap-0.5 rounded-full border border-white/12 bg-ink-950/60 p-0.5 text-[11px] font-bold"
    >
      <Link
        href="/"
        hrefLang="ko"
        lang="ko"
        aria-current={locale === "ko" ? "true" : undefined}
        className={locale === "ko" ? active : idle}
      >
        KO
      </Link>
      <Link
        href="/en"
        hrefLang="en"
        lang="en"
        aria-current={locale === "en" ? "true" : undefined}
        className={locale === "en" ? active : idle}
      >
        EN
      </Link>
    </div>
  );
}

export default function SiteHeader({ locale = "ko" }: { locale?: Locale }) {
  const text = TEXT[locale];
  const ctaHref = locale === "ko" ? "/#app" : "/en#app";

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-ink-900/80 backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={locale === "ko" ? "/" : "/en"}
            aria-label={text.home}
            className="flex items-center gap-2.5 rounded-xl px-1 py-1"
          >
            <Image
              src="/logo-mark.png"
              alt={text.logoAlt}
              width={34}
              height={34}
              priority
              className="h-[34px] w-[34px] drop-shadow-[0_0_18px_rgba(6,182,212,0.45)]"
            />
            <span className="text-[1.075rem] font-bold tracking-tight text-paper">
              Sheet<span className="text-gradient">Flow</span>
            </span>
          </Link>

          <a
            href={SITE.studioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/4 px-2.5 py-1 text-[11.5px] font-semibold text-muted transition hover:border-brand-emerald/40 hover:text-brand-emerald-soft xl:inline-flex"
            title={text.studioTitle}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand-emerald" />
            {text.studio}
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-1 lg:flex" aria-label={text.navLabel}>
            {NAV[locale].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-white/5 hover:text-paper"
              >
                {item.label}
              </Link>
            ))}
            {locale === "ko" ? (
              <Link
                href="/privacy"
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-white/5 hover:text-paper"
              >
                개인정보처리방침
              </Link>
            ) : null}
          </nav>

          <a
            href="https://buymeacoffee.com/keeptrackstudio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-300 px-3 py-2 text-[12.5px] font-bold text-amber-950 shadow-[0_6px_20px_rgba(252,211,77,0.3)] transition hover:bg-amber-200 sm:px-4 sm:text-[13px]"
          >
            <span className="hidden sm:inline">{text.coffee}</span>
            <span className="sm:hidden">{text.coffeeShort}</span>
            <span className="sr-only">{text.coffeeSr}</span>
          </a>

          <LanguageSwitch locale={locale} />

          <Link
            href={ctaHref}
            className="btn btn-primary ml-1 hidden !px-4 !py-2 !text-[13px] md:inline-flex"
          >
            {text.cta}
          </Link>
          <Link href={ctaHref} className="btn btn-primary !px-3.5 !py-2 !text-[13px] md:hidden">
            {text.ctaShort}
          </Link>
        </div>
      </div>
    </header>
  );
}
