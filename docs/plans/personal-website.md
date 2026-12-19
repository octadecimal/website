# Personal Website

**Status:** proposed

Proposed on Dec 18, 2026. No slices are authorized yet.

[Planning index](../plans.md)

**Goal** Visitors to `octadecimal.com` land on a fast, static Astro terminal-dossier personal project site for Dylan Heyes—with a scannable 6-project home index, dedicated crawlable project dossiers, archive and about pages, cross-links to the separate résumé site at `dylanheyes.com`, and automated CI verification ready for Cloudflare Pages hosting.

## Why

The current baseline in `octadecimal/website` (`origin/main` at `cbe70b0`) is a client-rendered React + Vite + Tailwind single-page application that has several structural problems for a personal showcase site:

- **No static HTML or real per-project URLs:** All projects, archive, and bio views live behind client-side state and query parameters (`?project=<slug>`, `?section=archive|about`), so crawlers and social link previews receive an empty root shell instead of per-page metadata.
- **Unreliable external image hotlinks:** Project media loads full-size PNGs directly from `raw.githubusercontent.com` at runtime with no build-time optimization, responsive sizing, or local fallback, and Bloom currently displays a mostly empty test-room workbench shell.
- **Broken deployment pipeline:** `.github/workflows/deploy.yml` targets GitHub Pages on Node 22 and currently fails with a Pages API 404, leaving the repo without working automated verification.
- **Unnecessary client runtime overhead:** A static personal dossier site does not need React or a utility-CSS build pipeline; scoped CSS with design tokens and small vanilla TypeScript islands deliver instant static HTML with progressive enhancement.

## Decisions

1. **Split site role:** `octadecimal.com` is the terminal-style personal project showcase; `dylanheyes.com` stays the separate printable résumé site unchanged, and the two sites cross-link (user, Dec 18, 2026).
2. **Intro-first home screen:** The landing route (`/`) opens with a short bio, a prominent résumé link, and all six projects visible at a glance (user, Dec 18, 2026).
3. **Home page — Dossier Index (`home@3`):** Use the Dossier Index layout with a shrinking sticky header (`72px -> 52px` desktop, `98px` two-row `-> 52px` single-row mobile, zero layout shift via a fixed outer sticky slot); scrolling past `Dylan Heyes` reveals `/ Dylan Heyes` (desktop) or `Dylan Heyes` (mobile) in the sticky bar with click-to-top; header theme switcher (`t`, `phosphor` / `slate` / `paper`); bordered `Résumé ↗` CTA; numbered 6-row index with domain tags and a sticky Dossier Peek card on desktop; compact right-aligned thumbnails on mobile; and an integrated `/` terminal command bar (user, Dec 18, 2026).
4. **Static Astro framework:** Rebuild as a static Astro site with zero React by default, using idiomatic Astro components and small vanilla TypeScript scripts for interactive islands (theme, shrinking sticky header, command prompt, keyboard shortcuts, media viewer/lightbox, archive filter) (user, Dec 18, 2026).
5. **Project page — Editorial Dossier (`project@1` Variant A):** Dedicated `/projects/<slug>` pages with a full-width framed visual stage (tabs for screenshots + `architecture.svg`, click-to-zoom lightbox with `Esc`/backdrop close, caption), a 2-column body below (overview, architecture layers, highlights on the left; sticky spec/language/stack rail on the right), a cyclic prev/next project pager, and the shared shrinking sticky header transitioning to `/ <Project Name>` (user, Dec 18, 2026).
6. **Local optimized media and vector schematics:** Bundle existing real screenshots locally in `src/assets/projects/` (Folkstead 3, Upshot 3, Bay Window Daybed 2) and optimize at build time with Astro `<Image />` (`astro:assets` -> WebP, responsive widths, and local `og:image`); use clean vector schematics (`architecture.svg`) for Emotiona, Virtue Crew, and Bloom (replacing Bloom's mostly empty workbench shell) until real screenshots are added later (user, Dec 18, 2026).
7. **Secondary pages (`/archive` and `/about`):** Keep `/archive` (7-repo index matching Home's row style plus a lightweight domain filter: `all`, `games`, `frameworks`, `libraries`) and `/about` (`$ man dylan-heyes` craft, focus areas, core stack, and links, handing off to `dylanheyes.com` for work history, patent details, and PDF/DOCX résumé without duplicating résumé content), both using `BaseLayout.astro` (user, Dec 18, 2026).
8. **Content Collections, scoped CSS, and automated verification:** Store the 6 projects in Astro Content Collections (`src/content/projects/*.md` with a `src/content.config.ts` Zod schema validating frontmatter and `image()` local assets) alongside typed `src/data/site.ts` for profile and archive data; style with scoped `<style>` blocks and `src/styles/tokens.css` (dropping Tailwind and React); run Node 24 CI covering `astro check`, `astro build`, Vitest (command parser + content/data invariants), and Playwright E2E smoke tests over the built `dist/` output (user, Dec 18, 2026).
9. **Cloudflare Pages hosting and verification CI:** Configure Astro for Cloudflare Pages (`site: 'https://octadecimal.com'`, root `/` paths) and replace the failing GitHub Pages `.github/workflows/deploy.yml` with a Node 24 GitHub Actions verification workflow (`astro check`, `astro build`, Vitest, Playwright); Cloudflare Pages project connection and `octadecimal.com` DNS cutover remain manual post-build launch gates outside automated pull requests (user, Dec 18, 2026).

## Slices

**Parallel execution & shared-surface ownership:** Slice 1 establishes the Astro project, shared layout shell, tokens, content collections, local assets, reusable schematic component, and CI pipeline. Once Slice 1 merges, **Slices 2, 3, and 4 have zero overlapping source or test files and can run in parallel** (each owns its own routes, page scripts, and Playwright spec file). Slice 5 runs after Slices 2, 3, and 4 merge to verify the complete 9-route site, SEO/OG artifacts, and launch runbook.

### Slice 1: Astro foundation, shared shell, content schema, assets & CI

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/1 (d1943de7f2310301f2e13a0db8fdea686e408c75) on Dec 18, 2026.

**Outcome** The repository builds as a static Astro 5+ site on Node 24 with all shared design tokens, self-hosted fonts, `BaseLayout.astro`, the command parser, Content Collections for all 6 projects with locally bundled screenshots, `ProjectSchematic.astro`, Vitest unit tests, Playwright shell smoke tests, and a green Node 24 verification CI workflow replacing the broken GitHub Pages deploy workflow.

**Changes for members** Replaces the React/Vite/Tailwind SPA baseline with the static Astro foundation and shared terminal-dossier shell (`octadecimal:~` sticky shrinking header, 3-theme switcher, `/` command prompt). Full Home, Project, Archive, and About views land in Slices 2–4.

The slice covers:

- Replacing React, Vite, and Tailwind dependencies and files (`index.html`, `vite.config.ts`, old `src/*.tsx` / `src/index.css`) with Astro 5+ (`astro.config.mjs` with `site: 'https://octadecimal.com'`, `trailingSlash: 'always'`, and `build: { format: 'directory' }` so Astro static output, `@astrojs/sitemap`, `astro preview`, and Cloudflare Pages share one canonical trailing-slash URL convention with zero internal redirects), TypeScript strict config, Vitest, Playwright, and self-hosted `@fontsource/jetbrains-mono` + `@fontsource/inter`. Define `package.json` scripts `dev` (`astro dev`), `check` (`astro check`), `build` (`astro build`), `preview` (`astro preview`), `test:unit` (`vitest run`), and `test:e2e` (`playwright test`) while keeping `"upshot"` untouched (Decisions 4, 8, 9).
- Creating `src/styles/tokens.css` and `src/styles/index-rows.css` using the exact contrast-tuned palette values and terminal row primitives from the approved retained mockups (`mockups/personal-website/2.html` and `mockups/personal-website/3.html`—NOT the legacy values in `src/types/theme.ts`), including `--bg`, `--bg-stuck`, `--surface`, `--surface-alt`, `--line`, `--line-strong`, `--text`, `--strong`, `--muted`, `--dim`, `--primary`, `--on`, `--accent`, `--soft`, `--soft-strong`, `--accent-soft`, and `--shadow-stuck` across `phosphor`, `slate`, and `paper`, focus-visible ring (`2px solid var(--accent)`), `prefers-reduced-motion` guards, and shared `.d-rows` styling consumed by both Slice 2 (Home) and Slice 4 (`/archive`) (Decisions 3, 5, 7, 8).
- Building `src/layouts/BaseLayout.astro` and `src/scripts/shell.ts` matching the approved header, prompt, and footer chrome in `mockups/personal-website/2.html` and `mockups/personal-website/3.html` (excluding prototype `.review`/`.runway` chrome) with:
  - No-FOUC inline theme initialization script reading `localStorage` (`octadecimal-theme`) inside a safe `try/catch` before first paint.
  - Shared `<head>` metadata (`<title>`, `<meta name="description">`, trailing-slash canonical URL resolved against `Astro.site`, Open Graph and Twitter tags with `og:image` resolved to an absolute `https://octadecimal.com/...` URL via `Astro.site`, falling back to a committed static `public/og-default.png` 1200×630 card, plus inline SVG terminal favicon).
  - Fixed-height outer `.d-header-wrap` shrinking sticky header (`72px -> 52px` desktop; `98px` two-row `-> 52px` single-row mobile via standard `@media (max-width: 820px)` rules, zero layout shift) that watches `#hero-name` (degrading cleanly as a no-op if a route omits `#hero-name`) and reveals `/ <stuckLabel>` (desktop) or `<stuckLabel>` (mobile) with click-to-top, nav links (`/`, `/archive/`, `/about/`) with `aria-current="page"`, and header theme toggle (`t` key + button synced with `aria-label`) (Decision 3).
  - Integrated `/` terminal command prompt + inline `role="status"` feedback region + site footer (`7 older repositories live in the archive.` linking to `/archive/` and `source: octadecimal/website ↗`).
  - Props interface (`title`, `description`, `activeNav?`, `stuckLabel`, `promptPlaceholder?`, `ogImage?`, `ogType?`) so Slices 2–5 never need to edit `BaseLayout.astro`.
- Implementing pure, testable `src/lib/commands.ts` returning typed discriminated actions with explicit outcomes:
  - `<project>` or `cat <project>` -> navigate to `/projects/<slug>/`
  - `open <project>` -> open that project's `githubUrl` in a new tab (`noopener,noreferrer`) and print status feedback (preserving baseline `TerminalSite.tsx` behavior); `open github` opens `https://github.com/octadecimal`
  - `ls` or `projects` -> stay on the current page and print all 6 project slugs inline in `role="status"`
  - `home` / `cd` / `cd ~` / `..` -> navigate to `/`
  - `archive` -> navigate to `/archive/`
  - `about` / `whoami` / `man dylan-heyes` -> navigate to `/about/`
  - `resume` -> navigate to `https://www.dylanheyes.com`
  - `theme` (no arg) -> cycle `phosphor -> slate -> paper -> phosphor`; `theme <valid>` -> set theme; `theme <invalid>` -> inline error listing valid themes
  - `help` / `?` -> print available commands inline; unknown commands -> helpful inline error in `role="status"` (Decisions 1, 3, 8).
- Downloading and committing the 8 verified real screenshots locally into `src/assets/projects/` from the current baseline paths (`folkstead/folkstead` `master`: `docs/assets/readme/{meetup,communities,dashboard}.png` -> `folkstead-*.png`; `octadecimal/upshot` `main`: `assets/readme/{atlas-project,atlas-board,capacity}.png` -> `upshot-*.png`; `octadecimal/ww-daybed` `main`: `docs/images/{v4-finished,v4-framing}.png` -> `ww-daybed-*.png`) so builds never depend on `raw.githubusercontent.com` at runtime; Bloom intentionally omits `reference-workbench.png` (Decision 6).
- Defining the shared Zod frontmatter schema in `src/lib/project-schema.ts` and wiring it into `src/content.config.ts` (Astro Content Layer `glob` loader swapping in Astro's `image()` validator for `media[].src`) and authoring all 6 project Markdown files in `src/content/projects/*.md` (`folkstead.md`, `upshot.md`, `emotiona.md`, `bloom.md`, `virtue-crew.md`, `ww-daybed.md`). Include both full dossier fields and the concise Home index/peek fields used by `home@3` (`categorySlug`: `platforms` | `devtools` | `games-math` | `craft`, `homeTagline`, `homeSummary`, `homeStack`, `peekCaption`, and optional `media[].objectPosition` such as `center` for `ww-daybed` and `left top` for `upshot`), plus typed `src/data/site.ts` for profile metadata, cross-links (`dylanheyes.com`, GitHub, LinkedIn), and all 7 archive repos so Slices 2–4 never need to edit the schema or content files (Decisions 1, 3, 6, 7, 8).
- Creating reusable `src/components/ProjectSchematic.astro` supporting both `variant="architecture"` (3-layer `architecture.svg` flow diagram) and `variant="card"` (compact 16:10 theme-aware conceptual artwork for Home peek and mobile thumbnails on Emotiona, Virtue Crew, and Bloom) so Slices 2 and 3 consume it without edits (Decisions 5, 6).
- Providing a minimal placeholder `src/pages/index.astro` containing `<h1 id="hero-name">Dylan Heyes</h1>` and sufficient scroll content so `astro build` and shell smoke tests pass cleanly before Slice 2 replaces `index.astro`.
- Adding Vitest unit tests (`tests/unit/commands.test.ts`, `tests/unit/content.test.ts`) where `tests/unit/content.test.ts` parses `src/content/projects/*.md` directly from disk through the shared `src/lib/project-schema.ts` Zod schema (instead of relying on Astro's virtual `astro:content` runtime inside Vitest) and checks on-disk file existence for every `media[].src`, exact project/screenshot/archive counts, language share totals, and zero `raw.githubusercontent.com` references—while `astro check` + `astro build` prove Astro's Content Layer and `image()` optimization end-to-end.
- Adding Playwright setup (`playwright.config.ts`) serving built `dist/` via `astro preview` with `reuseExistingServer: false` and a dynamically selected free localhost port (or `PLAYWRIGHT_PORT` override) so parallel slice worktrees on one machine never collide on Astro's default port or cross-serve another worktree's `dist/`. Include `tests/e2e/shell.spec.ts` testing invariants that remain valid after Slice 2 lands (theme toggle via button and `t` key with reload persistence, `/` prompt focus, sticky header `.stuck` shrink on scroll with zero layout shift).
- Removing `.github/workflows/deploy.yml` and adding `.github/workflows/ci.yml` on Node 24 running `astro check`, Vitest, `astro build`, and Playwright against `dist/` on `push` to `main` and `pull_request` (Decisions 8, 9). Updating `.gitignore` for `.astro/`, `playwright-report/`, and `test-results/`.

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` all pass locally and in `.github/workflows/ci.yml`; `tests/unit/content.test.ts` proves all 6 Markdown project files pass the shared Zod schema with on-disk asset verification, exact screenshot counts (Folkstead 3, Upshot 3, Emotiona 0, Bloom 0, Virtue Crew 0, Bay Window Daybed 2), and zero `raw.githubusercontent.com` references, while `astro check` + `astro build` prove Astro Content Layer + `image()` compilation; `npm run upshot -- plans check` exits 0.

### Slice 2: Home page — Dossier Index

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 1

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/1 (d1943de7f2310301f2e13a0db8fdea686e408c75) on Dec 18, 2026.

Mockup: [Home — Dossier Index](mockups/personal-website/2.html)

**Outcome** Visiting `/` delivers the approved Dossier Index landing page with the `$ whoami` hero, prominent `Résumé ↗` CTA to `dylanheyes.com`, numbered 6-row project index, desktop sticky Dossier Peek card with keyboard navigation, and compact mobile thumbnails.

**Changes for members** Visitors landing on `octadecimal.com` see the complete intro-first terminal dossier home page instead of the Slice 1 placeholder, with instant hover/focus/keyboard project previews and direct links to every project dossier and `dylanheyes.com`.

The slice covers:

- Replacing `src/pages/index.astro` with the approved `home@3` Dossier Index layout (excluding prototype-only `.review` bar and `.runway` chrome), owning `src/pages/index.astro`, `src/components/home/*`, `src/scripts/home-index.ts`, and `tests/e2e/home.spec.ts` exclusively (Decisions 2, 3, 4).
- Rendering the `$ whoami` hero (`<h1 id="hero-name">Dylan Heyes</h1>`, concise bio lead, bordered primary `Résumé ↗` CTA to `https://www.dylanheyes.com`, `GitHub ↗`, `LinkedIn ↗`) and `$ ls projects` bar with desktop key hints (`j/k preview`, `1–6 jump`, `/ command`) (Decisions 1, 2, 3).
- Rendering the 6-row project index from the `projects` Content Collection (`01`–`06`) using Slice 1's shared `src/styles/index-rows.css` row primitives and Home fields (`categorySlug`, `homeTagline`, `homeSummary`, `homeStack`, `peekCaption`, `media[].objectPosition`), with real `<a href="/projects/<slug>/">` trailing-slash links so navigation works without JavaScript (Decisions 3, 8).
- Rendering the sticky right-hand Dossier Peek panel on desktop (`$ cat projects/<slug>`, status, visual preview, caption, summary, stack chips, `Open <slug> →`, optional live link, `GitHub ↗`), defaulting cleanly to row `01` (`folkstead`). All 6 peek visuals are pre-rendered in static HTML (using build-time optimized Astro `<Image />` for Folkstead, Upshot, and Bay Window Daybed, and `ProjectSchematic` `variant="card"` for Emotiona, Virtue Crew, and Bloom—honoring Decision 6 rather than the older Bloom workbench shot in the mockup) and toggled by `src/scripts/home-index.ts` on hover, focus, `j`/`k`, `↑`/`↓`, and `1`–`6` (Decisions 3, 6).
- Rendering compact right-aligned `88×55` (`16:10`) thumbnails in each row on mobile (`<= 820px`) while hiding the desktop peek panel, and confirming the sticky header shrinks and transitions to `/ Dylan Heyes` (desktop) or `Dylan Heyes` (mobile) when scrolling past `#hero-name` (Decision 3).
- Adding `tests/e2e/home.spec.ts` covering all 6 project links, `Résumé ↗` link to `dylanheyes.com`, desktop hover/focus/`j`/`k`/`1`–`6` peek switching, Bloom/Emotiona/Virtue Crew rendering vector schematics (no broken images), mobile compact thumbnail layout at `390×844`, and sticky header scroll handoff.

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` (including both `shell.spec.ts` and `home.spec.ts`) pass with zero broken images or horizontal overflow at `1280×800` and `390×844`; `npm run upshot -- plans check` exits 0.

### Slice 3: Project dossier pages (`/projects/[slug]`)

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 1

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/1 (d1943de7f2310301f2e13a0db8fdea686e408c75) on Dec 18, 2026.

Mockup: [Project — Editorial Dossier](mockups/personal-website/3.html)

**Outcome** Every project has a statically generated Editorial Dossier page at `/projects/<slug>` with build-optimized media tabs, `architecture.svg`, an accessible zoom lightbox, 1-click `$ git clone` copy, 2-column architecture/highlights and sticky spec rail, cyclic prev/next navigation, and per-project SEO/OG metadata.

**Changes for members** All six projects (`folkstead`, `upshot`, `emotiona`, `bloom`, `virtue-crew`, `ww-daybed`) gain permanent, shareable `/projects/<slug>` URLs with rich project visuals, technical specs, and social preview metadata.

The slice covers:

- Implementing `src/pages/projects/[slug].astro` via `getStaticPaths()` from the `projects` Content Collection following **Variant A (Editorial Dossier)** of `mockups/personal-website/3.html` only (excluding Variants B/C and prototype `.review` chrome), owning `src/pages/projects/[slug].astro`, `src/components/project/*`, `src/scripts/project-dossier.ts`, and `tests/e2e/projects.spec.ts` exclusively (Decisions 4, 5, 8).
- Rendering the crumb bar (`← all projects`, `$ cat projects/<slug>/README.md`), title row (index kicker `01 / 06`, category, status badge, `<h1 id="hero-name"><name></h1>`, tagline), and action buttons (`GitHub ↗`, optional live site button such as `upshot-plugin.com ↗`, and `$ git clone` copy button with `✓ copied git clone` feedback and a safe fallback if `navigator.clipboard` is unavailable) (Decision 5).
- Building `src/components/project/ProjectMediaViewer.astro` and `src/scripts/project-dossier.ts`:
  - Full-width framed stage with `role="tablist"` tabs for each local screenshot (Folkstead 3, Upshot 3, Bay Window Daybed 2) rendered via build-optimized Astro `<Image />` plus an `architecture.svg` tab powered by `ProjectSchematic` `variant="architecture"`.
  - Emotiona, Virtue Crew, and Bloom default directly to `architecture.svg` with zero empty workbench screenshots (Decision 6).
  - Click-to-zoom trigger (`zoom ⤢` and image button) on raster screenshot tabs only (matching `mockups/personal-website/3.html` `renderMedia`/`openLightbox`—`architecture.svg` renders directly as an inline vector diagram with no zoom trigger) opening an accessible lightbox (`role="dialog"`, `aria-modal="true"`, full-size optimized image, repo/filename header, caption, dismissal via `Esc`, backdrop click, or close button, restoring focus to the opener) (Decision 5).
- Rendering the 2-column body below (`7fr / 4.2fr` desktop, stacked `<= 860px`): `$ overview`, `$ architecture` 3-layer list, and `$ highlights` on the left; sticky right-hand spec rail (`repo`, `status`, `domain`, `year`, optional `license`, `$ languages` proportional bar + percentages, `$ stack` tags) (Decision 5).
- Rendering cyclic prev/next project pager (`← previous` / `next →`) with canonical `/projects/<slug>/` trailing-slash URLs, passing project `name` to `BaseLayout.astro` `stuckLabel` for `/ <Project Name>` sticky header handoff, and setting per-project `<title>`, `<meta name="description">`, canonical URL, and `og:image` (local build-optimized hero screenshot URL for screenshot-backed projects; `public/og-default.png` for schematic-only projects) (Decisions 5, 6, 8).
- Adding `tests/e2e/projects.spec.ts` exercising all 6 routes cleanly by media type:
  - Screenshot-backed routes (`folkstead`, `upshot`, `ww-daybed`): media tab switching across screenshots and `architecture.svg`, zoom trigger present on screenshots and absent on `architecture.svg`, lightbox open + `Esc`/backdrop/close dismissal + focus restoration, and zero external image requests.
  - Schematic-only routes (`emotiona`, `bloom`, `virtue-crew`): single `architecture.svg` vector stage rendered by default with no zoom trigger and no empty workbench image.
  - All 6 routes: `$ git clone` click feedback, cyclic prev/next pager navigation, sticky header `/ <Project Name>` handoff, and mobile stacking at `390×844`.

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` (including `projects.spec.ts`) pass across all 6 `/projects/<slug>` routes with optimized local WebP/responsive assets and zero external image requests; `npm run upshot -- plans check` exits 0.

### Slice 4: Archive & About pages (`/archive`, `/about`)

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 1

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/1 (d1943de7f2310301f2e13a0db8fdea686e408c75) on Dec 18, 2026.

**Outcome** `/archive` and `/about` ship as static pages inside `BaseLayout.astro`, delivering the filterable 7-repo archive index and the `$ man dylan-heyes` craft/bio page with a clean handoff to `dylanheyes.com` for full résumé details.

**Changes for members** Visitors can browse and filter the 7 earlier public repositories at `/archive` and read Dylan's engineering craft, focus areas, core stack, and links at `/about`, with direct handoff to `dylanheyes.com` for work history and printable résumé downloads.

The slice covers:

- Implementing `src/pages/archive.astro` and `src/scripts/archive-filter.ts` (owning these files and `tests/e2e/secondary-pages.spec.ts` exclusively):
  - `$ ls -la ~/archive` kicker, `<h1 id="hero-name">Archive</h1>`, live visible repo count (`7 public repositories`), intro copy, and `aria-pressed` domain filter controls (`all`, `games`, `frameworks`, `libraries`) with `>= 44px` tap targets.
  - 7-row index consuming Slice 1's shared `src/styles/index-rows.css` row primitives (referenced from `mockups/personal-website/2.html` so `/archive/` matches Home's terminal row rhythm without cross-slice file overlap: repo name, domain badge, language indicator, description, external GitHub `↗` link), sourced from `src/data/site.ts` and fully visible when JavaScript is disabled (Decision 7).
- Implementing `src/pages/about.astro`:
  - `$ man dylan-heyes` header (`OCTADECIMAL(1) · LAS VEGAS, NV`), `<h1 id="hero-name">Dylan Heyes</h1>` + role subtitle, extended bio prose, 4 focus area cards, Core Stack chips, and Elsewhere links (`GitHub`, `LinkedIn`, `dylanheyes.com`).
  - Explicit Résumé handoff panel directing visitors to `https://www.dylanheyes.com` for full work history, patent details, and PDF/DOCX résumé downloads without duplicating résumé content (Decisions 1, 7).
- Passing `activeNav`, `stuckLabel` (`Archive` / `About`), and per-page `<title>` and `<meta name="description">` into `BaseLayout.astro` so the shrinking sticky header, theme switcher, and `/` command prompt work identically on both routes (Decisions 3, 7).
- Adding `tests/e2e/secondary-pages.spec.ts` verifying `/archive` domain filtering (`all` = 7, `games` = 3, `frameworks` = 3, `libraries` = 1) and live count updates, `/about` sections and `dylanheyes.com` handoff link, sticky header scroll handoff, and responsive layout at `1280×800` and `390×844`.

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` (including `secondary-pages.spec.ts`) pass with zero console errors or horizontal overflow; `npm run upshot -- plans check` exits 0.

### Slice 5: Site-wide integration, SEO/OG verification & launch readiness

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 2, Slice 3, Slice 4

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/1 (d1943de7f2310301f2e13a0db8fdea686e408c75) on Dec 18, 2026.

**Outcome** The complete 9-route static site is verified end-to-end across routes, themes, command-bar navigation, SEO/OG/sitemap outputs, and desktop/mobile viewports, with a terminal-styled 404 page and an updated `README.md` documenting Astro workflows and manual Cloudflare Pages launch steps.

**Changes for members** Adds sitemap, `robots.txt`, and a helpful terminal-styled 404 page, and confirms every link, image, command, theme transition, and social preview tag works cleanly across the entire site.

The slice covers:

- Adding `@astrojs/sitemap` in `astro.config.mjs` and `public/robots.txt` pointing to `https://octadecimal.com/sitemap-index.xml`, plus `src/pages/404.astro` inside `BaseLayout.astro` with a terminal not-found message and quick return to `/` (Decisions 4, 9).
- Adding `tests/e2e/site-audit.spec.ts` verifying across all 9 canonical routes (`/`, `/archive/`, `/about/`, and all 6 `/projects/<slug>/`) plus `/404`:
  - HTTP 200 on all 9 routes, zero console errors, zero uncaught page errors, zero broken internal links (and all internal links using the canonical trailing-slash convention), zero broken images (`naturalWidth > 0`), and zero network requests to `raw.githubusercontent.com` (Decisions 6, 8, 9).
  - Theme persistence across full multi-page navigation (`/` -> `/projects/upshot/` -> `/archive/` -> `/about/` -> reload) without FOUC (Decision 3).
  - `/` command bar navigation and inline feedback (`upshot`, `cat folkstead`, `open upshot`, `ls`, `archive`, `about`, `home`, `theme paper`, `help`, invalid command) across routes (Decisions 3, 8).
  - Built HTML SEO/OG and crawl checks: unique `<title>`, `<meta name="description">`, trailing-slash canonical URLs under `https://octadecimal.com/`, absolute local `og:image` URLs, `dist/robots.txt` pointing to `https://octadecimal.com/sitemap-index.xml`, `dist/sitemap-index.xml` referencing `https://octadecimal.com/sitemap-0.xml`, and `dist/sitemap-0.xml` listing all 9 canonical routes (Decisions 6, 9).
  - Desktop (`1280×800`) and mobile (`390×844`) zero horizontal overflow (`scrollWidth <= clientWidth`), shared terminal row styling consistency between `/` and `/archive/`, and `>= 44px` tap target checks on primary nav, theme toggle, and filter/tab controls (Decisions 3, 5, 7).
- Updating `README.md` to document the Astro architecture, local commands (`npm run dev`, `npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`), how to add/update project screenshots in `src/assets/projects/`, and the manual post-merge Cloudflare Pages setup + `octadecimal.com` DNS cutover checklist (Decision 9 — never automated in CI or PRs).

**Verify** Full `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` (including `site-audit.spec.ts`) pass locally and in CI; `dist/robots.txt` references `https://octadecimal.com/sitemap-index.xml`, `dist/sitemap-index.xml` references `https://octadecimal.com/sitemap-0.xml`, and `dist/sitemap-0.xml` lists all 9 canonical `https://octadecimal.com/...` routes; `npm run upshot -- plans check` exits 0.

## Considered and set aside

- **Merging into one site or building a career-led site (Decision 1):** Rejected to keep `dylanheyes.com` focused as a clean printable résumé while letting `octadecimal.com` stand on its own as a terminal-style project showcase.
- **Straight-to-project or shell-first entry (Decision 2):** Rejected because first-time visitors need immediate context (who Dylan is, link to résumé, and all six projects at a glance) without learning shell commands first.
- **Home layouts — bare-screenshot Index A, 3×2 Contact Sheet B, single-column Session C (Decision 3):** Rejected in favor of the Dossier Index (`home@3`), which balances scannable scanning, rich desktop hover/keyboard preview, and compact mobile rows.
- **Next.js static export or React + Vite prerender (Decision 4):** Rejected because both carry unnecessary React runtime and hydration complexity for a static content dossier site.
- **Project layouts — Persistent Rail B and Split Hero C (Decision 5):** Rejected in favor of Variant A (Editorial Dossier), which gives full width to the visual stage and keeps technical specs cleanly readable beside the narrative.
- **Keeping Bloom's empty workbench shot, blocking launch on manual captures, or hotlinking `raw.githubusercontent.com` (Decision 6):** Rejected because hotlinks break offline/CI reliability and unoptimized loads hurt performance, while Bloom's test-room shell was visually weaker than a crisp architecture schematic.
- **Dropping `/archive` or duplicating résumé experience in `/about` (Decision 7):** Rejected so older public work remains discoverable while avoiding résumé drift between `octadecimal.com` and `dylanheyes.com`.
- **Single `profile.ts` + Tailwind or skipping Playwright E2E (Decision 8):** Rejected because Astro Content Collections validate frontmatter and local image assets at build time, scoped CSS + tokens remove Tailwind overhead, and Playwright catches real sticky-header, lightbox, and responsive regressions against built `dist/`.
- **GitHub Pages hosting or deferring the hosting choice (Decision 9):** Rejected because the existing GitHub Pages deploy workflow is already failing and Cloudflare Pages cleanly serves static root-domain Astro builds for `octadecimal.com`.

## Risks

- **Upstream screenshot availability during Slice 1 ingestion:** The 8 real PNGs must be fetched once from `folkstead/folkstead`, `octadecimal/upshot`, and `octadecimal/ww-daybed` and committed under `src/assets/projects/`. If an upstream path moves before Slice 1 runs, Slice 1 fails loudly and confirms the replacement path rather than silently falling back to `raw.githubusercontent.com` hotlinks.
- **Mockup drift on Bloom and prototype chrome:** Retained mockups (`2.html`, `3.html`) contain prototype-only `.review` controls, `.runway` spacing, Variants B/C (`3.html`), and Bloom's older workbench screenshot. Slices 2 and 3 explicitly exclude prototype chrome, implement only Variant A for project pages, and render Bloom with `ProjectSchematic` per Decision 6.
- **Sticky header layout shift or container-query mismatch:** The mockups used `@container (max-width: 820px)` to simulate a phone frame inside a desktop browser. Production CSS in Slice 1 must use standard viewport `@media (max-width: 820px)` with the fixed-height outer `.d-header-wrap` slot and verify zero layout shift in Playwright.
- **Clipboard API restrictions in headless or non-HTTPS contexts:** `$ git clone` copy in Slice 3 handles `navigator.clipboard.writeText` rejection gracefully without throwing unhandled promise errors, while still providing accessible button feedback.
- **Manual launch cutover boundary:** Cloudflare Pages project connection, custom domain binding, and `octadecimal.com` DNS cutover are intentionally outside automated pull requests and CI; Slice 5 documents the exact manual cutover and rollback checklist in `README.md`.
- **Unprotected `main` branch on GitHub:** `octadecimal/website` currently has no GitHub branch protection or rulesets on `main`, so GitHub does not block merges when CI is pending or failing. `AGENTS.md` explicitly names `Plans check` and `.github/workflows/ci.yml` as mandatory pre-merge checks on the current head, and enabling GitHub branch protection remains a manual repository-owner setting.
