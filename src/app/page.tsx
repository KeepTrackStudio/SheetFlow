import type { Metadata } from "next";
import Link from "next/link";

import AdSlot from "@/components/AdSlot";
import SheetFlowApp from "@/components/SheetFlowApp";
import { SITE } from "@/lib/site";
import { SAMPLE_PDF_FILES } from "@/lib/sample";

export const metadata: Metadata = {
  title: "PDF 표를 엑셀·CSV로 3초 만에 | SheetFlow",
  description:
    "거래명세서, 견적서, 재무제표 PDF 속 표를 엑셀(.xlsx)과 CSV로 변환합니다. 설치 없이 브라우저에서, 파일 업로드 없이 3초. 무료로 사용하세요.",
  alternates: { canonical: "/" },
};

const FAQ = [
  {
    q: "정말 PDF 파일이 서버로 전송되지 않나요?",
    a: "네. SheetFlow 는 pdf.js 라는 브라우저용 PDF 라이브러리로 파일을 읽습니다. 변환은 전부 이용자의 기기 안에서 일어나고, 파일은 어떤 서버로도 업로드되지 않습니다. 페이지를 새로고침하거나 탭을 닫으면 브라우저 메모리에서 바로 사라집니다. 서버가 파일을 받아 두는 구조가 아니므로, 저희도 이용자의 문서를 볼 수 없습니다.",
  },
  {
    q: "스캔한 PDF(이미지)도 변환되나요?",
    a: "스캔한 PDF 는 글자가 아니라 사진이기 때문에 변환되지 않습니다. SheetFlow 는 PDF 안의 글자 조각과 좌표를 읽어 표를 복원하는 방식이라, 이미지 안의 글자는 OCR(광학 문자 인식) 없이 읽을 수 없습니다. 스캔 문서라면 휴대폰 기본 앱이나 OCR 서비스로 먼저 텍스트 PDF 로 바꾼 뒤 SheetFlow 에 올려 주세요.",
  },
  {
    q: "표가 몇 개 열로 어긋나게 나옵니다.",
    a: "PDF 마다 표를 그리는 방식이 달라서, 칸 사이 여백이 아주 좁거나 세로로 긴 문장이 섞여 있으면 열이 합쳐질 수 있습니다. 결과 화면에서 칸을 직접 눌러 고치거나, 필요 없는 행은 왼쪽 번호의 휴지통으로 지울 수 있습니다. 머리글 토글을 끄면 첫 행도 일반 데이터로 다룹니다.",
  },
  {
    q: "엑셀에서 한글이 깨지거나 숫자가 글자로 보입니다.",
    a: "CSV 는 엑셀의 인코딩 설정에 따라 한글이 깨질 수 있어 UTF-8 BOM 을 붙여 내려받습니다. 그래도 깨진다면 .xlsx 로 받는 편이 안전합니다. 숫자 열이 글자로 보인다면 '숫자를 숫자로 저장'을 켜고 다시 내려받으세요. 사업자등록번호·전화번호처럼 앞자리 0 이나 하이픈이 있는 값은 원본 그대로 글자로 남깁니다.",
  },
  {
    q: "무료인가요? 회원가입이 필요한가요?",
    a: "무료이고 회원가입도 없습니다. 서비스 운영을 위해 화면 일부에 Google AdSense 광고가 표시될 수 있으며, 광고는 변환 기능과 무관하게 동작합니다. 광고를 위해 문서 내용을 사용하지 않습니다.",
  },
];

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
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
    url: SITE.url,
    description: SITE.description,
    inLanguage: "ko",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    publisher: {
      "@type": "Organization",
      name: SITE.studio,
      url: SITE.studioUrl,
      email: SITE.email,
    },
    featureList: [
      "PDF 표를 엑셀(.xlsx)로 변환",
      "CSV(UTF-8 BOM) 내보내기",
      "여러 페이지 표 합치기",
      "브라우저 안에서만 처리(서버 전송 없음)",
      "셀 직접 편집",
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

      {/* 히어로 */}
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
              PDF 표 → 엑셀 · CSV
            </span>
            <h1 className="mt-5 text-[2.15rem] font-extrabold leading-[1.16] tracking-[-0.03em] text-paper sm:text-[3.05rem]">
              PDF 속 표를,
              <br className="sm:hidden" /> <span className="text-gradient">엑셀 파일로 3초</span>.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              거래명세서·견적서·재무자료의 표를 복사해서 붙여넣을 필요 없이, PDF 를 올리면
              바로 <strong className="font-semibold text-paper">.xlsx</strong> 와{" "}
              <strong className="font-semibold text-paper">CSV</strong> 로 바꿔 드립니다.
              파일은 서버로 전송되지 않고 브라우저 안에서만 처리됩니다.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <a href="#app" className="btn btn-primary w-full sm:w-auto">
                PDF 변환 시작하기
              </a>
              <a href="#sample" className="btn btn-secondary w-full sm:w-auto">
                샘플 PDF로 먼저 보기
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-2 text-[11.5px]">
              {["회원가입 없음", "설치 없음", "파일 서버 전송 없음", "무료"].map((label) => (
                <li key={label} className="pill">
                  <CheckIcon />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 sm:mt-12">
            <SheetFlowApp />
          </div>
        </div>
      </section>

      <AdSlot slot="home-top" className="shell" />

      {/* 3가지 강점 */}
      <section className="shell py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "파일이 밖으로 나가지 않습니다",
              body: "PDF 를 읽고 표를 합치는 모든 계산이 브라우저 안에서 끝납니다. 서버에 저장되는 사본이 없으니, 계약 금액이나 거래처 정보가 담긴 문서도 안심하고 다룰 수 있습니다.",
              icon: "lock",
            },
            {
              title: "좌표를 읽어 표를 되살립니다",
              body: "글자 하나하나의 위치를 계산해 행과 열을 다시 세웁니다. 텍스트를 단순히 줄 단위로 긁어오는 방식과 달리, 오른쪽 정렬된 금액 열도 제자리에 들어갑니다.",
              icon: "grid",
            },
            {
              title: "여러 페이지를 한 파일로",
              body: "페이지마다 되풀이되는 머리글과 페이지 번호를 걷어내고, 2페이지·3페이지의 표를 하나로 잇습니다. 필요하면 페이지별로 따로 내려받을 수도 있습니다.",
              icon: "layers",
            },
          ].map((item) => (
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

      {/* 사용법 */}
      <section id="how" className="shell scroll-mt-24 py-6">
        <SectionHeading
          eyebrow="사용법"
          title="세 단계면 끝납니다"
          desc="표를 긁어 붙이거나 서식을 다시 맞출 필요가 없습니다."
        />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "PDF 올리기",
              body: "변환기를 눌러 PDF 파일을 선택하거나 화면에 끌어다 놓습니다. 파일은 기기 안에서만 열립니다.",
            },
            {
              step: "2",
              title: "표 확인하고 고치기",
              body: "복원된 표를 미리 보고, 어긋난 칸을 눌러 고칩니다. 머리글 토글과 페이지 탭으로 모양을 다듬습니다.",
            },
            {
              step: "3",
              title: "엑셀·CSV 로 내려받기",
              body: "필요한 형식을 누르면 파일이 바로 만들어집니다. 엑셀은 열 너비까지 맞춰 두어 정렬이 깔끔합니다.",
            },
          ].map((item) => (
            <li key={item.step} className="card p-5">
              <span className="text-[11px] font-bold tracking-[0.16em] text-brand-emerald-soft">
                STEP {item.step}
              </span>
              <h3 className="mt-2 text-[15px] font-bold text-paper">{item.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ol>

        <div id="sample" className="mt-5 grid gap-4 rounded-2xl border border-white/10 bg-ink-850/60 p-5 sm:grid-cols-[1.2fr_1fr]">
          <div>
            <h3 className="text-[14px] font-bold text-paper">직접 확인해 보세요</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              아래 샘플 PDF 는 이 사이트에서 변환을 시험하려고 만든 문서입니다. 내려받아 올리거나,
              위 변환기의 <strong className="text-paper">샘플 데이터로 체험하기</strong>를 누르면
              바로 결과를 볼 수 있습니다.
            </p>
          </div>
          <ul className="space-y-2">
            {SAMPLE_PDF_FILES.map((file) => (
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

      {/* 가이드 */}
      <section id="guide" className="shell scroll-mt-24 py-16">
        <SectionHeading
          eyebrow="활용 가이드"
          title="표 변환이 어긋나는 이유와 해결 방법"
          desc="PDF 는 표를 저장하지 않습니다. 그래서 사람이 보는 표와 컴퓨터가 읽는 결과가 달라집니다."
        />

        <h3 className="mt-8 text-[15px] font-bold text-paper">
          PDF 표가 엑셀에서 깨지는 이유 3가지
        </h3>
        <div className="mt-3 grid gap-4 lg:grid-cols-3">
          {[
            {
              no: "1",
              title: "PDF 에는 '표'라는 정보가 없습니다",
              body: [
                "PDF 는 종이를 그대로 흉내 내는 형식입니다. 글자 한 자 한 자에 '어디에 그릴지'만 적혀 있을 뿐, 이 글자가 몇 번째 행의 몇 번째 열이라는 정보는 저장되지 않습니다.",
                "그래서 표를 복사해 엑셀에 붙이면, 칸 구조가 사라지고 줄바꿈만 남습니다. SheetFlow 는 반대로 접근합니다. 글자의 좌표를 읽어 같은 높이의 글자를 한 행으로 묶고, 세로로 비어 있는 곳을 찾아 열로 나눕니다.",
              ],
            },
            {
              no: "2",
              title: "병합된 칸과 들쭉날쭉한 여백",
              body: [
                "'품명' 칸이 여러 줄에 걸쳐 하나로 합쳐져 있거나, 금액이 오른쪽에 붙어 있는 표가 흔합니다. 복사·붙여넣기는 이런 구조를 전혀 살리지 못합니다.",
                "좌표 기반 복원은 원래 칸의 위치를 기준으로 값을 넣기 때문에, 병합된 칸의 글자는 시작 위치가 속한 열에 들어가고, 오른쪽 정렬된 숫자들도 같은 열에 모입니다.",
              ],
            },
            {
              no: "3",
              title: "줄바꿈과 숨은 문자",
              body: [
                "PDF 에서 복사한 텍스트에는 보이지 않는 줄바꿈, 잘린 단어, 두 칸 공백이 섞입니다. 엑셀에서는 이 글자들이 서식 깨짐으로 나타납니다.",
                "SheetFlow 는 각 값을 정리해 공백을 하나로 줄이고, 칸 안에서 쪼개진 글자 조각은 간격을 보고 자연스럽게 붙입니다. 필요하면 내려받기 전에 셀을 직접 고칠 수 있습니다.",
              ],
            },
          ].map((item) => (
            <article key={item.no} className="card p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-emerald/12 text-[13px] font-bold text-brand-emerald-soft">
                {item.no}
              </span>
              <h3 className="mt-3 text-[15px] font-bold leading-snug text-paper">{item.title}</h3>
              {item.body.map((paragraph) => (
                <p key={paragraph.slice(0, 12)} className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
            </article>
          ))}
        </div>

        {/* 스캔 PDF 구분법 */}
        <div className="mt-6 card overflow-hidden">
          <div className="border-b border-white/8 px-5 py-4">
            <h3 className="text-[16px] font-bold text-paper">스캔 PDF 와 텍스트 PDF 구분법</h3>
            <p className="mt-1 text-[13px] text-muted">
              변환이 되지 않는 PDF 의 대부분은 스캔 이미지입니다. 10초면 구분할 수 있습니다.
            </p>
          </div>
          <div className="grid gap-0 md:grid-cols-2">
            <div className="border-b border-white/8 p-5 md:border-b-0 md:border-r">
              <h4 className="flex items-center gap-2 text-[13.5px] font-bold text-brand-cyan-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan-soft" />
                텍스트 PDF (변환 가능)
              </h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
                <li>· 글자를 드래그해 선택할 수 있습니다.</li>
                <li>· 확대해도 글자가 뿌옇게 변하지 않고 또렷합니다.</li>
                <li>· Ctrl+F 로 단어를 검색하면 찾아집니다.</li>
                <li>· 엑셀·한글·워드에서 &lsquo;PDF 로 저장&rsquo;한 파일이 대부분 여기에 속합니다.</li>
              </ul>
            </div>
            <div className="p-5">
              <h4 className="flex items-center gap-2 text-[13.5px] font-bold text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                스캔 PDF (변환 불가)
              </h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-muted">
                <li>· 드래그해도 글자가 잡히지 않고 페이지 전체가 선택됩니다.</li>
                <li>· 확대하면 글자 가장자리가 계단처럼 깨집니다.</li>
                <li>· 검색으로 본문 단어를 찾을 수 없습니다.</li>
                <li>· 복합기·스캐너·휴대폰 카메라로 만든 파일이 여기에 속합니다.</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/8 bg-ink-950/40 px-5 py-4 text-[13px] leading-relaxed text-muted">
            스캔 PDF 라면 OCR 로 글자를 먼저 입혀야 합니다. 휴대폰 사진 앱이나 문서 스캔 앱의
            &lsquo;텍스트 추출&rsquo; 기능으로 글자를 뽑은 뒤, 그 결과를 PDF 나 텍스트로 저장해
            SheetFlow 에 올리면 표 구조를 다시 세울 수 있습니다.
          </div>
        </div>

        {/* 활용 사례 */}
        <div className="mt-6">
          <h3 className="text-[16px] font-bold text-paper">이런 표에 씁니다</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["거래명세서·세금계산서", "공급가액·세액을 엑셀로 모아 부가세 신고 자료로 정리"],
              ["견적서·발주서", "거래처별 단가를 비교표로 합쳐 단가 인상분 계산"],
              ["재무제표·손익계산서", "분기별 계정과목을 이어 붙여 추이 표 만들기"],
              ["급여·정산 내역", "항목별 합계를 확인하고 인사 담당자에게 전달"],
              ["연구·설문 결과 표", "통계 프로그램에 넣기 전 CSV 로 변환"],
              ["카탈로그·가격표", "상품 코드와 가격을 쇼핑몰 등록 양식으로 옮기기"],
            ].map(([title, body]) => (
              <article key={title} className="rounded-xl border border-white/10 bg-ink-850/50 p-4">
                <h4 className="text-[13.5px] font-bold text-paper">{title}</h4>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-soft">{body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/guide" className="btn btn-secondary">
            변환 가이드 2편 읽어보기
          </Link>
          <span className="text-[12px] text-muted-soft">
            표가 깨지는 이유와 스캔 PDF 구분법을 순서대로 정리했습니다.
          </span>
        </div>
      </section>

      <AdSlot slot="home-mid" className="shell" />

      {/* 보안 */}
      <section id="security" className="shell scroll-mt-24 py-10">
        <div className="card grid gap-6 p-6 md:grid-cols-[1fr_1.1fr] md:p-8">
          <div>
            <span className="eyebrow">
              <CheckIcon />
              개인정보 보호
            </span>
            <h2 className="mt-4 text-[1.5rem] font-bold leading-snug tracking-tight text-paper">
              올린 파일은
              <br />
              어디로도 가지 않습니다
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              SheetFlow 는 서버에 파일을 올리는 구조 자체를 쓰지 않습니다. 변환은 이용자의
              브라우저가 직접 수행하고, 저희는 그 내용을 볼 수 있는 경로를 갖고 있지 않습니다.
            </p>
            <p className="mt-4 text-[12.5px] leading-relaxed text-muted-soft">
              자세한 내용은{" "}
              <Link href="/privacy" className="underline decoration-brand-cyan/40 underline-offset-2 hover:text-paper">
                개인정보처리방침
              </Link>
              과{" "}
              <Link href="/terms" className="underline decoration-brand-cyan/40 underline-offset-2 hover:text-paper">
                이용약관
              </Link>
              에서 확인할 수 있습니다.
            </p>
          </div>
          <ul className="space-y-2.5">
            {[
              ["업로드 없음", "파일이 외부 서버로 전송되는 단계가 없습니다."],
              ["저장 없음", "변환 결과는 내려받은 파일과 브라우저 메모리에만 존재합니다."],
              ["추적 최소화", "방문 통계는 쿠키 없는 익명 집계(Vercel Analytics)만 사용합니다."],
              ["광고 안내", "운영을 위해 Google AdSense 를 사용하며, 문서 내용은 광고에 쓰이지 않습니다."],
            ].map(([title, body]) => (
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
        <SectionHeading eyebrow="자주 묻는 질문" title="궁금한 점 다섯 가지" desc="" />
        <div className="mt-7 space-y-2.5">
          {FAQ.map((item) => (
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
          더 궁금한 점은{" "}
          <a href={`mailto:${SITE.email}`} className="text-brand-cyan-soft underline underline-offset-2">
            {SITE.email}
          </a>
          로 보내 주세요. 확인하는 대로 답장 드립니다.
        </p>
      </section>

      {/* 마지막 CTA */}
      <section className="shell pb-20">
        <div className="relative overflow-hidden rounded-2xl border border-brand-cyan/25 bg-linear-to-br from-brand-cyan/12 via-ink-850 to-brand-emerald/12 px-6 py-10 text-center sm:px-10">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full glow-cyan" aria-hidden="true" />
          <h2 className="relative text-[1.4rem] font-bold tracking-tight text-paper sm:text-[1.7rem]">
            표 정리에 쓰는 시간을, 다른 일에 쓰세요
          </h2>
          <p className="relative mx-auto mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-muted">
            설치도, 회원가입도, 업로드도 없습니다. PDF 를 올리고 엑셀을 받으면 끝입니다.
          </p>
          <a href="#app" className="btn btn-primary relative mt-6">
            지금 변환하기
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

function CheckIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v10m0 0 4-4m-4 4-4-4" />
      <path d="M5 19h14" />
    </svg>
  );
}

function FeatureIcon({ name }: { name: string }) {
  if (name === "lock") {
    return (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="10.5" width="16" height="10.5" rx="2.5" />
        <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      </svg>
    );
  }
  if (name === "layers") {
    return (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 13 9 5 9-5" />
      </svg>
    );
  }
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M3.5 9.5h17M3.5 15.5h17M9.5 3.5v17M15.5 3.5v17" />
    </svg>
  );
}
