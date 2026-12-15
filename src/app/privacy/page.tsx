import type { Metadata } from "next";
import Link from "next/link";

import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "SheetFlow 개인정보처리방침. PDF 파일은 서버로 전송되지 않으며, Google AdSense 쿠키와 방문 통계에 대한 안내를 담고 있습니다.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="shell max-w-3xl py-12 sm:py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-cyan-soft">정책</p>
      <h1 className="mt-2 text-[1.9rem] font-extrabold tracking-tight text-paper sm:text-[2.3rem]">
        개인정보처리방침
      </h1>
      <p className="mt-3 text-[13px] text-muted-soft">
        시행일 {formatDate(SITE.privacyEffectiveDate)} · 운영 {SITE.studio}
      </p>

      <NotionNotice />

      <div className="prose-ko mt-8">
        <p>
          SheetFlow(이하 &lsquo;본 서비스&rsquo;, 운영: {SITE.studio})는 이용자의 개인정보와 문서
          보안을 최우선으로 생각하며, 관련 법령 및 Google AdSense 정책을 준수합니다. 본 방침은
          본 서비스가 어떤 정보를 처리하고, 처리하지 않는지를 설명합니다.
        </p>

        <h2>1. 처리하는 파일 및 개인정보 (서버 저장 없음)</h2>
        <ul>
          <li>
            <strong>업로드한 PDF 파일</strong>: 이용자가 변환을 위해 선택한 PDF 파일은 서버로
            전송되거나 저장되지 않으며, 100% 이용자의 웹 브라우저 내부에서만 처리됩니다. 변환이
            끝나거나 탭을 닫으면 브라우저 메모리에서 즉시 사라집니다.
          </li>
          <li>
            <strong>회원가입 및 계정 정보</strong>: 본 서비스는 회원가입이나 로그인 없이 바로
            이용할 수 있으므로 이름, 전화번호, 비밀번호 등의 개인정보를 수집하지 않습니다.
          </li>
          <li>
            <strong>변환 결과물</strong>: 생성된 엑셀(.xlsx) 및 CSV 파일은 이용자의 브라우저에서
            직접 만들어져 이용자의 기기로 내려받아지며, 별도의 보관 서버에 저장되지 않습니다.
          </li>
        </ul>

        <h2>2. 자동 수집 정보 및 쿠키 (Google AdSense · 방문 분석)</h2>
        <ul>
          <li>
            <strong>방문 통계(Vercel Web Analytics)</strong>: 서비스 품질 개선과 접속 현황 파악을
            위해 쿠키를 사용하지 않는 익명화된 페이지뷰·브라우저·국가 단위 통계만 집계합니다.
            개별 이용자를 식별하는 정보는 수집하지 않습니다.
          </li>
          <li>
            <strong>맞춤형 광고(Google AdSense)</strong>: 본 서비스는 무료 운영을 위해 Google
            AdSense 광고를 게재할 수 있습니다. Google 및 제3자 공급업체는 쿠키를 사용하여
            이용자의 이전 방문 기록을 바탕으로 맞춤형 광고를 제공할 수 있습니다. Google이 광고
            쿠키를 사용함으로써 Google 및 파트너는 이용자의 본 사이트 및 다른 사이트 방문 기록을
            토대로 광고를 게재합니다.
          </li>
          <li>
            <strong>맞춤형 광고 비활성화</strong>: 이용자는 언제든지{" "}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
              Google 광고 설정
            </a>{" "}
            또는{" "}
            <a href="https://www.aboutads.info/" target="_blank" rel="noopener noreferrer">
              aboutads.info
            </a>
            에서 맞춤형 광고를 비활성화하거나, 브라우저 설정에서 쿠키 저장을 거부할 수 있습니다.
            쿠키를 거부해도 서비스의 변환 기능은 그대로 이용할 수 있습니다.
          </li>
          <li>
            <strong>광고와 문서 내용의 분리</strong>: 본 서비스는 이용자가 변환하는 문서의 내용을
            광고 게재, 프로파일링, 제3자 제공에 사용하지 않습니다. 문서는 애초에 서버로 전송되지
            않으므로 광고 시스템이 접근할 수 없습니다.
          </li>
        </ul>

        <h2>3. 개인정보의 제3자 제공 및 보유</h2>
        <ul>
          <li>
            본 서비스는 이용자의 업로드 문서나 개인정보를 외부 서버에 보관하거나 제3자에게
            제공·판매하지 않습니다.
          </li>
          <li>
            광고 게재를 위해 Google 이 자체 정책에 따라 쿠키 기반 정보를 처리하는 경우가 있으며,
            이는 Google 의 개인정보처리방침을 따릅니다.
          </li>
          <li>
            법령에 따라 수사기관 등이 적법한 절차로 요청하는 경우를 제외하고는 어떤 정보도
            제공하지 않습니다. 다만 본 서비스가 보관하는 문서가 없다는 점을 함께 밝힙니다.
          </li>
        </ul>

        <h2>4. 이용자의 권리</h2>
        <ul>
          <li>이용자는 브라우저 설정에서 언제든지 쿠키 저장을 거부하거나 삭제할 수 있습니다.</li>
          <li>
            맞춤형 광고를 원하지 않는 경우 위 2항의 링크에서 직접 해제할 수 있습니다.
          </li>
          <li>
            개인정보와 관련한 문의, 열람, 정정 요청은 아래 문의처로 보내 주시면 지체 없이
            처리합니다.
          </li>
        </ul>

        <h2>5. 문의처 및 운영자 정보</h2>
        <ul>
          <li>
            스튜디오명: {SITE.studio}
          </li>
          <li>
            공식 사이트:{" "}
            <a href={SITE.studioUrl} target="_blank" rel="noopener noreferrer">
              {SITE.studioUrl}
            </a>
          </li>
          <li>
            문의 이메일: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </li>
          <li>시행일자: {formatDate(SITE.privacyEffectiveDate)}</li>
        </ul>

        <p>
          본 방침이 변경되는 경우 본 페이지에 변경 내용과 시행일을 함께 게시합니다. 중요한 변경이
          있는 경우에는 시행 최소 7일 전에 안내합니다.
        </p>
      </div>

      <NotionNotice />

      <div className="mt-10 flex flex-wrap gap-2 text-[13px]">
        <Link href="/terms" className="btn btn-secondary">
          이용약관 보기
        </Link>
        <Link href="/" className="btn btn-ghost">
          변환기로 돌아가기
        </Link>
      </div>
    </div>
  );
}

function NotionNotice() {
  return (
    <a
      href={SITE.notionPrivacy}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-6 flex items-start gap-3 rounded-xl no-underline border border-brand-cyan/25 bg-brand-cyan/8 px-4 py-3 transition hover:border-brand-cyan/50 hover:bg-brand-cyan/12"
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink-900 text-[12px] font-bold text-paper">
        N
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-[13px] font-semibold text-paper">
          노션 공식 문서로 보기 <span aria-hidden="true">↗</span>
        </span>
        <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">
          이 방침은 노션에 게시한 공식 문서와 같은 내용입니다. 게시본은 아래 링크에서 원문으로
          확인할 수 있습니다.
        </span>
      </span>
    </a>
  );
}

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}
