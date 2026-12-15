/** 서비스가 지원하는 언어. 화면 문구와 샘플 데이터가 이 값을 기준으로 갈린다. */
export type Locale = "ko" | "en";

export const LOCALES: Locale[] = ["ko", "en"];

/** toLocaleString 에 넘길 로캘 (1,234 표기 차이를 맞춘다) */
export function numberLocale(locale: Locale): string {
  return locale === "ko" ? "ko-KR" : "en-US";
}
