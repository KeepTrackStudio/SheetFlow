/** 사이트 공통 정보. 배포 주소가 정해지면 NEXT_PUBLIC_SITE_URL 만 바꾸면 된다. */
export const SITE = {
  name: "SheetFlow",
  title: "SheetFlow — PDF 표를 엑셀·CSV로 3초 만에",
  description:
    "PDF 속 거래명세서·견적서·재무제표 표를 엑셀(.xlsx)과 CSV로 3초 만에 바꿉니다. 파일은 서버로 전송되지 않고 브라우저 안에서만 처리됩니다.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sheetflow-olive.vercel.app").replace(/\/$/, ""),
  studio: "KeepTrackStudio",
  studioUrl: "https://keeptrackstudio.github.io/",
  email: "oyc2902@gmail.com",
  notionPrivacy:
    "https://pepper-hyssop-169.notion.site/SheetFlow-437baf2da3bc8141800af54899563328",
  adsenseClient: (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "").trim(),
  privacyEffectiveDate: "2026-12-15",
} as const;

/** 애드센스 클라이언트 ID 가 설정되어 있을 때만 광고 스크립트와 광고 영역을 그린다. */
export const hasAdsense = SITE.adsenseClient.length > 0;
