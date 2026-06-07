// scripts/build-vercel.mjs — Vercel Build Output API (v3) を自前生成する。
//
// 背景 (O51): @vercel/node は api/*.ts をファイル単位 transpile するだけで TS path alias
// (@/* → src/*) を書き換えない → runtime で `ERR_MODULE_NOT_FOUND: Cannot find package '@/db'`。
// 対策: esbuild で各関数を self-contained bundle 化 (@/ と node_modules を inline) し、
// Build Output API (.vercel/output) を生成して `vercel deploy --prebuilt` で確定的にデプロイ。
//
// 前提: 先に `bash scripts/with-env.sh vite build` で dist/ を生成済み (VITE_* 焼込)。
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { rm, mkdir, cp, writeFile } from 'node:fs/promises';
import { vcConfigObject } from './vercel-fn-config.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, '.vercel/output');
const fnRoot = resolve(out, 'functions');

// CJS 互換 (一部依存が dynamic require を使うため ESM bundle に require shim を入れる)
const banner = {
  js: "import{createRequire as __cr}from'module';import{fileURLToPath as __f}from'url';import{dirname as __d}from'path';const require=__cr(import.meta.url);const __filename=__f(import.meta.url);const __dirname=__d(__filename);",
};

// .vc-config.json は per-route で生成する (生 body 必須ルートは shouldAddHelpers:false、
// CF-20260607-001)。設定ロジックは vercel-fn-config.mjs に切り出してテスト可能化。
const vcConfig = (name) => JSON.stringify(vcConfigObject(name), null, 2);

// 関数定義: entry(TS) → func ディレクトリ名 (.vercel/output/functions/<name>.func)
const fns = [
  { entry: 'api/[...path].ts', name: 'api/catchall' },
  { entry: 'api/webhooks/stripe.ts', name: 'api/webhooks/stripe' },
];

async function buildFn({ entry, name }) {
  const dir = resolve(fnRoot, `${name}.func`);
  await mkdir(dir, { recursive: true });
  await build({
    entryPoints: [resolve(root, entry)],
    outfile: resolve(dir, 'index.mjs'),
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    alias: { '@': resolve(root, 'src') },
    banner,
    logLevel: 'info',
  });
  await writeFile(resolve(dir, '.vc-config.json'), vcConfig(name));
  console.log(`  ✓ function: ${name}.func`);
}

async function main() {
  await rm(out, { recursive: true, force: true });
  await mkdir(fnRoot, { recursive: true });

  // 1) static (vite dist をコピー)
  await cp(resolve(root, 'dist'), resolve(out, 'static'), { recursive: true });
  console.log('  ✓ static: dist → .vercel/output/static');

  // 2) functions
  for (const fn of fns) await buildFn(fn);

  // 3) routing config (api を先に関数へ、残りは filesystem → SPA fallback)
  const config = {
    version: 3,
    routes: [
      { src: '^/api/webhooks/stripe/?$', dest: '/api/webhooks/stripe' },
      { src: '^/api/.+', dest: '/api/catchall' },
      { handle: 'filesystem' },
      { src: '^/.*', dest: '/index.html' },
    ],
  };
  await writeFile(resolve(out, 'config.json'), JSON.stringify(config, null, 2));
  console.log('  ✓ config.json (routes)');
  console.log('Build Output ready: .vercel/output');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
