# Unified Project Catalog

**Status:** active

Authorized on Dec 18, 2026. All 3 slices are authorized to merge on green.

[Planning index](../plans.md)

**Goal** Evolve the completed Astro `octadecimal.com` site (`personal-website`) into a unified 23-project global catalog on `/` featuring 8 editorial `/projects/<slug>/` dossiers (including Emotiona's 3 real bundled screenshots, Medspread, Homespace, and MLE Platform) directly above the full chronological, filterable 15-repository tail (`2026 → 2013`, including Chisel), retiring the separate `/archive/` page with zero broken links.

## Why

The initial Astro rebuild (`personal-website`) established a fast static terminal-dossier architecture, 3 contrast-tuned themes, and Playwright E2E verification—but its content split no longer reflects the breadth or structure of Dylan Heyes's public engineering work:

- **Artificial `/archive/` split:** Splitting 6 projects on `/` from 7 older repositories on `/archive/` hides active 2026 systems (`mesh`, `virtue-crew`, `quietly`) and obscures the full 13-year engineering arc (`2026 → 2013`) across platforms, AI developer tools, deterministic game math, Unity systems, and language frameworks.
- **Under-represented flagships and missing real Emotiona media:** `emotiona` currently renders a placeholder schematic despite having 3 real reference screenshots (`overview.png`, `playback.png`, `tour.png`) in `octadecimal/emotiona`, while `medspread`, `homespace`, and `mle` deserve full `/projects/<slug>/` dossiers.
- **Stale and excluded legacy entries:** `ARCHIVE_REPOS` in `src/data/site.ts` still includes excluded repos (`gnosis`, `Combust.App`), omits authentic last-active years, and misses curated public repositories whose default branches are now configured on GitHub.

## Decisions

1. **Unified 23-project global catalog on `/` (no `/archive/` page):** Retire `/archive/` and present all 23 public projects on `/`—the Top 8 featured projects in the Dossier Index + desktop Dossier Peek card at the top, followed immediately by `#catalog`, the prioritized & chronological (`2026 → 2013`) 15-repository tail with client-side domain filters and static zero-JS HTML fallback (user, Dec 18, 2026).
2. **Clean `/archive/` retirement via Cloudflare Pages `_redirects`:** Delete `src/pages/archive.astro` and `src/scripts/archive-filter.ts`, simplify header navigation to two primary items (`projects` `/` and `about` `/about/`), remove `/archive/` from `sitemap-0.xml` and `404.astro`, route legacy `archive` / `cd archive` terminal commands to `/#catalog`, and add `public/_redirects` (`/archive /#catalog 301` and `/archive/ /#catalog 301`) so external bookmarks redirect cleanly on Cloudflare Pages with zero broken internal links (proposed, Dec 18, 2026).
3. **Top 8 featured dossiers (`/projects/<slug>/`):** Expand the `projects` Content Collection from 6 to 8 numbered dossiers (`01`–`08`, all public on GitHub), moving `virtue-crew` into the catalog tail:
   - `01` **Folkstead** (`folkstead/folkstead`, `master`, 2026, `Platforms`) — 3 existing local screenshots.
   - `02` **Upshot** (`octadecimal/upshot`, `main`, 2026, `Developer Tools`) — 3 existing local screenshots.
   - `03` **Emotiona** (`octadecimal/emotiona`, `main`, 2026, `Games & Math`) — 3 real local screenshots ingested from `octadecimal/emotiona` `main` (`docs/solar-ridge/reference/{overview,playback,tour}.png`) into `src/assets/projects/emotiona-{overview,playback,tour}.png` (zero `raw.githubusercontent.com` hotlinks).
   - `04` **Bloom** (`octadecimal/bloom`, `main`, 2026, `Games & Math`) — existing `ProjectSchematic` artwork.
   - `05` **Medspread** (`octadecimal/medspread`, `master`, 2026, `Platforms`, public) — patient medication scheduling & dose administration platform (React + API + shared contracts + SQLite + Capacitor Android + 49 tests); schematic-backed via bespoke `ProjectSchematic` card + `architecture.svg`.
   - `06` **Homespace** (`octadecimal/homespace`, `develop`, 2017, `Games & Math`, public) — Unity architecture showcase (76 first-party C# files: 3-tier Unity client + ASP.NET Core Repository/UnitOfWork API + Shared models); schematic-backed via bespoke `ProjectSchematic` card + `architecture.svg`.
   - `07` **MLE Platform** (`octadecimal/mle`, `master`, 2026, `Developer Tools`, public) — Python 3.13 / `uv` 6-package LLM engineering platform (eval harness, shadow diffing, deterministic canary/shadow/full rollout control plane); schematic-backed via bespoke `ProjectSchematic` card + `architecture.svg`.
   - `08` **Bay Window Daybed** (`octadecimal/ww-daybed`, `main`, 2026, `Physical Craft`) — 2 existing local screenshots (renumbered from `06` to `08`). (user, Dec 18, 2026)
4. **Global catalog tail (15 public repositories, `2026 → 2013`) with authentic era years:** Store the remaining 15 public projects in `src/data/site.ts` (`CATALOG_REPOS`) ordered by priority and authentic last-active year (`2026` down to `2013`), linking to each repo's GitHub URL (default branches already configured on GitHub, zero commits on historical repos):
   - 2026: `octadecimal/virtue-crew` (`master`, `platforms`), `octadecimal/mesh` (`master`, `devtools`), `octadecimal/quietly` (`t3/03dd897e`, `platforms`, prioritized below flagships)
   - 2025: `octadecimal/spacer` (`dev/capacitor/01`, `games-math`)
   - 2024: `octadecimal/bloom-unity` (`master`, `games-math`)
   - 2023: `octadecimal/o8` (`master`, `frameworks`)
   - 2022: `octadecimal/slotr` (`feat/01-basic`, `devtools`)
   - 2019: `octadecimal/longlost-unity` (`develop`, `games-math`)
   - 2018: `octadecimal/Carderes` (`develop`, `games-math`)
   - 2017: `octadecimal/chisel` (`develop`, `games-math` — Unity/C# hex-grid simulation with A* pathfinding, Simplex terrain, polymorphic task scheduler, and UI pooling), `octadecimal/rust-slotsim` (`develop`, `games-math`), `octadecimal/cs-genetic-reelstrips` (`master`, `games-math`), `octadecimal/octane-core` (`develop`, `frameworks`)
   - 2016: `octadecimal/hx-neato-core` (`develop`, `frameworks`)
   - 2013: `octadecimal/breeze` (`master`, `frameworks`). (user, Dec 18, 2026)
5. **Unified catalog filter domains (`all`, `platforms`, `devtools`, `games-math`, `frameworks`):** Align `#catalog` filter pills with the featured dossier category slugs (`platforms` = 2, `devtools` = 2, `games-math` = 7, `frameworks` = 4; `all` = 15) so every bucket has multiple repositories, displays authentic 4-digit era years (`2026`–`2013`) in the row gutter, and reuses `src/styles/index-rows.css` `.d-rows` primitives (proposed, Dec 18, 2026).
6. **Strict exclusion list enforced in unit tests:** Never include `slotkit`, `slotkit-ref`, `autoidlemmo`, `idleidle`, `gnosis`, `Combust.App`, `resume`, `website`, `job-hunter`, `autoswitch`, or `MahiTest` in featured dossiers or catalog data; enforce this list in `tests/unit/content.test.ts` (user, Dec 18, 2026).
7. **Historical authenticity rule:** Never create commits on historical external repositories to alter dates; display each repository's authentic last-active year (`2026`–`2013`) and link to its GitHub default branch (user, Dec 18, 2026).

## Slices

**Sequential execution & always-green CI:** Because `.github/workflows/ci.yml` runs the full Playwright suite (`npm run test:e2e`) on every pull request, the slices are sequenced cleanly (`Slice 1 -> Slice 2 -> Slice 3`) so every slice merges with 100% green `astro check`, Vitest, `astro build`, Playwright E2E, and `plans check`:

- **Slice 1** expands the featured dossiers to 8 (`01`–`08`), ingests Emotiona's 3 real local screenshots, and adds bespoke schematics for `medspread`, `homespace`, and `mle` while keeping `/archive/` intact.
- **Slice 2** adds the filterable 15-repo global catalog section (`#catalog`, `2026 → 2013`, including `chisel`) directly below the 8 featured rows on `/` with authentic years and exclusion-list unit tests.
- **Slice 3** retires `/archive/`, adds Cloudflare Pages `public/_redirects`, simplifies header navigation/footer/`404.astro`, upgrades `/` command-bar actions (`catalog`, legacy `archive` -> `/#catalog`, `open <catalog-repo>`), updates the full 10-route Playwright audit, and refreshes `README.md` and `AGENTS.md`.

### Slice 1: Expand featured dossiers to 8, ingest Emotiona screenshots & schematics

- **Status:** authorized on Dec 18, 2026
- **Merge:** on green

**Outcome** The `projects` Content Collection serves all 8 featured dossiers (`01`–`08`) at `/projects/<slug>/` and in the `/` Dossier Index + Peek card, Emotiona upgrades from a placeholder schematic to 3 locally bundled build-optimized WebP screenshots with lightbox and WebP `og:image`, and the 3 new schematic-backed dossiers (`medspread`, `homespace`, `mle`) render bespoke `ProjectSchematic` card and architecture diagrams.

**Changes for members** Visitors see all 8 featured projects (`01`–`08`) on `/` with `1–8` keyboard jump shortcuts, real solar-ridge screenshots on Emotiona, and dedicated `/projects/<slug>/` Editorial Dossiers for Medspread, Homespace, and MLE Platform.

The slice covers:

- Downloading and committing Emotiona's 3 verified reference screenshots locally from `octadecimal/emotiona` `main` (`docs/solar-ridge/reference/{overview,playback,tour}.png`) to `src/assets/projects/emotiona-{overview,playback,tour}.png` (bringing bundled local PNGs from 8 to 11 with zero `raw.githubusercontent.com` references) (Decision 3).
- Updating `src/content/projects/*.md` (validated by `src/lib/project-schema.ts` and `src/content.config.ts` without changing schema contracts):
  - Removing `src/content/projects/virtue-crew.md` (demoted to the catalog tail in Slice 2).
  - Updating `src/content/projects/emotiona.md` (`index: "03"`) with the 3 local `../../assets/projects/emotiona-*.png` media entries (`overview.png`, `playback.png`, `tour.png`), captions, and screenshot-backed `peekCaption`.
  - Adding `src/content/projects/medspread.md` (`index: "05"`, `octadecimal/medspread`, `master`, `year: "2026"`, `Platforms`/`platforms`, `media: []`).
  - Adding `src/content/projects/homespace.md` (`index: "06"`, `octadecimal/homespace`, `develop`, `year: "2017"`, `Games & Math`/`games-math`, `media: []`).
  - Adding `src/content/projects/mle.md` (`index: "07"`, `octadecimal/mle`, `master`, `year: "2026"`, `Developer Tools`/`devtools`, `media: []`).
  - Renumbering `src/content/projects/ww-daybed.md` from `index: "06"` to `index: "08"`.
- Updating `src/components/ProjectSchematic.astro` to remove unused `emotiona` and `virtue-crew` card branches and add crisp, theme-token-driven 16:10 `variant="card"` schematics for `medspread` (medication schedule / dose-window matrix), `homespace` (3-tier Unity client -> ASP.NET Core Repository/UnitOfWork API -> Shared models diagram), and `mle` (eval harness -> shadow diff -> deterministic canary/full rollout pipeline) while preserving `bloom`'s trust-boundary card and generic `variant="architecture"` diagram (Decision 3).
- Updating the `/` desktop key hint in `src/pages/index.astro` from `1–6 jump` to `1–8 jump` (noting `src/scripts/home-index.ts` already supports `1`–`9` bounded by row count) and updating `DEFAULT_COMMAND_PROJECTS` in `src/lib/commands.ts` to the 8 featured dossiers in `01`–`08` order.
- Updating unit and Playwright tests so CI remains 100% green:
  - `tests/unit/content.test.ts`: assert 8 Markdown dossiers (`01`–`08`: `folkstead`, `upshot`, `emotiona`, `bloom`, `medspread`, `homespace`, `mle`, `ww-daybed`), exact screenshot counts across all 8 projects (11 total PNGs on disk: Folkstead 3, Upshot 3, Emotiona 3, Bay Window Daybed 2; Bloom/Medspread/Homespace/MLE 0), 100% language totals, `DEFAULT_COMMAND_PROJECTS` alignment, and zero `raw.githubusercontent.com` references.
  - `tests/unit/commands.test.ts`: update featured slug expectations (`medspread`, `homespace`, `mle` instead of `virtue-crew`) and verify `ls` lists all 8 dossier slugs.
  - `tests/e2e/shell.spec.ts`, `tests/e2e/home.spec.ts`, `tests/e2e/projects.spec.ts`, and `tests/e2e/site-audit.spec.ts`: update featured expectations for all 8 dossiers (4 screenshot-backed including Emotiona with tabs/lightbox/WebP `og:image`; 4 schematic-backed with `architecture.svg` and `/og-default.png`), cyclic pager boundaries (`01` <-> `08`), `01 / 08` kickers, and `1`–`8` keyboard peek navigation (keeping `/archive/` checks intact until Slice 3).

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` pass locally and in CI across all 8 `/projects/<slug>/` dossiers and `/` with 11 local optimized PNGs, Emotiona lightbox + WebP `og:image`, and zero `raw.githubusercontent.com` requests; `npm run upshot -- plans check` exits 0.

### Slice 2: Unified global catalog section (`2026 → 2013`) on `/`

- **Status:** authorized on Dec 18, 2026
- **Merge:** on green
- **Depends on:** Slice 1

**Outcome** The landing page `/` renders the full prioritized & chronological 15-repository global catalog tail (`#catalog`, `2026 → 2013`, including `chisel`) directly below the 8 featured dossiers using shared `.d-rows` styling, authentic 4-digit last-active years, accessible `>= 44px` domain filter controls with live counts, and full static HTML fallback without JavaScript.

**Changes for members** Visitors landing on `/` can scan the Top 8 featured projects at the top and continue directly into the complete 23-project (`2026 → 2013`) catalog on the same page, filtering the 15-repo tail by domain (`all`, `platforms`, `devtools`, `games-math`, `frameworks`) and jumping straight to any public repository on GitHub.

The slice covers:

- Adding typed `CatalogDomain`, `CatalogDomainSlug`, `CatalogRepo`, `CATALOG_DOMAINS` (`all`, `platforms`, `devtools`, `games-math`, `frameworks`), and `CATALOG_REPOS` (all 15 public tail repositories listed in Decision 4, including `octadecimal/chisel`) in `src/data/site.ts`, with each entry carrying `name`, `repo`, `defaultBranch`, `year`, `description`, `language`, `languageColor`, `domain`, `domainSlug`, and `githubUrl` (Decisions 4, 5, 7). Keep legacy `ARCHIVE_REPOS` intact through Slice 2 so `/archive/` stays green until Slice 3 removes it cleanly.
- Building `src/components/home/CatalogSection.astro` and `src/scripts/catalog-filter.ts` and mounting `<CatalogSection />` on `src/pages/index.astro` below the 8-project Dossier Index + Peek grid:
  - Terminal header `$ ls -la catalog/ --sort=year`, section heading (`Full project catalog`), live visible count (`#catalog-count`, `role="status"`, `aria-live="polite"`), and concise subcopy noting the 2026–2013 public engineering span.
  - `aria-pressed` domain filter buttons (`all`, `platforms`, `devtools`, `games-math`, `frameworks`) with `>= 44px` tap targets (Decisions 1, 5).
  - Row list (`#catalog-rows`) reusing `src/styles/index-rows.css` `.d-rows` primitives (with a `.d-catalog` modifier widening the left gutter cleanly for 4-digit tabular years `2026`–`2013` on desktop and showing the year inline in the metadata line on mobile `<= 820px`), displaying repo name, domain tag, concise description, language dot + primary language, `octadecimal/<repo>`, and external `↗` icon linking to `githubUrl` (`target="_blank" rel="noopener noreferrer"`). All 15 rows render in static HTML so everything is visible and crawlable with JavaScript disabled (Decisions 1, 4, 7).
  - Progressive-enhancement filtering in `src/scripts/catalog-filter.ts` toggling `hidden` on non-matching rows, updating `aria-pressed`, updating `#catalog-count`, and revealing an accessible empty-state message if needed, without interfering with `#rows` `j`/`k`/`1`–`8` featured peek shortcuts.
- Adding unit and Playwright verification:
  - `tests/unit/content.test.ts`: validate `CATALOG_REPOS` count (15), domain counts (`platforms`: 2, `devtools`: 2, `games-math`: 7, `frameworks`: 4), valid 4-digit years (`2013`–`2026`) in monotonic non-increasing chronological order, `https://github.com/` URLs, zero overlap with the 8 featured dossier slugs, and **zero** of the 11 excluded repositories (`slotkit`, `slotkit-ref`, `autoidlemmo`, `idleidle`, `gnosis`, `Combust.App`, `resume`, `website`, `job-hunter`, `autoswitch`, `MahiTest`) present in featured dossiers or `CATALOG_REPOS` (Decisions 4, 6).
  - `tests/e2e/home.spec.ts`: verify `#catalog` renders all 15 tail repositories with authentic years (`2026` down to `2013`), domain filters (`all` = 15, `platforms` = 2, `devtools` = 2, `games-math` = 7, `frameworks` = 4) update visible rows and live counts accurately with `>= 44px` tap targets, featured peek shortcuts (`j`/`k`, `1`–`8`) continue working cleanly, and desktop (`1280×800`) + mobile (`390×844`) layouts have zero horizontal overflow.

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` (including updated `home.spec.ts`) pass locally and in CI with zero console errors or horizontal overflow; `npm run upshot -- plans check` exits 0.

### Slice 3: Retire `/archive/`, unify shell/commands/404, 10-route audit & launch docs

- **Status:** authorized on Dec 18, 2026
- **Merge:** on green
- **Depends on:** Slice 2

**Outcome** `/archive/` is retired cleanly with Cloudflare Pages 301 redirects in `public/_redirects`, site-wide navigation, footer, `/` command bar, `404.astro`, sitemap, and Playwright audit reflect the unified 10-route architecture (`/` + `/about/` + 8 `/projects/<slug>/`) with zero broken internal links, and `README.md` + `AGENTS.md` document the unified 23-project catalog.

**Changes for members** Navigation simplifies to `projects` and `about`, the footer dynamically reflects the full 23-project unified catalog and jumps to `/#catalog`, the `/` terminal prompt supports `catalog`, `open <catalog-repo>`, and graceful `archive` -> `/#catalog` redirection, and any external link to `/archive/` redirects to `/#catalog` on Cloudflare Pages.

The slice covers:

- Removing `src/pages/archive.astro`, `src/scripts/archive-filter.ts`, and legacy `ARCHIVE_REPOS` / `ARCHIVE_DOMAINS` / `ArchiveRepo` / `ArchiveDomain` exports from `src/data/site.ts` (Decisions 1, 2).
- Adding `public/_redirects` (copied verbatim to `dist/_redirects` by Astro for Cloudflare Pages edge redirects):
  - `/archive /#catalog 301`
  - `/archive/ /#catalog 301` (Decision 2).
- Updating `src/layouts/BaseLayout.astro`:
  - Narrow `Props['activeNav']` to `'projects' | 'about'` and remove the `/archive/` link from `<header> <nav>` (leaving `projects` `/` and `about` `/about/`).
  - Update footer copy to dynamically display featured + catalog counts and link to `/#catalog` (e.g., `8 featured dossiers & 15 more repositories (2013–2026)`), removing the hardcoded `7 older repositories live in the archive.` link (Decisions 1, 2).
  - Pass catalog command metadata (`id`, `name`, `githubUrl`) alongside featured projects on `#prompt-form` (`data-catalog`) so `shell.ts` can dispatch `open <catalog-repo>` commands cleanly.
- Updating `src/lib/commands.ts` and `src/scripts/shell.ts`:
  - Add `catalog` and `cd catalog` -> navigate to `/#catalog`.
  - Keep legacy `archive` and `cd archive` graceful -> navigate to `/#catalog` with status message noting the unified catalog, while removing `archive` from `help` output in favor of `catalog` (Decision 2).
  - Support `open <repo>` for both the 8 featured dossiers and all 15 `CATALOG_REPOS` entries (opening their GitHub URL in a new tab), plus `open github`; update `ls` / `projects` status output to list all 8 featured dossier slugs and summarize the 15-repo catalog tail.
- Updating `src/pages/404.astro` to replace `/archive/` buttons, prompt placeholder hints, and recovery list rows with `/`, `/#catalog`, and `/about/` (Decision 2).
- Updating unit and Playwright tests across the finalized 10-route site:
  - `tests/unit/content.test.ts`: remove `ARCHIVE_REPOS` assertions and strengthen the 11-repo exclusion test across all of `src/data/site.ts` and `src/content/projects/`.
  - `tests/unit/commands.test.ts`: verify `catalog`, `cd catalog`, `archive` -> `/#catalog`, `cd archive` -> `/#catalog`, `open <catalog-repo>` (e.g., `open chisel`, `open mesh`, `open breeze`), and updated `help` / `ls` messages.
  - `tests/e2e/secondary-pages.spec.ts`: remove the `/archive/` page suite, keep full `/about/` coverage, and verify `dist/_redirects` contains the `/archive` and `/archive/` -> `/#catalog` `301` rules while `/archive/` no longer ships an HTML page.
  - `tests/e2e/site-audit.spec.ts`: update `CANONICAL_ROUTES` to the 10 canonical trailing-slash routes (`/`, `/about/`, and all 8 `/projects/<slug>/`), assert `dist/sitemap-0.xml` lists **only** those 10 routes (excluding `/404` and `/archive/`), assert zero internal links on any route or `404.html` point to `/archive/`, assert 2 header nav links (`projects`, `about`) with `>= 44px` tap targets, verify `.d-rows` styling parity between featured rows (`#rows`) and catalog tail rows (`#catalog-rows`) on `/`, verify theme persistence across `/` -> `/projects/emotiona/` -> `/projects/homespace/` -> `/projects/mle/` -> `/about/` -> reload without FOUC, verify `/` command bar (`emotiona`, `cat mle`, `open chisel`, `catalog`, `archive`, `about`, `home`), and verify zero horizontal overflow on desktop (`1280×800`) and mobile (`390×844`).
- Updating `README.md` (10 canonical routes + `404.html` + `_redirects`, 8 featured dossiers + 15-repo 2026–2013 catalog tail, 11 bundled screenshots, updated manual Cloudflare Pages launch & smoke-test checklist including `/archive/` 301 redirect check) and `AGENTS.md` (update route count from 9 to 10 and remove `/archive/` references).

**Verify** Full `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` (all 5 specs including the 10-route `site-audit.spec.ts`) pass locally and in CI; `dist/sitemap-0.xml` lists exactly the 10 canonical `https://octadecimal.com/...` routes (no `/archive/`, no `/404`), `dist/_redirects` maps `/archive` and `/archive/` -> `/#catalog` (`301`), zero internal links reference `/archive/`, and `npm run upshot -- plans check` exits 0.

## Considered and set aside

- **Keeping a separate `/archive/` page alongside `/` (Decision 1):** Rejected because visitors miss active 2026 projects (`mesh`, `virtue-crew`) and the full 13-year engineering trajectory (`2026 → 2013`) when projects are split across two indexes.
- **Shipping a static HTML meta-refresh page at `src/pages/archive.astro` (Decision 2):** Rejected because an HTML stub pollutes `@astrojs/sitemap` (requiring extra sitemap filters), creates a redundant route in `dist/`, and delivers a slower client-side jump than Cloudflare Pages native HTTP 301 edge redirects in `public/_redirects`.
- **Creating full `/projects/<slug>/` dossiers for all 23 repositories (Decisions 3, 4):** Rejected because the 8 featured dossiers highlight flagship systems across each discipline with deep architecture breakdowns and visuals, while the chronological 15-repo catalog tail keeps `/` scannable and directs visitors straight to each repository's source on GitHub.
- **Rewriting git dates or adding tidy-up commits on historical repos (Decision 7):** Rejected to preserve authentic commit history (`2026` down to `2013`); default branches are already configured on GitHub without altering historical commits.
- **Hotlinking Emotiona's screenshots from `raw.githubusercontent.com` (Decision 3):** Rejected to uphold the site-wide zero-hotlink invariant and guarantee build-time WebP optimization, responsive `srcset`, and reliable offline/CI tests.

## Risks

- **Local `astro preview` vs Cloudflare Pages `_redirects` (Slice 3):** `astro preview` does not execute Cloudflare Pages `public/_redirects` locally (returning `404.html` for `/archive/` during local Playwright runs). Slice 3 verifies `dist/_redirects` contents deterministically in Playwright and adds a post-deploy `/archive/` 301 check to `README.md`'s Cloudflare Pages smoke-test checklist.
- **Emotiona screenshot dimensions and aspect ratio (Slice 1):** `overview.png`, `playback.png`, and `tour.png` from `octadecimal/emotiona` must be checked visually after bundling to pick an appropriate `objectPosition` (defaulting to `left top` or `center`) so Home Dossier Peek (`16:10`) and mobile `88×55` thumbnails crop cleanly.
- **Page length and sticky Dossier Peek boundaries on `/` (Slice 2):** Mounting `#catalog` below the 8-row featured grid must keep `#d-peek` sticky strictly within the featured `.d-grid` section (never overlapping `#catalog`) and preserve desktop/mobile zero horizontal overflow.
