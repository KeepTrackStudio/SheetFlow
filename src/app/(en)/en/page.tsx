import type { Metadata } from "next";

import AdSlot from "@/components/AdSlot";
import { CheckIcon, DownloadIcon, FeatureIcon, PlusIcon } from "@/components/Icons";
import SheetFlowApp from "@/components/SheetFlowApp";
import { EN_PAGE } from "@/content/en-home";
import { sampleFiles } from "@/lib/sample";
import { LANGUAGES, SITE, SITE_EN } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: EN_PAGE.metaTitle },
  description: EN_PAGE.metaDescription,
  keywords: [
    "pdf table to excel free",
    "convert pdf to xlsx in browser",
    "pdf to excel converter",
    "extract table from pdf",
    "pdf invoice to excel",
    "pdf table to csv",
  ],
  alternates: { canonical: "/en", languages: { ...LANGUAGES } },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE.url}/en`,
    siteName: SITE.name,
    title: EN_PAGE.metaTitle,
    description: EN_PAGE.metaDescription,
    images: [
      { url: "/og.png", width: 1200, height: 630, alt: "SheetFlow — PDF tables to Excel and CSV" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: EN_PAGE.metaTitle,
    description: EN_PAGE.metaDescription,
    images: ["/og.png"],
  },
};

export default function EnglishHomePage() {
  const { hero, guide, security } = EN_PAGE;
  const files = sampleFiles("en");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: EN_PAGE.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SheetFlow",
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "PDF to Excel converter",
    operatingSystem: "Web browser",
    url: `${SITE.url}/en`,
    description: SITE_EN.description,
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: {
      "@type": "Organization",
      name: SITE.studio,
      url: SITE.studioUrl,
      email: SITE.email,
    },
    featureList: [
      "Convert PDF tables to Excel (.xlsx)",
      "Export CSV (UTF-8 with BOM)",
      "Merge tables from several pages",
      "Runs entirely in the browser (no upload)",
      "Edit cells before downloading",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/2 top-[-18rem] h-[34rem] w-[54rem] -translate-x-1/2 rounded-full glow-cyan"
          aria-hidden="true"
        />
        <div className="shell relative pb-10 pt-14 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan-soft" />
              {hero.eyebrow}
            </span>
            <h1 className="mt-5 text-[2.1rem] font-extrabold leading-[1.16] tracking-[-0.03em] text-paper sm:text-[2.95rem]">
              {hero.titleTop}
              <br className="hidden sm:block" />{" "}
              <span className="text-gradient">{hero.titleHighlight}</span> {hero.titleBottom}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {hero.body}
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <a href="#app" className="btn btn-primary w-full sm:w-auto">
                {hero.primary}
              </a>
              <a href="#sample" className="btn btn-secondary w-full sm:w-auto">
                {hero.secondary}
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-2 text-[11.5px]">
              {hero.pills.map((label) => (
                <li key={label} className="pill">
                  <CheckIcon />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 sm:mt-12">
            <SheetFlowApp locale="en" />
          </div>
        </div>
      </section>

      <AdSlot slot="home-top" className="shell" locale="en" />

      {/* Three reasons */}
      <section className="shell py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {EN_PAGE.features.map((item) => (
            <article key={item.title} className="card p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-cyan/12 text-brand-cyan-soft">
                <FeatureIcon name={item.icon} />
              </span>
              <h3 className="mt-3.5 text-[15px] font-bold text-paper">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="shell scroll-mt-24 py-6">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps, then you are done"
          desc="No scraping the table by hand and no rebuilding the formatting afterwards."
        />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {EN_PAGE.steps.map((item) => (
            <li key={item.title} className="card p-5">
              <span className="text-[11px] font-bold tracking-[0.16em] text-brand-emerald-soft">
                STEP {item.step}
              </span>
              <h3 className="mt-2 text-[15px] font-bold text-paper">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ol>

        <div
          id="sample"
          className="mt-5 grid gap-4 rounded-2xl border border-white/10 bg-ink-850/60 p-5 sm:grid-cols-[1.2fr_1fr]"
        >
          <div>
            <h3 className="text-[14px] font-bold text-paper">{EN_PAGE.sample.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{EN_PAGE.sample.body}</p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-soft">
              {EN_PAGE.sample.note}
            </p>
          </div>
          <ul className="space-y-2">
            {files.map((file) => (
              <li key={file.href}>
                <a
                  href={file.href}
                  download
                  className="group flex items-start gap-2.5 rounded-lg border border-white/10 px-3 py-2 transition hover:border-brand-cyan/40 hover:bg-white/4"
                >
                  <span className="mt-0.5 text-brand-cyan-soft" aria-hidden="true">
                    <DownloadIcon />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-paper">{file.name}</span>
                    <span className="block text-[11.5px] leading-relaxed text-muted-soft">
                      {file.description}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Guide */}
      <section id="guide" className="shell scroll-mt-24 py-16">
        <SectionHeading eyebrow={guide.eyebrow} title={guide.title} desc={guide.desc} />

        <div className="mt-3 grid gap-4 lg:grid-cols-3">
          {guide.reasons.map((item) => (
            <article key={item.no} className="card p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-emerald/12 text-[13px] font-bold text-brand-emerald-soft">
                {item.no}
              </span>
              <h3 className="mt-3 text-[15px] font-bold leading-snug text-paper">{item.title}</h3>
              {item.body.map((paragraph) => (
                <p key={paragraph.slice(0, 16)} className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </article>
          ))}
        </div>

        {/* Scanned vs text PDF */}
        <div className="mt-6 card overflow-hidden">
          <div className="border-b border-white/8 px-5 py-4">
            <h3 className="text-[16px] font-bold text-paper">{guide.compare.title}</h3>
            <p className="mt-1 text-[13px] text-muted">{guide.compare.desc}</p>
          </div>
          <div className="grid gap-0 md:grid-cols-2">
            <div className="border-b border-white/8 p-5 md:border-b-0 md:border-r">
              <h4 className="flex items-center gap-2 text-[13.5px] font-bold text-brand-cyan-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan-soft" />
                {guide.compare.textTitle}
              </h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
                {guide.compare.textPoints.map((point) => (
                  <li key={point}>· {point}</li>
                ))}
              </ul>
            </div>
            <div className="p-5">
              <h4 className="flex items-center gap-2 text-[13.5px] font-bold text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                {guide.compare.scanTitle}
              </h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
                {guide.compare.scanPoints.map((point) => (
                  <li key={point}>· {point}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-white/8 bg-ink-950/40 px-5 py-4 text-[13px] leading-relaxed text-muted">
            {guide.compare.note}
          </div>
        </div>

        {/* Use cases */}
        <div className="mt-6">
          <h3 className="text-[16px] font-bold text-paper">{guide.useCasesTitle}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {guide.useCases.map(([title, body]) => (
              <article key={title} className="rounded-xl border border-white/10 bg-ink-850/50 p-4">
                <h4 className="text-[13.5px] font-bold text-paper">{title}</h4>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-soft">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <AdSlot slot="home-mid" className="shell" locale="en" />

      {/* Privacy */}
      <section id="security" className="shell scroll-mt-24 py-10">
        <div className="card grid gap-6 p-6 md:grid-cols-[1fr_1.1fr] md:p-8">
          <div>
            <span className="eyebrow">
              <CheckIcon />
              {security.eyebrow}
            </span>
            <h2 className="mt-4 text-[1.5rem] font-bold leading-snug tracking-tight text-paper">
              {security.title}
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{security.body}</p>
            <p className="mt-4 text-[12.5px] leading-relaxed text-muted-soft">
              The detail sits in the{" "}
              <a
                href="/privacy"
                className="underline decoration-brand-cyan/40 underline-offset-2 hover:text-paper"
              >
                privacy policy
              </a>{" "}
              and the{" "}
              <a
                href="/terms"
                className="underline decoration-brand-cyan/40 underline-offset-2 hover:text-paper"
              >
                terms of use
              </a>
              . They are published in Korean, and cover this English converter in the same way.
            </p>
          </div>
          <ul className="space-y-2.5">
            {security.items.map(([title, body]) => (
              <li key={title} className="flex gap-3 rounded-xl border border-white/8 bg-ink-950/30 p-3.5">
                <span className="mt-0.5 text-brand-emerald-soft" aria-hidden="true">
                  <CheckIcon />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-paper">{title}</span>
                  <span className="block text-[12.5px] leading-relaxed text-muted">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="shell scroll-mt-24 py-14">
        <SectionHeading eyebrow="FAQ" title={EN_PAGE.faqTitle} desc="" />
        <div className="mt-7 space-y-2.5">
          {EN_PAGE.faq.map((item) => (
            <details
              key={item.q}
              className="group rounded-xl border border-white/10 bg-ink-850/60 px-4 py-3.5 transition open:border-brand-cyan/30 open:bg-ink-850"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-semibold text-paper">
                {item.q}
                <span
                  className="shrink-0 text-muted-soft transition group-open:rotate-45"
                  aria-hidden="true"
                >
                  <PlusIcon />
                </span>
              </summary>
              <p className="mt-2.5 text-[13.5px] leading-[1.8] text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-5 text-[12.5px] text-muted-soft">
          Anything else? Write to{" "}
          <a href={`mailto:${SITE.email}`} className="text-brand-cyan-soft underline underline-offset-2">
            {SITE.email}
          </a>{" "}
          and we will answer.
        </p>
      </section>

      {/* Final call to action */}
      <section className="shell pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-brand-cyan/25 bg-linear-to-br from-brand-cyan/12 via-ink-850 to-brand-emerald/12 px-6 py-10 text-center sm:px-10">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full glow-cyan"
            aria-hidden="true"
          />
          <h2 className="relative text-[1.4rem] font-bold tracking-tight text-paper sm:text-[1.7rem]">
            {EN_PAGE.finalCta.title}
          </h2>
          <p className="relative mx-auto mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-muted">
            {EN_PAGE.finalCta.body}
          </p>
          <a href="#app" className="btn btn-primary relative mt-6">
            {EN_PAGE.finalCta.button}
          </a>
        </div>
      </section>

    </>
  );
}

function SectionHeading({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="max-w-2xl">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-cyan-soft">
        {eyebrow}
      </span>
      <h2 className="mt-2 text-[1.55rem] font-bold leading-snug tracking-[-0.02em] text-paper sm:text-[1.9rem]">
        {title}
      </h2>
      {desc ? <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">{desc}</p> : null}
    </div>
  );
}
