# octadecimal/website

Static personal project showcase for **Dylan Heyes** (`@octadecimal`) at **octadecimal.com**, built with **Astro 5**, **strict TypeScript**, and scoped CSS in a terminal-dossier aesthetic.

> `octadecimal.com` presents a unified 22-project global catalog (`2026 → 2013`) with 8 featured editorial dossiers and architecture schematics. Full work history, patents, and printable PDF/DOCX résumés live on the separate résumé site at [dylanheyes.com](https://www.dylanheyes.com).

## Architecture

- **Static Astro 5 + Node 24 (`astro.config.mjs`)**: Outputs pure static HTML (`site: 'https://octadecimal.com'`, `trailingSlash: 'always'`, `build: { format: 'directory' }`) with zero React runtime and automatic sitemap generation via `@astrojs/sitemap`.
- **Canonical Routes (10 indexed pages + `404.html` + `_redirects` + `_headers`)**:
  - `/` — Unified Dossier Index & Global Project Catalog landing page (`$ whoami` hero, bordered `Résumé ↗` CTA, numbered 8-project featured index with sticky desktop Dossier Peek card and compact `88×55` mobile thumbnails, followed by `#catalog`, the prioritized & chronological `2026 → 2013` 14-repository catalog with client-side domain filtering).
  - `/projects/<slug>/` — Dedicated Editorial Dossier pages for all 8 featured projects (`folkstead`, `upshot`, `emotiona`, `bloom`, `medspread`, `homespace`, `mle`, `ww-daybed`) with build-optimized WebP screenshot tabs, inline `architecture.svg` schematics, click-to-zoom lightbox (raster screenshots only), `$ git clone` copy button, sticky technical spec rail, and cyclic prev/next navigation.
  - `/about/` — `$ man dylan-heyes` craft, focus areas, core stack, elsewhere links, and résumé handoff to `dylanheyes.com`.
  - `/404.html` — Terminal not-found page with quick recovery links to `/`, `/#catalog`, and `/about/`.
  - `public/_redirects` — Cloudflare Pages 301 edge redirects mapping legacy `/archive` and `/archive/` URLs to `/#catalog`.
  - `public/_headers` — Cloudflare Pages edge headers setting immutable caching (`Cache-Control: public, max-age=31536000, immutable`) on `/_astro/*`, baseline security headers on `/*` (no brittle `Content-Security-Policy`), and `X-Robots-Tag: noindex` on `https://:project.pages.dev/*` while keeping `octadecimal.com` indexable.
- **Design Tokens & Self-Hosted Fonts**:
  - `src/styles/tokens.css` defines three contrast-tuned themes (`phosphor`, `slate`, `paper`) initialized inline in `BaseLayout.astro` before first paint (zero FOUC) and persisted under `localStorage["octadecimal-theme"]`.
  - `src/styles/index-rows.css` provides the shared `.d-rows` list styles used by both `#rows` (featured dossiers) and `#catalog-rows` (catalog tail) on `/`.
  - JetBrains Mono and Inter are self-hosted via `@fontsource/jetbrains-mono` and `@fontsource/inter`.
- **Vanilla TypeScript Interactive Islands (`src/scripts/`)**:
  - `shell.ts` — Shrinking sticky header (`72px -> 52px` desktop, `98px -> 52px` mobile with zero layout shift), theme switcher (`t` shortcut + header toggle), and `/` command prompt (`<project>`, `cat <project>`, `open <repo|github>`, `ls`, `home`, `catalog`, `about`, `resume`, `theme [phosphor|slate|paper]`, `help`, plus graceful legacy `archive` → `/#catalog`).
  - `home-index.ts` — Desktop hover/focus/keyboard (`j`/`k`, `↑`/`↓`, `1`–`8`) Dossier Peek switching.
  - `catalog-filter.ts` — Accessible `aria-pressed` domain filter (`all`, `platforms`, `devtools`, `games-math`, `frameworks`) and live repository counter for `#catalog`.
  - `project-dossier.ts` — Media tabs, accessible lightbox modal, and `$ git clone` clipboard copy with fallback.
- **Typed Content & Crawlability**:
  - Featured projects live in `src/content/projects/*.md` and are validated at build time by `src/content.config.ts` and `src/lib/project-schema.ts` (including Astro `image()` validation over the 11 locally bundled screenshots).
  - Profile metadata and the 14-repository global catalog tail (`CATALOG_REPOS`) live in `src/data/site.ts`.
  - `public/robots.txt` points crawlers to `https://octadecimal.com/sitemap-index.xml`, which references `sitemap-0.xml` listing all 10 canonical trailing-slash URLs (excluding `/404` and retired `/archive/`).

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
| `npm run test:unit` | Run Vitest unit tests (`commands.ts`, content/data, `_headers`, and CI workflow invariants) |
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
npx playwright test tests/e2e/deploy-assets.spec.ts
```

GitHub Actions (`.github/workflows/ci.yml`) runs `Verify site` (`npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:e2e`) on Node 24 for every push to `main`, every pull request, and manual `workflow_dispatch` runs, uploading the verified `dist/` output as `site-dist` on non-fork runs. Once manual setup enables repository variable `CLOUDFLARE_DEPLOY_ENABLED=true`, `Verify site` gates conditional `Deploy preview` (same-repo pull requests) and `Deploy production` (`main` pushes and `workflow_dispatch` on `main`) jobs using Cloudflare Pages Direct Upload (`wrangler pages deploy dist`).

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
4. Run full verification (`npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`). If a schematic-only project (`bloom`, `medspread`, `homespace`, `mle`) gains raster screenshots, update the expectations in `tests/e2e/home.spec.ts` and `tests/e2e/projects.spec.ts`.

## Manual Launch Checklist (Cloudflare Pages Direct Upload & `octadecimal.com` DNS)

Production and same-repo PR preview deployments are automated via **GitHub Actions → Cloudflare Pages Direct Upload** (`.github/workflows/ci.yml`, `wrangler pages deploy dist`) gated behind `Verify site` so Astro builds once per CI run and only Playwright-verified `dist/` artifacts reach Cloudflare Pages.

Creating the Cloudflare Pages project, minting the API token, configuring GitHub Secrets/Variables, binding `octadecimal.com`, adding the `www` → apex 301 Redirect Rule, cutting over DNS, and enabling `main` branch protection are **manual owner steps** intentionally excluded from pull requests and CI.

Before starting, confirm `main` is green on GitHub Actions (`Verify site` and `plans-check`).

### 1. Mint Least-Privilege Cloudflare API Token & Copy Account ID

1. Open **Cloudflare Dashboard → Manage Account → Account API Tokens** (or **My Profile → API Tokens**) → **Create Token → Create Custom Token**.
2. Grant **only** the minimal permission required for Direct Upload deployments:
   - **Account → Cloudflare Pages → Edit**
   - Do **not** grant `Zone:Edit`, `DNS:Edit`, or `Single Redirects:Edit` to this CI deploy token.
3. Copy the generated API token (used for `CLOUDFLARE_API_TOKEN`) and your Cloudflare **Account ID** (used for `CLOUDFLARE_ACCOUNT_ID`, shown in the Dashboard URL or **Workers & Pages → Overview**).

### 2. Create the Cloudflare Pages Direct Upload Project (`--production-branch main`)

Create the Direct Upload project once from the CLI with an explicit `main` production branch—do **not** use Cloudflare Pages **Connect to Git** (which double-builds Astro and deploys `main` in parallel with GitHub Playwright E2E instead of gating on verified builds):

```bash
# Authenticate using the Pages:Edit token from Step 1 (or run `npx wrangler login` once)
export CLOUDFLARE_API_TOKEN="<your-pages-edit-token>"
export CLOUDFLARE_ACCOUNT_ID="<your-cloudflare-account-id>"

npx wrangler pages project create octadecimal-website --production-branch main
```

> **Why CLI instead of the Dashboard drag-and-drop UI:** Cloudflare Dashboard's drag-and-drop Direct Upload flow does not expose a production-branch selector (changing the production branch later requires calling the Cloudflare Update Project API). `.github/workflows/ci.yml`'s `Deploy production` job asserts `steps.pages.outputs.pages-environment == 'production'` and will fail loudly if the project's production branch is not `main`.
>
> If you choose a project name other than `octadecimal-website`, record it and set repository variable `CLOUDFLARE_PAGES_PROJECT` in Step 3.

### 3. Configure GitHub Secrets & Enable CI Deploys

Open **GitHub → Repository Settings → Secrets and variables → Actions**:

1. Under **Secrets**, add:
   - `CLOUDFLARE_API_TOKEN` — the `Account → Cloudflare Pages → Edit` token from Step 1.
   - `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare Account ID from Step 1.
2. Under **Variables**, add:
   - `CLOUDFLARE_PAGES_PROJECT` *(optional)* — set only if your project name differs from the default `octadecimal-website`.
   - `CLOUDFLARE_DEPLOY_ENABLED` = `true` — activates `Deploy preview` and `Deploy production` in `.github/workflows/ci.yml`.

How the gate behaves:

- **Before `CLOUDFLARE_DEPLOY_ENABLED=true`:** `Verify site` and `plans-check` run and pass green, `Verify site` emits a `::notice::` explaining deployment is intentionally skipped, and `Deploy preview` / `Deploy production` skip cleanly.
- **Once `CLOUDFLARE_DEPLOY_ENABLED=true`:** Missing `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` secrets fail loudly before Wrangler runs. Same-repo pull requests run `Verify site` → `Deploy preview` (`--branch=pr-<number>`, GitHub Environment `preview`, and a single upserted `github-actions[bot]` preview comment keyed by `<!-- cloudflare-pages-preview -->`), while fork PRs still run read-only `Verify site` and cleanly skip `Deploy preview` with zero secret exposure. Pushes to `main` and manual `workflow_dispatch` runs on `main` run `Verify site` → `Deploy production` (`--branch=main`, GitHub Environment `production`).

### 4. Pre-DNS `.pages.dev` Verification

1. Trigger an on-demand verified production deploy without creating an empty commit: open **GitHub → Actions → CI → Run workflow** (`workflow_dispatch`) targeting branch `main`.
2. Confirm both `Verify site` and `Deploy production` succeed (including `Verify production deployment environment` confirming `pages-environment == 'production'`).
3. Inspect `https://<project>.pages.dev/` (for example `https://octadecimal-website.pages.dev/`) before touching DNS:
   - [ ] `/` loads with all 8 featured projects, theme toggle, `/` command prompt, optimized WebP thumbnails, and the filterable 14-repo `#catalog` section (`2026 → 2013`).
   - [ ] `/about/` links to `https://www.dylanheyes.com`.
   - [ ] All 8 `/projects/<slug>/` routes (`folkstead`, `upshot`, `emotiona`, `bloom`, `medspread`, `homespace`, `mle`, `ww-daybed`) render screenshots/schematics, lightbox (for screenshot-backed projects including Emotiona), and cyclic prev/next navigation.
   - [ ] `/archive/` (and `/archive`) return HTTP `301` redirecting to `/#catalog`.
   - [ ] `/robots.txt`, `/sitemap-index.xml`, and `/sitemap-0.xml` return HTTP `200` with the 10 expected `https://octadecimal.com/` canonical trailing-slash URLs (excluding `/404` and retired `/archive/`).
   - [ ] An unknown path (for example `/does-not-exist/`) serves the terminal `404.html` page with HTTP `404`.
   - [ ] Verify edge headers with `curl -I`:

     ```bash
     # Confirm baseline security headers + X-Robots-Tag: noindex on .pages.dev (and no Content-Security-Policy)
     curl -I https://octadecimal-website.pages.dev/
     # Expected headers:
     #   X-Content-Type-Options: nosniff
     #   Referrer-Policy: strict-origin-when-cross-origin
     #   X-Frame-Options: DENY
     #   Permissions-Policy: camera=(), microphone=(), geolocation=()
     #   X-Robots-Tag: noindex

     # Confirm /archive/ -> /#catalog 301 redirect
     curl -I https://octadecimal-website.pages.dev/archive/

     # Confirm immutable caching on any built /_astro/* asset (copy an actual path from `/` HTML)
     curl -I https://octadecimal-website.pages.dev/_astro/<asset-filename>
     # Expected header:
     #   Cache-Control: public, max-age=31536000, immutable
     ```

### 5. Pre-Cutover Origin Audit, `octadecimal.com` Apex Binding, `www` 301 Redirect Rule & DNS Cutover

1. **Audit and snapshot what currently serves `@` and `www` before editing anything** (so Tier 2 rollback is exact):
   - Record all existing `@` (`octadecimal.com`) and `www` DNS records (type `A`/`AAAA`/`CNAME`, target/IP, TTL, and orange-cloud proxy status).
   - Record any **Cloudflare Workers Custom Domains** or **Zone Workers Routes** bound to `octadecimal.com` or `www.octadecimal.com`.
   - Record any existing **Cloudflare Pages custom domain bindings** attached to `octadecimal.com` or `www.octadecimal.com`.
   - Record any existing **Redirect Rules**, **Bulk Redirects**, or **Page Rules** matching `octadecimal.com` or `www.octadecimal.com`.
   - Record the current **SSL/TLS → Edge Certificates → Always Use HTTPS** setting.
2. **Detach conflicting legacy bindings & bind `octadecimal.com` apex:**
   - Detach any conflicting legacy Worker Custom Domain/Route or old Cloudflare Pages custom-domain binding on `octadecimal.com` and `www.octadecimal.com` as needed.
   - In the new Cloudflare Pages project (`octadecimal-website`), open **Custom domains → Set up a custom domain**, add `octadecimal.com` (leveraging Cloudflare apex CNAME flattening on the existing `octadecimal.com` zone), confirm the DNS record Cloudflare Pages creates/instructs, and wait until SSL/TLS status shows **Active**.
3. **Configure `www.octadecimal.com` → `https://octadecimal.com` 301 Redirect Rule & Always Use HTTPS:**
   - Ensure `www.octadecimal.com` has an **orange-cloud proxied** DNS record (for example, proxied `AAAA 100::` or proxied `CNAME octadecimal.com`) so Cloudflare evaluates zone rules for `www` requests.
   - Open **Cloudflare Dashboard → `octadecimal.com` zone → Rules → Overview (Redirect Rules) → Create rule (Single Redirect)**:
     - **When incoming requests match (Custom filter expression):** `http.host eq "www.octadecimal.com"` (matches both `http://` and `https://` so plain `http://www.octadecimal.com` never falls through to an unbound origin `522`).
     - **Type:** `Dynamic`
     - **Expression:** `concat("https://octadecimal.com", http.request.uri.path)`
     - **Status code:** `301`
     - **Preserve query string:** **Enabled**
   - In **SSL/TLS → Edge Certificates**, enable **Always Use HTTPS** so `http://octadecimal.com/*` upgrades cleanly to `https://octadecimal.com/*`.
4. **Post-cutover `curl -I` and browser smoke verification:**

   ```bash
   # 1. Apex HTTPS: HTTP 200, security headers present, NO X-Robots-Tag: noindex
   curl -I https://octadecimal.com/

   # 2. Apex HTTP -> HTTPS upgrade: HTTP 301 -> https://octadecimal.com/
   curl -I http://octadecimal.com/

   # 3. www HTTP and HTTPS -> apex 301 preserving path and query string
   curl -I "http://www.octadecimal.com/about/?ref=test"
   curl -I "https://www.octadecimal.com/about/?ref=test"
   # Expected Location on both: https://octadecimal.com/about/?ref=test

   # 4. Immutable /_astro/* caching (use an actual asset path from https://octadecimal.com/)
   curl -I https://octadecimal.com/_astro/<asset-filename>
   # Expected: Cache-Control: public, max-age=31536000, immutable

   # 5. Production .pages.dev alias remains non-indexed
   curl -I https://octadecimal-website.pages.dev/
   # Expected: X-Robots-Tag: noindex

   # 6. Legacy /archive/ -> /#catalog 301 redirect
   curl -I https://octadecimal.com/archive/
   curl -I https://octadecimal.com/archive

   # 7. Crawlability endpoints: HTTP 200 on robots.txt, sitemap-index.xml, and sitemap-0.xml
   curl -I https://octadecimal.com/robots.txt
   curl -I https://octadecimal.com/sitemap-index.xml
   curl -I https://octadecimal.com/sitemap-0.xml

   # 8. Custom terminal 404 page with HTTP 404
   curl -I https://octadecimal.com/nonexistent-check/
   ```

   - [ ] `https://octadecimal.com/` returns HTTP `200` over HTTPS with valid TLS, baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`), and **no** `X-Robots-Tag: noindex`.
   - [ ] `http://octadecimal.com/` returns HTTP `301` to `https://octadecimal.com/`.
   - [ ] Both `http://www.octadecimal.com/about/?ref=test` and `https://www.octadecimal.com/about/?ref=test` return HTTP `301` to `https://octadecimal.com/about/?ref=test`.
   - [ ] A built `https://octadecimal.com/_astro/*` asset returns `Cache-Control: public, max-age=31536000, immutable`, and `https://<project>.pages.dev/` still returns `X-Robots-Tag: noindex`.
   - [ ] `https://octadecimal.com/projects/emotiona/`, `/projects/mle/`, `/about/`, and all 8 `/projects/<slug>/` dossiers return HTTP `200` with canonical trailing-slash URLs, and `/archive/` returns HTTP `301` to `/#catalog`.
   - [ ] `https://octadecimal.com/robots.txt`, `https://octadecimal.com/sitemap-index.xml`, and `https://octadecimal.com/sitemap-0.xml` all return HTTP `200`, `robots.txt` references `https://octadecimal.com/sitemap-index.xml`, and `sitemap-0.xml` lists all 10 canonical routes.
   - [ ] `https://octadecimal.com/og-default.png` and a project WebP `og:image` return HTTP `200`.
   - [ ] `https://octadecimal.com/nonexistent-check/` returns HTTP `404` with the custom terminal `404.html` page.

### 6. Two-Tier Rollback Procedure

- **Tier 1a — Instant Edge Rollback (application regression):** Open **Cloudflare Dashboard → Workers & Pages → `octadecimal-website` → Deployments**, select the previous known-good production deployment, and click **Rollback to this deployment** (takes effect immediately with no DNS wait).
- **Tier 1b — Git Alignment (`main`):** Open and merge a `git revert` pull request on `main` so the repository matches production and the next verified CI run stays aligned. `.github/workflows/ci.yml`'s `Deploy production` job checks that `${{ github.sha }}` matches live `refs/heads/main` HEAD via the GitHub REST API before uploading, so re-running an older `main` workflow run cannot silently revert production or undo a rollback.
- **Tier 2 — Full Hosting / Origin Rollback (away from Cloudflare Pages Direct Upload):**
  1. Disable or delete the `www.octadecimal.com` → apex `301` Redirect Rule so proxied `www` traffic stops redirecting before reaching the prior origin.
  2. Remove or pause the `octadecimal.com` custom domain binding in the new Cloudflare Pages project.
  3. Restore the snapshotted pre-cutover `@` and `www` DNS records (types, targets, TTLs, proxy status) and re-attach any detached Worker Custom Domain/Route or prior Cloudflare Pages custom domain binding recorded in Step 5.1, plus restore the snapshotted **Always Use HTTPS** setting if needed.
  4. Verify both `octadecimal.com` and `www.octadecimal.com` (over `http://` and `https://`) return to their pre-cutover behavior.

### 7. Protect `main` Branch (GitHub Ruleset)

Open **GitHub → Repository Settings → Rules → Rulesets → New ruleset → New branch ruleset** and configure:

- **Enforcement status:** `Active`
- **Target branches:** Include default branch (`main`)
- **Branch rules:**
  - **Restrict deletions** (blocks deleting `main`)
  - **Block force pushes** (blocks force-pushing `main`)
  - **Require a pull request before merging** (blocks direct pushes to `main`) with **Required approvals:** `0` (preserving solo `merge on green`)
  - **Require status checks to pass** on the current head, requiring:
    - `Verify site` (`.github/workflows/ci.yml`)
    - `plans-check` (`.github/workflows/plans-check.yml`)
- **Do NOT require `Deploy preview` or `Deploy production`:** Those jobs are conditional (`vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'`, plus same-repo PR / `main` branch guards); marking them required would block fork PRs and pre-setup PRs whenever they legitimately skip.
