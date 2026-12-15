import type { MetadataRoute } from "next";

import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

/**
 * 언어별 사이트맵 항목. 한국어(/)와 영문(/en)은 같은 도구의 두 언어판이라
 * 서로를 hreflang 으로 가리킨다. (검색엔진이 언어를 골라 보여 줄 수 있게)
 */
const languages = {
  ko: `${SITE.url}/`,
  en: `${SITE.url}/en`,
  "x-default": `${SITE.url}/en`,
};

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: `${SITE.url}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: { ...languages } },
    },
    {
      url: `${SITE.url}/en`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: { languages: { ...languages } },
    },
    { url: `${SITE.url}/guide`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    ...GUIDES.map((guide) => ({
      url: `${SITE.url}/guide/${guide.slug}`,
      lastModified: new Date(`${guide.updatedAt}T00:00:00+09:00`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];
}
