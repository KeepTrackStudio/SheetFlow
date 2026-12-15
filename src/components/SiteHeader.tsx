import Image from "next/image";
import Link from "next/link";

import { SITE } from "@/lib/site";

const NAV = [
  { href: "/#app", label: "변환기" },
  { href: "/#how", label: "사용법" },
  { href: "/guide", label: "가이드" },
  { href: "/#faq", label: "자주 묻는 질문" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-ink-900/80 backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 rounded-xl px-1 py-1">
            <Image
              src="/logo-mark.png"
              alt="SheetFlow 로고"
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
            className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/4 px-2.5 py-1 text-[11.5px] font-semibold text-muted transition hover:border-brand-emerald/40 hover:text-brand-emerald-soft sm:inline-flex"
            title="KeepTrackStudio 공식 사이트 (새 창)"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-brand-emerald" />
            {SITE.studio} 제공
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <nav className="hidden items-center gap-1 md:flex" aria-label="주요 메뉴">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-white/5 hover:text-paper"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/privacy"
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-white/5 hover:text-paper"
          >
            개인정보처리방침
          </Link>
          <Link href="/#app" className="btn btn-primary ml-2 !px-4 !py-2 !text-[13px]">
            무료로 변환하기
          </Link>
        </nav>

        <Link href="/#app" className="btn btn-primary !px-3.5 !py-2 !text-[13px] md:hidden">
          변환하기
        </Link>
      </div>
    </header>
  );
}
