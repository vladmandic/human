# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project Overview

- **Human** (`@vladmandic/human`, MIT, author Vladimir Mandic) — TensorFlow.js-based client/server library for face detection/identification, body pose, hand & finger tracking, iris, age/gender/emotion, gesture recognition, and segmentation.
- Public API entry point: `src/human.ts` (exported via `src/exports.ts`); public typings roll up into `types/human.d.ts`.
- Node engines: `>=14.0.0` (README notes Node 23.x is NOT supported due to `@tensorflow/tfjs` issues; supported up to 22.x).

## Package Manager & Tooling

- Uses **pnpm** (`pnpm-lock.yaml`, `pnpm-workspace.yaml`) — do not use `npm install`.
- Build tool: `@vladmandic/build` driven by `build.js` (production pipeline) and `.build.json` (profiles/targets). Bundler is esbuild under the hood.
- Lint: ESLint 8 with airbnb-base + `@typescript-eslint` strict/recommended sets (config: `.eslintrc.json`, plus `src/types/.eslintrc.json` copied at build). Note many strict rules are intentionally disabled — follow the existing code style rather than re-enabling rules.

## Commands

| Task | Command |
| --- | --- |
| Production build (clean → compile → typings → typedoc → lint → changelog) | `npm run build` (i.e. `rimraf test/build.log && node build.js`) |
| Dev server + watch | `npm run dev` → serve at `https://localhost:10031` (dev profile in `.build.json`) |
| Clean build outputs | `npm run clean` |
| Lint everything | `npm run lint` (eslint over `*.json *.js src demo test models wiki`) |
| Node test suite | `npm test` (`node --no-warnings --unhandled-rejections=strict --trace-uncaught test/node.js`) |
| Node demo | `npm start` (`node --no-warnings demo/nodejs/node.js`) |
| Full lint manually | `npx eslint src demo test *.js` |

Build log is written to `test/build.log`.

## Build Details

- `.build.json` defines profiles: `production`, `development` (serve+watch+compile), `serve`, `clean`. `clean` wipes `dist/*`, `types/*`, `typedoc/*`.
- Build targets bundle `src/human.ts` for multiple flavors, all into `dist/`:
  - Node CJS: `human.node.js` (CPU), `human.node-gpu.js` (CUDA), `human.node-wasm.js`
  - Browser ESM: `human.esm.js` (bundled tfjs), `human.esm-nobundle.js`, `human.js` (IIFE script)
  - tfjs re-export bundles: `dist/tfjs.*.js` from `tfjs/tf-*.ts`
- `build.js` additionally: patches/copies tfjs typedefs into `types/`, runs `@microsoft/api-extractor` (`.api-extractor.json`) to roll up `types/human.d.ts`, writes `.d.ts` re-export shims into `dist/`, and analyzes model sizes into `models/models.json` (also looks in sibling repos like `../human-models` if present).
- Generated folders `dist/`, `types/`, `typedoc/` are **do not commit** — they are rebuilt during build (see CONTRIBUTING).
- `wiki/` is a **git submodule** (`vladmandic/human.wiki.git`) — handle with care.

## Source Layout

- `src/` — TypeScript library source, one folder per processing stage:
  - `human.ts` — main `Human` class; `exports.ts` — public exports; `config.ts` — global config; `result.ts` — result types; `models.ts`, `sample.ts`, `warmup.ts`
  - `face/`, `body/`, `hand/`, `object/`, `gesture/`, `segmentation/`, `tracker/`, `image/`, `draw/`, `tfjs/`, `util/`, `types/`
- `tfjs/` — tfjs backend entry points (`tf-browser.ts`, `tf-node.ts`, `tf-node-gpu.ts`, `tf-node-wasm.ts`, `tf-version.ts`) used as bundle inputs.
- `models/` — model config JSONs (`models.json` is generated with weight sizes).
- `demo/` — self-contained browser demos (`demo/index.html` main app, `demo/typescript` simple demo) and Node demos in `demo/nodejs/`.
- `samples/` — live examples gallery.
- `test/` — Node/browser test harness (`test/node.js` runner, `test-browser-*.html|js`, backend tests); `tmp/` — scratch.
- `types/` — generated public typings (`human.d.ts` is the npm `types` entry).
- `typedoc/` — generated API docs.

## Code Conventions

- TypeScript strict-ish `tsconfig.json`: strict null checks, no unused locals/params, no implicit returns/override, exact optional property types; but `noImplicitAny: false`. Keep to that middle ground.
- 2-space indentation; `max-len` is set to 275 chars (effectively unenforced) — existing code uses long single lines; match local style.
- Many airbnb/tseslint rules are disabled in `.eslintrc.json` (`no-plusplus`, `no-bitwise`, `no-continue`, etc.) — the existing terse numeric-loop style is intentional.
- Public API changes must flow through `src/exports.ts` so api-extractor emits them into `types/human.d.ts`.
- `tfjs-webgpu` is pinned to exact `4.22.0` while other tfjs packages use `^4.22.0` — don't "fix" the pin casually.

## Notes / Gotchas

- Always run `npm run lint` after changes (per CONTRIBUTING); test with `npm run dev` (browser at `https://localhost:10031`) and `node test/test-node.js` or `npm test` for Node.
- The dev server uses self-signed TLS certs from `node_modules/@vladmandic/build/cert/` (from `.build.json` serve profile).
- `pnpm-workspace.yaml` has `allowBuilds` placeholders for native builds (`@tensorflow/tfjs-node`, `canvas`, `esbuild`, `core-js`) that must be set to true/false.
- `CHANGELOG.md` and `TODO.md` are maintained in-repo; production build appends to `CHANGELOG.md`.
- Repo memory/other docs: `CONTRIBUTING`, `CODE_OF_CONDUCT`, `SECURITY.md`, and `wiki/` submodule contain deeper docs (Build-Process, Config, Result, Usage).