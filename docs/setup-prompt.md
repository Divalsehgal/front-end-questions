# Prompt: set up a monorepo like FE Grind

Copy everything below the line into the other project. Replace `<name>`, `<org>`, `<repo>`, `<site-url>` and the package list with your own.

---

Set up this repository with the tooling, quality gates, tests, SonarCloud and SEO described below. Use the smallest config that does each job, comment only the non-obvious "why", and make every gate pass before you finish.

## 1. Monorepo layout

- npm workspaces (`apps/*`, `packages/*`), `"type": "module"`, Node 22, Turborepo 2.
- Packages are scoped `@<name>/*`, `private: true`, and ship **TypeScript source** (no build step): each `package.json` has an `exports` map pointing at `./src/*.ts`, and the Next app lists them in `transpilePackages`.
- Reference split (adapt to the new project):
  - `apps/web`: Next.js app (routes, metadata, screens, state).
  - `packages/ui`: design system (tokens in `styles.css`, primitives, `messages/en.json`). Depends on no domain package.
  - `packages/content`: typed data + a `generate` script that writes `src/generated/**`.
  - `packages/runtime`: code sandbox (Web Worker in browser, `node/*` mirrors for CI).
  - `packages/dsa`: domain package with its own data and scripts.
- `tsconfig.base.json` holds shared strict options; one `tsconfig.json` per workspace (plus `tsconfig.test.json` in the app).
- `turbo.json` tasks: `generate` (outputs `src/generated/**`), `dev` (persistent, no cache, depends on `^generate generate`), `build` (lists build env vars such as `SITE_URL`, `GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_GTM_ID`, `VERCEL_*`; outputs `.next/**` minus cache), `typecheck`, `lint`, `test`, `test:coverage` (outputs `coverage/**`), `check:contrast`.
- Root scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `test:coverage`, `lint:styles`, `format`, `format:check`, `lint:root`, and `check` = `turbo run typecheck lint test check:contrast && lint:root && lint:styles`.

## 2. App (Next.js)

- Next 16, React 19, React Compiler (`reactCompiler: true`), `cacheComponents: true`, `partialPrefetching: true`, `trailingSlash: true`, `poweredByHeader: false`, `reactStrictMode: true`.
- Tailwind v4 via `@tailwindcss/postcss`; design tokens only in `packages/ui/src/styles.css`.
- `SITE_URL` is read once in `next.config.ts`; `basePath` derives from its pathname and is exposed as `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_BASE_PATH`.
- i18n with `next-intl`: `src/i18n/{routing,request,navigation}.ts`, all routes under `app/[locale]/`, all UI text in `messages/<locale>.json` (no hard-coded strings), a `[...rest]` catch-all for 404s. Content can have per-locale overrides with English fallback.
- `zod` at trust boundaries (user input, stored state).

## 3. Code quality

- **ESLint 9 flat config** (`eslint.config.js`): `@eslint/js` recommended, `typescript-eslint` strict + stylistic, `react`, `react-hooks`, `jsx-a11y`, `import-x` (with TS resolver over every workspace tsconfig), `unicorn`, `regexp`, `@vitest/eslint-plugin`, `eslint-config-prettier` last.
  - Key rules: `no-explicit-any` error, `consistent-type-imports` (inline), unused vars ignore `^_`, `eqeqeq smart`, `no-console` (allow warn/error), `require-await`, `no-floating-promises` (typed, src only), `react/no-array-index-key`, `react/jsx-key`, import order/no-duplicates.
  - Sonar-mirroring rules so Sonar stays clean: `unicorn/prefer-number-properties`, `prefer-string-replace-all`, `prefer-code-point`, `prefer-at`, `prefer-string-raw`, `no-new-array`, `new-for-builtins`; `regexp/no-super-linear-backtracking` and `no-super-linear-move`; `vitest/prefer-to-have-length` (S5906), `vitest/expect-expect`.
  - Size limits: `max-lines` 250 (error), `max-lines-per-function` 80, `complexity` 15, `max-depth` 4 (warn). Turn function length off in tests.
  - Ignore `.next`, `coverage`, `.turbo`, `src/generated/**` and any verbatim content fixtures.
- **Stylelint 17**: `stylelint-config-standard-scss` + `stylelint-config-recess-order`; `color-no-hex` everywhere except the token file, `declaration-no-important`, `max-nesting-depth` 3, camelCase classes in `*.module.(s)css`, Tailwind v4 at-rules allowed.
- **Prettier**: `singleQuote`, `printWidth: 160`, `trailingComma: "all"`.
- **Contrast check**: `packages/ui/scripts/check-contrast.js` fails if any token text/background pair is under WCAG AA. Run as `check:contrast`.

## 4. Git hooks (Husky 9 + lint-staged + commitlint)

- `commit-msg`: `commitlint` with `@commitlint/config-conventional`, `header-max-length` 120.
- `pre-commit`: `node scripts/check-file-size.js` (no staged file under `*/src/` over 250 lines, generated and fixture folders exempt), then `npx lint-staged`, `npm run typecheck`, `npm test`.
- `lint-staged`: ts/tsx/js → `eslint --fix` + `prettier --write`; css/scss → `stylelint --fix` + prettier; md/json → prettier.
- `post-commit` (informational, never fails): prints the commit's short stat and warns when `src/` changed without a `*.test.*` file.

## 5. Tests (Vitest 3)

- One shared `vitest.shared.ts` at the root exporting `workspaceConfig({ node, dom, coverage })`; every workspace's `vitest.config.ts` is just a call to it.
  - Two projects: `node` runs `src/**/*.test.ts`, `dom` (jsdom) runs `src/**/*.test.tsx`. A `.test.ts` file can opt into jsdom with `// @vitest-environment jsdom`.
  - `esbuild: { jsx: 'automatic' }` (no React plugin), `testTimeout: 30_000`, `passWithNoTests: true`.
  - Coverage: v8, reporters `text-summary` + `lcov`, always exclude tests and `index.ts` barrels, thresholds **lines 90, statements 90, functions 90, branches 85**.
- Testing Library (`react`, `dom`, `user-event`, `jest-dom`), `fake-indexeddb` for storage, a memory router mock for `next/navigation` in `src/test/next.ts`.
- App coverage excludes `src/app/**` (thin route wiring), `src/test/**`, `src/generated/**`, `src/assets/**`.
- Content gate test: every solution fixture must pass its tests, every starter must fail, every output snippet must run.
- Post-build check (`apps/web/scripts/check-build.mjs`, run as `postbuild`): every public prerendered page has its `<h1>` inline in the static HTML and no streamed Suspense `<template id="B:">`; fail under a minimum page count. Skip on Vercel (CI runs it).

## 6. CI (GitHub Actions, `.github/workflows/ci.yml`)

One `verify` job on push to `main`, PRs and manual dispatch; cancel in-progress runs for PRs.

1. `actions/checkout@v5` with `fetch-depth: 0` (Sonar needs history; sitemap `lastmod` comes from git dates).
2. `actions/setup-node@v5`, Node 22, npm cache, `npm ci`.
3. Generated files are current (e.g. `npm run architecture:check`).
4. `npx turbo run typecheck lint check:contrast test:coverage`.
5. `npm run lint:root`, `npm run lint:styles`, `npm run format:check`.
6. `npx turbo run build` (full prerender, sitemap, robots).
7. `SonarSource/sonarqube-scan-action@v6`, only `if: env.SONAR_TOKEN != ''` so forks and Dependabot skip instead of failing.

Env: `SONAR_TOKEN` secret, optional `TURBO_TOKEN` secret + `TURBO_TEAM` var for remote cache. Deploys go through Vercel's Git integration; protect `main` with the `verify` check.

## 7. SonarCloud

- `sonar-project.properties` (CI analysis) **and** `.sonarcloud.properties` (automatic analysis) kept in sync. Turn **Automatic Analysis OFF** in SonarCloud or the CI scan exits with code 3.
- `sonar.organization=<org>`, `sonar.projectKey=<org>_<repo>`.
- `sonar.sources` = app src + scripts + packages; `sonar.tests` + `sonar.test.inclusions` = `**/*.test.ts(x)` and test setup folders; the same paths in `sonar.exclusions` so tests are analysed as tests only.
- Exclude verbatim content fixtures and `src/generated/**` from analysis; content data from `sonar.cpd.exclusions`.
- `sonar.coverage.exclusions` mirrors the Vitest coverage excludes (route files, barrels, build scripts, worker entry).
- `sonar.javascript.lcov.reportPaths` lists every workspace's `coverage/lcov.info`.
- Use `// NOSONAR` only with a one-line reason (e.g. fixed-argv `execFileSync('git', …)` in a local hook).

## 8. SEO (`apps/web/src/seo/`, one barrel `index.ts`)

- `site.ts`: `SITE_URL` (from env, always trailing `/`), `SITE_NAME`, `SITE_ALT_NAMES`, `AUTHOR`, `AUTHOR_PROFILES`, `REPO_URL`, `OG_IMAGE`, `SITE_DESCRIPTION`, `NOINDEX_ROUTES` (progress/settings pages), `normalizePath`, `absoluteUrl`, `isNoindex`. Avoid quadratic regexes (trim slashes with a loop).
- `meta.ts`: `pageTitle` / `metaDescription` with `TITLE_MAX` and `DESCRIPTION_MAX`, sentence-case titles, brand name appended; `pageMeta` builds one `PageMeta`.
- `head.tsx`: `toMetadata(meta)` → Next `Metadata` (canonical, Open Graph, Twitter card, robots), and a `<JsonLd>` component.
- `jsonld.ts`: schema.org `WebSite` + `Organization` (with `sameAs` author profiles) on home, `AboutPage`, `BreadcrumbList`, a collection per section, a per-item schema (e.g. `Quiz` / `LearningResource`), `datePublished` / `dateModified` from git; `serializeJsonLd` escapes `<` so JSON-LD cannot break out of the script tag.
- `faq.ts`: site and per-section FAQ → `FAQPage` schema.
- `locales.ts`: `pageLocales` (a page counts as translated only if its content has a translation), `languageAlternates` (hreflang + `x-default`), `localizeMeta` (canonical points at English where untranslated), `ogLocale`.
- `sitemap.ts`: sitemap index at `/sitemap.xml` plus one file per section under `/sitemaps/<name>.xml`, `<lastmod>` from git dates, noindex routes left out; `prerenderPaths()`; `robotsTxt()` pointing at the index.
- `llms.ts`: `/llms.txt` (site map for AI agents) and `/llms-full.txt` (full text), served as static route handlers.
- `text.ts`: `escapeHtml`, `stripMarkdown`, `truncate` for descriptions.
- Build env: `GOOGLE_SITE_VERIFICATION` for Search Console, `NEXT_PUBLIC_GTM_ID` for analytics.
- Every public page is fully prerendered with its `<h1>` in the static HTML (enforced by the post-build check).
- Tests for each module: `meta`, `head`, `jsonld`, `sitemap`, `locales`, `llms`, `text`, plus `ssr` / `hydration` tests that render pages and check the head and markup.

## 9. Done means

`npm run check`, `npm run format:check` and `npm run build` pass locally; CI is green; SonarCloud quality gate passes with coverage above the thresholds.
