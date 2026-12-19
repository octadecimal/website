# Repository instructions

## Plans

Start with [the planning index](docs/plans.md), then read only the plans the
task needs and their dependencies. Plans live in `docs/plans/`, one file per
plan.

Run the plan tools through the pinned script in `package.json`:

- Validate plans and index: `npm run upshot -- plans check`
- List slice states: `npm run upshot -- plans status`
- List ready slices: `npm run upshot -- plans ready`

Keep the pinned commit SHA only in `package.json`'s `"upshot"` script; never
copy the SHA into other files.

## Commands

### Current baseline (React + Vite, before `personal-website/1` merges)

- Dev server: `npm run dev`
- Preview built output: `npm run preview`
- Fast check: `npm run typecheck`
- Full local checks: `npm run typecheck` then `npm run build`, plus `npm run upshot -- plans check`

### Astro stack (once `personal-website/1` merges)

- Dev server: `npm run dev`
- Preview built `dist/`: `npm run preview`
- Fast checks (before each draft push): `npm run check` and `npm run test:unit`
- Full local checks (before marking a PR ready): `npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`, and `npm run upshot -- plans check`
- Targeted E2E suites by area:
  - Shell & sticky header: `npx playwright test tests/e2e/shell.spec.ts`
  - Home page: `npx playwright test tests/e2e/home.spec.ts`
  - Project dossiers: `npx playwright test tests/e2e/projects.spec.ts`
  - About page & `/archive/` redirect config: `npx playwright test tests/e2e/secondary-pages.spec.ts`
  - Full 10-route integration audit: `npx playwright test tests/e2e/site-audit.spec.ts`

## Branches and pull requests

- Branch names carry no personal prefix: use `plan-<subject>`, `<plan>-<id>`,
  and `build-<plan>`.
- There is no merge queue, and `main` currently has **no GitHub branch
  protection or ruleset configured**. Before merging any pull request via
  `gh pr merge`, verify on the current head that `Plans check`
  (`.github/workflows/plans-check.yml`)—and, once `personal-website/1` merges,
  the site verification workflow (`.github/workflows/ci.yml`)—have passed and
  that the slice's merge policy is satisfied. If branch protection is enabled
  later, never bypass it.
- Cloudflare Pages connection and `octadecimal.com` DNS cutover are manual
  launch steps outside pull requests and CI.

## Shared files and parallel slice boundaries

- Foundation and site-wide files (`package.json`, `package-lock.json`,
  `astro.config.mjs`, `vitest.config.ts`, `playwright.config.ts`,
  `src/layouts/BaseLayout.astro`, `src/styles/tokens.css`,
  `src/styles/index-rows.css`, `src/lib/commands.ts`,
  `src/lib/project-schema.ts`, `src/scripts/shell.ts`, `src/content.config.ts`,
  `src/content/projects/*.md`, `src/data/site.ts`,
  `src/components/ProjectSchematic.astro`) are shared surfaces owned by the
  foundation (`personal-website/1`) or integration (`personal-website/5`)
  slices.
- Parallel page slices (`personal-website/2`, `personal-website/3`,
  `personal-website/4`) own disjoint routes, page-scoped components/scripts,
  and separate Playwright spec files (`home.spec.ts`, `projects.spec.ts`,
  `secondary-pages.spec.ts`) so they do not conflict.

## Slice rules

- Every slice includes the automated unit and/or Playwright E2E checks listed in
  its `Verify` section and keeps `npm run upshot -- plans check` passing.
- Never introduce runtime image hotlinks to `raw.githubusercontent.com`; bundle
  local assets under `src/assets/projects/` and optimize them at build time with
  Astro `<Image />`.
