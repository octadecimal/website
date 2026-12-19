# octadecimal/website

Static personal project showcase for **Dylan Heyes** (`@octadecimal`) at **octadecimal.com**, built with **Astro 5**, **strict TypeScript**, and scoped CSS in a terminal-dossier aesthetic.

> `octadecimal.com` focuses on flagship projects, architecture schematics, and open-source archive work. Full work history, patents, and printable PDF/DOCX résumés live on the separate résumé site at [dylanheyes.com](https://www.dylanheyes.com).

## Architecture

- **Static Astro 5 + Node 24 (`astro.config.mjs`)**: Outputs pure static HTML (`site: 'https://octadecimal.com'`, `trailingSlash: 'always'`, `build: { format: 'directory' }`) with zero React runtime and automatic sitemap generation via `@astrojs/sitemap`.
- **Canonical Routes (9 indexed pages + `404.html`)**:
  - `/` — Dossier Index landing page (`$ whoami` hero, bordered `Résumé ↗` CTA, numbered 6-project index, sticky desktop Dossier Peek card, compact `88×55` mobile thumbnails).
  - `/projects/<slug>/` — Dedicated Editorial Dossier pages for all six flagship projects (`folkstead`, `upshot`, `emotiona`, `bloom`, `virtue-crew`, `ww-daybed`) with build-optimized WebP screenshot tabs, inline `architecture.svg` schematics, click-to-zoom lightbox (raster screenshots only), `$ git clone` copy button, sticky technical spec rail, and cyclic prev/next navigation.
  - `/archive/` — 7-repository public archive matching Home's `.d-rows` row primitives with client-side domain filtering (`all`, `games`, `frameworks`, `libraries`).
  - `/about/` — `$ man dylan-heyes` craft, focus areas, core stack, elsewhere links, and résumé handoff to `dylanheyes.com`.
  - `/404.html` — Terminal not-found page with quick recovery links to `/`, `/archive/`, and `/about/`.
- **Design Tokens & Self-Hosted Fonts**:
  - `src/styles/tokens.css` defines three contrast-tuned themes (`phosphor`, `slate`, `paper`) initialized inline in `BaseLayout.astro` before first paint (zero FOUC) and persisted under `localStorage["octadecimal-theme"]`.
  - `src/styles/index-rows.css` provides the shared `.d-rows` list styles used by `/` and `/archive/`.
  - JetBrains Mono and Inter are self-hosted via `@fontsource/jetbrains-mono` and `@fontsource/inter`.
- **Vanilla TypeScript Interactive Islands (`src/scripts/`)**:
  - `shell.ts` — Shrinking sticky header (`72px -> 52px` desktop, `98px -> 52px` mobile with zero layout shift), theme switcher (`t` shortcut + header toggle), and `/` command prompt (`<project>`, `cat <project>`, `open <project|github>`, `ls`, `home`, `archive`, `about`, `resume`, `theme [phosphor|slate|paper]`, `help`).
  - `home-index.ts` — Desktop hover/focus/keyboard (`j`/`k`, `↑`/`↓`, `1`–`6`) Dossier Peek switching.
  - `project-dossier.ts` — Media tabs, accessible lightbox modal, and `$ git clone` clipboard copy with fallback.
  - `archive-filter.ts` — Accessible `aria-pressed` domain filter and live repository counter.
- **Typed Content & Crawlability**:
  - Flagship projects live in `src/content/projects/*.md` and are validated at build time by `src/content.config.ts` and `src/lib/project-schema.ts` (including Astro `image()` validation).
  - Profile metadata and archive entries live in `src/data/site.ts`.
  - `public/robots.txt` points crawlers to `https://octadecimal.com/sitemap-index.xml`, which references `sitemap-0.xml` listing all 9 canonical trailing-slash URLs (excluding `/404`).

## Local Development & Verification

Requires **Node.js 24**.

```bash
npm ci
npm run dev
```

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Astro dev server |
| `npm run check` | Run `astro check` (TypeScript and Astro diagnostics) |
| `npm run test:unit` | Run Vitest unit tests (`commands.ts` and content/data invariants) |
| `npm run build` | Build static HTML, optimized WebP assets, and sitemap into `dist/` |
| `npm run preview` | Preview the built `dist/` output locally |
| `npm run test:e2e` | Run the full Playwright E2E suite against built `dist/` |

First-time local Playwright setup:

```bash
npx playwright install chromium
```

Targeted Playwright suites (after `npm run build`):

```bash
npx playwright test tests/e2e/shell.spec.ts
npx playwright test tests/e2e/home.spec.ts
npx playwright test tests/e2e/projects.spec.ts
npx playwright test tests/e2e/secondary-pages.spec.ts
npx playwright test tests/e2e/site-audit.spec.ts
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e` on Node 24 for every push to `main` and every pull request.

## Adding or Updating Project Screenshots

Never hotlink `raw.githubusercontent.com` images at runtime. All project raster media is committed locally and optimized at build time with Astro `<Image />` (`astro:assets`).

1. Add or replace image files under `src/assets/projects/` (for example, `src/assets/projects/bloom-studio.png`).
2. Update the `media` array in the corresponding Markdown dossier under `src/content/projects/<slug>.md`:

   ```yaml
   media:
     - label: "studio.png"
       src: "../../assets/projects/bloom-studio.png"
       caption: "Visual studio and scene inspector view."
       objectPosition: "left top" # optional; defaults to "left top"
   ```

3. Build behavior:
   - Astro validates every `media[].src` path via `image()` during `astro check` and `astro build`, outputting responsive WebP variants into `dist/_astro/`.
   - `media[0]` automatically drives the Home Dossier Peek card, the mobile row thumbnail, and the project's local `og:image` metadata.
   - Projects with `media: []` automatically render `ProjectSchematic.astro` (`architecture.svg` and conceptual card) and use `/og-default.png` for social previews.
4. Run full verification (`npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`). If a schematic-only project (`emotiona`, `bloom`, `virtue-crew`) gains raster screenshots, update the expectations in `tests/e2e/home.spec.ts` and `tests/e2e/projects.spec.ts`.

## Manual Launch Checklist (Cloudflare Pages & `octadecimal.com` DNS)

Cloudflare Pages project creation, custom domain binding, and DNS cutover are **manual launch steps** intentionally excluded from pull requests and CI.

### 1. Pre-Launch Checks

- [ ] Confirm `main` is green on GitHub Actions (`Verify site` and `Plans check`).
- [ ] Optional: enable GitHub branch protection / rulesets on `main` requiring `Verify site` and `Plans check` to pass before merging.

### 2. Connect Repository to Cloudflare Pages

1. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Select the `octadecimal/website` repository and configure:
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION=24`
3. Trigger the initial production deployment and verify the generated `*.pages.dev` preview URL before touching DNS:
   - [ ] `/` loads with all 6 projects, theme toggle, `/` command prompt, and optimized WebP thumbnails.
   - [ ] `/archive/` filters all 7 repos cleanly and `/about/` links to `https://www.dylanheyes.com`.
   - [ ] All 6 `/projects/<slug>/` routes render screenshots/schematics, lightbox (for screenshot-backed projects), and cyclic prev/next navigation.
   - [ ] `/robots.txt`, `/sitemap-index.xml`, and `/sitemap-0.xml` return HTTP 200 with expected `https://octadecimal.com/` URLs.
   - [ ] An unknown path (for example `/does-not-exist/`) serves the terminal `404.html` page with HTTP 404 status.

### 3. `octadecimal.com` DNS Cutover

1. **Snapshot current DNS first:** record the existing `@` (apex) and `www` A/AAAA/CNAME records and TTLs so rollback is exact.
2. In the Cloudflare Pages project, open **Custom domains → Set up a custom domain** and add `octadecimal.com` (and optionally `www.octadecimal.com` with a Bulk Redirect / Page Rule to `https://octadecimal.com/`).
3. Apply the DNS records Cloudflare Pages instructs (CNAME flattening at apex when DNS is hosted on Cloudflare, or the exact CNAME/ALIAS target at your DNS provider) and wait until SSL/TLS status shows **Active**.
4. **Post-cutover smoke verification:**
   - [ ] `https://octadecimal.com/` returns HTTP 200 over HTTPS with valid TLS.
   - [ ] `https://octadecimal.com/projects/upshot/`, `/archive/`, and `/about/` return HTTP 200 with canonical trailing-slash URLs.
   - [ ] `https://octadecimal.com/robots.txt` references `https://octadecimal.com/sitemap-index.xml`, and `sitemap-0.xml` lists all 9 canonical routes.
   - [ ] `https://octadecimal.com/og-default.png` and a project WebP `og:image` return HTTP 200.
   - [ ] `https://octadecimal.com/nonexistent-check/` returns HTTP 404 with the custom terminal 404 page.

### 4. Rollback Plan

- **Application regression after cutover:** open **Cloudflare Pages → Deployments**, select the previous known-good deployment, and click **Rollback to this deployment** (takes effect immediately with no DNS wait).
- **Full hosting rollback away from Cloudflare Pages:** restore the saved pre-cutover `@` and `www` DNS records recorded in step 3.1, then remove or pause the custom domain binding in Cloudflare Pages while investigating.
