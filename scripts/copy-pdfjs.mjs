/**
 * pdf.js 워커를 public/ 으로 복사한다.
 * Next.js 프로덕션 빌드에서는 node_modules 안의 워커 파일을 그대로 서빙할 수 없어서,
 * 설치 직후(postinstall) 한 번 복사해 두고 GlobalWorkerOptions.workerSrc 로 로컬 경로를 지정한다.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const require = createRequire(import.meta.url);
const root = resolve(dirname(new URL(import.meta.url).pathname), "..");
const targets = ["pdf.worker.min.mjs", "pdf.worker.mjs"];

let pkgDir = "";
try {
  pkgDir = dirname(require.resolve("pdfjs-dist/package.json"));
} catch {
  console.log("[copy-pdfjs] pdfjs-dist 가 아직 설치되지 않았습니다. 건너뜁니다.");
  process.exit(0);
}

const outDir = join(root, "public");
mkdirSync(outDir, { recursive: true });

for (const name of targets) {
  const from = join(pkgDir, "build", name);
  if (existsSync(from)) {
    copyFileSync(from, join(outDir, name));
    console.log(`[copy-pdfjs] build/${name} -> public/${name}`);
  }
}
