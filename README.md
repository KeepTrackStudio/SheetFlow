# SheetFlow

**PDF 표 → 엑셀(.xlsx) / CSV, 3초 변환기** · by [KeepTrackStudio](https://keeptrackstudio.github.io/)

거래명세서·견적서·재무자료처럼 표가 들어 있는 PDF 를 올리면, 글자 좌표를 읽어 표를 복원하고
엑셀 파일로 내려받게 해 줍니다. **파일은 서버로 전송되지 않고 100% 브라우저 안에서 처리**됩니다.

- 운영: KeepTrackStudio (문의 oyc2902@gmail.com)
- 개인정보처리방침: `/privacy` (노션 공식 문서: <https://pepper-hyssop-169.notion.site/SheetFlow-437baf2da3bc8141800af54899563328>)
- 이용약관: `/terms`
- 영문 버전: `/en` — 글로벌 검색(`pdf table to excel free`, `convert pdf to xlsx in browser`)용 영어 페이지.
  헤더의 `KO / EN` 버튼으로 두 언어를 오가고, 두 주소는 `hreflang` 과 `/sitemap.xml` 로 서로를 가리킵니다.

## 미리보기

| 화면 | 파일 |
| --- | --- |
| 첫 화면 | `docs/preview-hero.png` |
| 변환 결과 (샘플 PDF) | `docs/preview-pdf-result.png`, `docs/preview-sample-pdf.png` |
| 활용 가이드 | `docs/preview-guide.png` |
| 자주 묻는 질문 | `docs/preview-faq.png` |
| 개인정보처리방침 | `docs/preview-privacy.png` |
| 모바일 | `docs/preview-mobile-hero.png`, `docs/preview-mobile-app.png` |

## 무엇을 하나요

1. **브라우저 내 PDF 표 추출** — `pdfjs-dist` 로 각 페이지의 텍스트 조각 `(str, x, y)` 를 읽고,
   같은 높이의 조각을 행으로 묶은 뒤 세로로 비어 있는 통로를 찾아 열 경계를 정합니다.
   텍스트를 줄 단위로 긁는 방식과 달리, 오른쪽 정렬된 금액 열도 제자리에 들어갑니다.
2. **엑셀·CSV 내보내기** — SheetJS 로 시트 이름, 열 너비, 자동 필터, 숫자 인식을 처리합니다.
   CSV 는 엑셀에서 한글이 깨지지 않도록 UTF-8 BOM 을 붙입니다.
3. **표 편집** — 미리보기에서 셀을 직접 고치고, 필요 없는 행(PDF 에서 딸려온 제목·페이지 번호 등)을
   지우고, 여러 페이지 표를 한 파일로 합칩니다.
4. **1클릭 샘플 체험** — PDF 없이 버튼 한 번으로 거래명세서·견적서 샘플 표를 불러오고,
   `샘플 PDF로 실제 변환 과정 보기` 로 내려받지 않은 PDF 도 바로 변환해 봅니다.
   샘플 PDF 두 개(`public/samples/`)는 내려받아 시험해 볼 수 있습니다. 영문 페이지에는
   영어 샘플 표와 영어 샘플 PDF(`invoice-en.pdf`, `quote-en.pdf`)를 따로 두었습니다.

## 시작하기

```bash
npm install      # postinstall 이 pdf.js 워커를 public/ 으로 복사합니다
npm run dev      # http://localhost:3000
npm test         # 좌표→표 복원, 실제 PDF 추출(한/영), xlsx 왕복, CSV BOM, 영문 UI 검증
npm run build    # 프로덕션 빌드
npm start        # 빌드 결과 실행
```

Node 20 이상이 필요합니다 (개발·검증은 Node 22 에서 진행).

### pdf.js 워커

프로덕션 빌드에서는 `node_modules` 안의 워커 파일을 그대로 서빙할 수 없습니다.
`scripts/copy-pdfjs.mjs` 가 설치 직후 `node_modules/pdfjs-dist/build/pdf.{worker.min.}mjs` 를
`public/` 으로 복사하고, `src/lib/pdf-table.ts` 의 `loadPdfJs()` 가
`GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"` 로 지정합니다.

`node_modules` 를 지웠다가 `npm install --ignore-scripts` 로만 설치한 경우에는 아래를 직접 실행하세요.

```bash
node scripts/copy-pdfjs.mjs
```

## 환경변수

`.env.example` 참고.

| 이름 | 설명 |
| --- | --- |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Google AdSense 게시자 ID(`ca-pub-...`). **값이 있을 때만** 광고 스크립트(`pagead2.googlesyndication.com`)와 광고 영역, `google-adsense-account` 메타 태그가 렌더링됩니다. |
| `NEXT_PUBLIC_SITE_URL` | 배포 주소. canonical, sitemap, OG 태그에 사용합니다. |

### 광고(AdSense) 준비

1. 사이트를 배포합니다 (Vercel 권장: `vercel` 또는 Git 연동).
2. AdSense 에서 사이트를 추가하고 승인을 요청합니다. 심사용 콘텐츠는 메인 페이지의
   가이드(표가 깨지는 이유, 스캔 PDF 구분법, FAQ)와 `/privacy`, `/terms` 로 충분히 구성되어 있습니다.
3. 승인 후 `NEXT_PUBLIC_ADSENSE_CLIENT` 를 설정하고 재배포합니다.
4. `public/ads.txt` 의 자리표시자를 실제 게시자 ID 로 바꾸고 주석을 해제합니다.

## 구조

```
src/
  app/
    (ko)/             한국어 사이트 (html lang="ko")
      layout.tsx      메타데이터, AdSense·Analytics 스크립트, 헤더/푸터
      page.tsx        히어로 + 변환기 + 가이드 콘텐츠 + FAQ (JSON-LD 포함)
      guide/          /guide 목록과 /guide/[slug] 상세
      privacy/page.tsx  개인정보처리방침 (노션 공식 문서 링크 포함)
      terms/page.tsx    이용약관
    (en)/             영문 사이트 (html lang="en")
      layout.tsx      영문 메타데이터·OG (locale en_US)
      en/page.tsx     /en 영어 랜딩 (히어로·변환기·가이드·FAQ·JSON-LD)
    icon.png          파비콘 (로고에서 투명 배경으로 추출)
    sitemap.ts, robots.ts
  components/
    SheetFlowApp.tsx  변환기 본체 (드래그 앤 드롭, 진행률, 탭, 내보내기) — locale prop 으로 ko/en
    PreviewTable.tsx  편집 가능한 결과 표
    AdSlot.tsx        애드센스 광고 영역 (환경변수 없으면 렌더링하지 않음)
    SiteHeader.tsx    로고·메뉴·KO/EN 전환
    SiteFooter.tsx, Icons.tsx
  content/
    en-home.ts        /en 화면 문구 (히어로·특징·가이드·FAQ)
  lib/
    pdf-table.ts      좌표 → 표 복원 엔진 + pdf.js 연결
    export-sheet.ts   xlsx / csv 생성과 다운로드
    copy.ts           변환기 화면 문구 사전 (ko / en)
    locale.ts         Locale 타입과 숫자 표기 로캘
    sample.ts         샘플 표·샘플 PDF 정보 (ko / en)
    site.ts           사이트 상수 (주소, 이메일, 노션 링크, 광고 ID, hreflang)
tests/verify.ts       검증 스크립트 (npm test)
scripts/
  copy-pdfjs.mjs      pdf.js 워커 복사 (postinstall)
  make-samples.py     한국어 샘플 PDF 생성 (PyMuPDF)
  make-samples-en.py  영문 샘플 PDF 생성 (invoice-en, quote-en)
public/
  logo.png            원본 로고
  logo-mark.png       투명 배경 로고 (헤더·히어로)
  og.png              공유 미리보기 이미지
  pdf.worker.min.mjs  pdf.js 워커
  ads.txt             AdSense 판매자 인증 템플릿
  samples/*.pdf       테스트용 거래명세서·견적서 (영문 invoice-en, quote-en 포함)
```

## 표 복원 방식

1. **행 묶기** — 글자 조각의 기준선 y 를 글자 높이의 0.6배 허용 오차로 묶습니다.
2. **열 찾기** — 페이지 전체를 0.5pt 단위로 나눠 각 지점을 지나가는 행의 수를 셉니다.
   거의 비어 있는 세로 통로(폭 ≥ 글자 높이의 0.9배)의 한가운데를 열 경계로 씁니다.
   여러 칸으로 나뉜 행만 세므로, 페이지 폭을 채우는 설명줄이 열 나누기를 방해하지 않습니다.
3. **채우기** — 조각의 가운데가 속한 열에 값을 넣고, 같은 칸의 조각은 간격을 보고 공백을 넣어 붙입니다.
4. **정리** — 빈 행·빈 열 제거, 페이지 번호 행 제거, 페이지마다 되풀이되는 머리글 제거.

## 알려진 한계

- 스캔 이미지로만 된 PDF 는 변환되지 않습니다(OCR 없음). 화면에서 안내합니다.
- 병합된 칸은 글자의 가운데 위치를 기준으로 한 열에 들어갑니다.
- 열 사이 여백이 거의 없는 표는 열이 합쳐질 수 있습니다. 미리보기에서 직접 고칠 수 있습니다.

## 참고

- 시각 톤: 로고의 다크 네이비 `#0B1117`, 시안 `#06B6D4`, 에메랄드 `#10B981`.
- UI·샘플·코드 주석·문서 어디에도 한자와 일본어 문자를 쓰지 않습니다 (`npm test` 에서 검사).
