# octadecimal/website

Static personal project showcase for **Dylan Heyes** (`@octadecimal`) at **octadecimal.com**, built with **Astro 5**, strict TypeScript, and scoped CSS. The site presents 31 projects, including eight in Selected work. Work history and résumé downloads live at [dylanheyes.com](https://www.dylanheyes.com).

## Architecture

- **33 canonical routes** — Astro generates static directory-format pages with trailing slashes and a sitemap for `https://octadecimal.com`.
  - `/` — Profile, project timeline, eight Selected work cards and all 31 projects in the filterable Full index (`#index`).
  - `/projects/<slug>/` — A dossier for each project with a screenshot gallery, architecture diagram, technical facts, clone command and cyclic previous/next links.
  - `/about/` — Biography, focus areas, technology stack and résumé handoff.
  - `/404.html` — Custom error page with Work and About recovery links. Unknown URLs serve this page with HTTP 404.
- **Edge files** — `public/_redirects` maps both `/archive` and `/archive/` to `/` with HTTP 301. `public/_headers` sets immutable caching on `/_astro/*`, baseline security headers, and `X-Robots-Tag: noindex` on Pages preview hosts while keeping `octadecimal.com` indexable.
- **Shared shell** — `src/layouts/BaseLayout.astro` renders the sticky header, footer and `src/components/ProjectSearch.astro`. Ink and Paper use self-hosted variable Inter (`@fontsource-variable/inter`) and tokens in `src/styles/tokens.css`. The layout applies the stored theme from `localStorage["octadecimal-theme"]` before rendering the body.
- **Progressive enhancement** — `src/scripts/shell.ts` handles theme switching (`t`) and project search (`/`), with header buttons for both. Search supports arrow keys, Enter and Escape. `home-index.ts` filters the Full index by domain. `project-dossier.ts` handles gallery tabs, screenshot zoom and the copy action. Navigation and the full project list are static links.
- **Project content** — `src/content/projects/*.md` is validated by `src/content.config.ts` and `src/lib/project-schema.ts`. `src/lib/projects.ts` orders projects by their two-digit `index`, used for Selected work (01–08), search and dossier neighbors. The Full index groups projects by descending year, then ascending project number. Site identity and profile data live in `src/data/site.ts`.
- **Crawlability** — `public/robots.txt` links to `sitemap-index.xml`. Its `sitemap-0.xml` lists the 33 canonical routes. The custom error page and retired archive paths are excluded.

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
| `npm run test:unit` | Run Vitest unit tests (search, content, `_headers`, and CI workflow invariants) |
| `npm run build` | Build static HTML, optimized WebP assets, and sitemap into `dist/` |
| `npm run preview` | Preview the built `dist/` output locally |
| `npm run test:e2e` | Run the full Playwright E2E suite against built `dist/` |
| `npm run upshot -- plans check` | Validate the planning index and plans |

For visual review, use `npm run preview -- --host 127.0.0.1 --port <port>` after building, or run the dev server on a dedicated port. Check desktop and phone widths in both themes and follow the preview-sharing guidance in [AGENTS.md](AGENTS.md). Automated tests check the built edge files. Verify the Cloudflare HTTP behavior manually on a deployed preview using the launch checklist below.

Install Chromium before running Playwright for the first time.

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
   - `media[0]` automatically drives the Selected work card when featured, the Full index thumbnail, and the dossier's local `og:image`. The dossier gallery shows screenshots in array order followed by an architecture tab. Upshot has six screenshots, Emotiona has four, and each other dossier has three.
4. Run `npm run check`, `npm run test:unit` and `npm run build`, then the affected Playwright suites above. When changing screenshot order, captions or labels, check the corresponding gallery expectations in `tests/e2e/projects.spec.ts`.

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
   - [ ] `/` loads with eight Selected work cards and the 31-project Full index. Change the domain filter, follow a dossier and its Next link, visit About, use `/` to search, then return via Work. Check that Ink or Paper persists between pages.
   - [ ] `/about/` links to `https://www.dylanheyes.com`.
   - [ ] All 31 `/projects/<slug>/` routes return HTTP `200`. Spot-check screenshot tabs, zoom, the architecture diagram, Copy clone command and cyclic previous/next navigation.
   - [ ] `/archive/` (and `/archive`) return HTTP `301` redirecting to `/`.
   - [ ] `/robots.txt`, `/sitemap-index.xml`, and `/sitemap-0.xml` return HTTP `200` with the 33 expected `https://octadecimal.com/` canonical trailing-slash URLs (excluding `/404` and retired `/archive/`).
   - [ ] An unknown path (for example `/does-not-exist/`) serves the custom `404.html` page with HTTP `404`.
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

     # Confirm /archive/ -> / 301 redirect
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

   # 6. Legacy /archive/ -> / 301 redirect
   curl -I https://octadecimal.com/archive/
   curl -I https://octadecimal.com/archive

   # 7. Crawlability endpoints: HTTP 200 on robots.txt, sitemap-index.xml, and sitemap-0.xml
   curl -I https://octadecimal.com/robots.txt
   curl -I https://octadecimal.com/sitemap-index.xml
   curl -I https://octadecimal.com/sitemap-0.xml

   # 8. Custom 404 page with HTTP 404
   curl -I https://octadecimal.com/nonexistent-check/
   ```

   - [ ] `https://octadecimal.com/` returns HTTP `200` over HTTPS with valid TLS, baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`), and **no** `X-Robots-Tag: noindex`.
   - [ ] `http://octadecimal.com/` returns HTTP `301` to `https://octadecimal.com/`.
   - [ ] Both `http://www.octadecimal.com/about/?ref=test` and `https://www.octadecimal.com/about/?ref=test` return HTTP `301` to `https://octadecimal.com/about/?ref=test`.
   - [ ] A built `https://octadecimal.com/_astro/*` asset returns `Cache-Control: public, max-age=31536000, immutable`, and `https://<project>.pages.dev/` still returns `X-Robots-Tag: noindex`.
   - [ ] `https://octadecimal.com/projects/emotiona/`, `/projects/mle/`, `/about/`, and all 31 `/projects/<slug>/` dossiers return HTTP `200` with canonical trailing-slash URLs, and `/archive/` returns HTTP `301` to `/`.
   - [ ] `https://octadecimal.com/robots.txt`, `https://octadecimal.com/sitemap-index.xml`, and `https://octadecimal.com/sitemap-0.xml` all return HTTP `200`, `robots.txt` references `https://octadecimal.com/sitemap-index.xml`, and `sitemap-0.xml` lists all 33 canonical routes.
   - [ ] `https://octadecimal.com/og-default.png` and a project WebP `og:image` return HTTP `200`.
   - [ ] `https://octadecimal.com/nonexistent-check/` returns HTTP `404` with the custom `404.html` page.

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
