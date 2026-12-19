# Cloudflare Pages Deployment

**Status:** proposed

Proposed on Dec 18, 2026. No slices are authorized yet.

[Planning index](../plans.md)

**Goal** Deliver CI-gated, zero-downtime static deployments of `octadecimal.com` to Cloudflare Pages from GitHub Actions (`wrangler pages deploy dist`) with automatic same-repo PR preview deployments, hardened caching and security headers (`public/_headers`), `main` branch protection compatible with solo `merge on green`, and an exact manual Cloudflare/DNS cutover and two-tier rollback runbook.

## Why

The Astro rebuild (`personal-website`) established local and CI verification, but deployment, edge headers, and `main` branch guardrails are still incomplete:

- **Verification-only CI with no deployment pipeline:** `.github/workflows/ci.yml` currently runs only `Verify site` (`astro check`, Vitest, `astro build`, Playwright E2E) and does not upload artifacts, publish PR previews, or deploy `main` to Cloudflare Pages.
- **Outdated Git Integration runbook:** `README.md` currently documents Cloudflare Pages **Connect to Git**, which double-builds the site (GitHub Actions + Cloudflare) and deploys `main` in parallel with GitHub Playwright E2E instead of gating production releases on verified builds.
- **Missing edge caching, security, and `.pages.dev` `noindex` headers:** The repository has no `public/_headers` file, so `/_astro/*` content-hashed assets lack explicit `immutable` caching, HTML/static responses lack baseline security headers, and the production `<project>.pages.dev` alias would be crawlable alongside `octadecimal.com`.
- **Cloudflare DNS ready, GitHub `main` unprotected:** `octadecimal.com` nameservers already point to Cloudflare (`pat.ns.cloudflare.com`, `rick.ns.cloudflare.com`, with `@` and `www` resolving to Cloudflare-proxied IPs `104.21.6.141` and `172.67.155.14`), while GitHub `main` currently has no branch protection or ruleset configured (`404` / `[]`).

## Decisions

1. **CI-gated Cloudflare Pages Direct Upload (`wrangler pages deploy dist`):** Deploy `octadecimal.com` from GitHub Actions to Cloudflare Pages via Direct Upload gated behind `Verify site` (`astro check`, Vitest, `astro build`, Playwright E2E) so the Astro site builds once per CI run and only verified `dist/` artifacts reach Cloudflare Pages (user, Dec 18, 2026).
2. **Deploy triggers, PR previews, and fork safety:** Pushes to `main` (after `Verify site` passes) deploy to Cloudflare Pages production (`octadecimal.com`); same-repo `pull_request` runs (after `Verify site` passes) deploy to a Cloudflare Pages preview URL (`*.pages.dev`) surfaced on the PR, while fork PRs still run `Verify site` and cleanly skip deploy with zero secret exposure; manual `workflow_dispatch` on `main` triggers an on-demand verified production deploy without needing an empty commit (user, Dec 18, 2026).
3. **Apex canonical routing, `www` 301 redirect, and `public/_headers`:** Keep `https://octadecimal.com` canonical (matching `astro.config.mjs`) and redirect `https://www.octadecimal.com/*` → `https://octadecimal.com/${1}` (HTTP 301 preserving path and query) via a Cloudflare zone Redirect Rule. Ship `public/_headers` with immutable `/_astro/*` caching (`Cache-Control: public, max-age=31536000, immutable`), baseline security headers on `/*` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, explicitly omitting a brittle hash-pinned `script-src` CSP because `BaseLayout.astro` uses an inline no-FOUC theme script and an inline `data:` SVG favicon), and `X-Robots-Tag: noindex` on `.pages.dev` hosts (`https://:project.pages.dev/*`). Leave `public/_redirects` untouched so `unified-project-catalog/3` retains sole ownership of `/archive` → `/#catalog` 301 redirects (user, Dec 18, 2026).
4. **Manual Cloudflare/DNS setup boundary, pre/post-cutover CI gating, rollback, and protected `main`:** Creating the Cloudflare Pages Direct Upload project (proposed default name `octadecimal-website`), minting a least-privilege Cloudflare API token scoped only to `Account → Cloudflare Pages → Edit`, configuring GitHub Secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) and enabling the deploy gate, binding `octadecimal.com`, adding the `www` → apex 301 Redirect Rule, and performing DNS cutover remain manual owner steps outside PRs and CI. Before manual setup is enabled, CI must stay green (`Verify site` + `plans-check` pass while deploy skips cleanly with a clear notice); once enabled, missing secrets or deploy failures must fail loudly. Support two-tier application rollback (instant Cloudflare Pages dashboard rollback + `git revert` on `main`) plus full cutover rollback by restoring saved pre-cutover `@` and `www` DNS records. Protect `main` with a GitHub Ruleset requiring PRs and passing `Verify site` + `plans-check` (`0` required human approvals so solo `merge on green` works, blocking direct pushes, force-pushes, and branch deletion), never marking conditional deploy jobs as required status checks on `main` (user, Dec 18, 2026).
5. **Merge policy:** `Merge: on green` throughout plan, build, and slices (user, Dec 18, 2026).

## Slices

**Parallel execution & shared-surface ownership:** Slices 1 and 2 touch completely disjoint files (`public/_headers` + dedicated header/deploy-asset tests vs. `.github/workflows/ci.yml` + workflow unit tests) and **can run in parallel**, with zero file overlap against active `unified-project-catalog` slices (`src/`, `public/_redirects`, `tests/unit/content.test.ts`, `tests/unit/commands.test.ts`, and existing E2E specs). Slice 3 runs after Slices 1 and 2 merge so the manual runbook, GitHub Ruleset status-check names, and `AGENTS.md` reference the exact shipped workflow jobs, variables, and header checks. Note that both Slice 3 and `unified-project-catalog/3` edit `README.md` and `AGENTS.md` in largely separate sections (deployment/branch-protection vs. unified catalog/routes); Build coordinates a straightforward rebase if both are in flight.

### Slice 1: Edge headers (`public/_headers`) & static build/header verification

- **Status:** proposed
- **Merge:** on green

**Outcome** Astro ships a validated `public/_headers` file verbatim into `dist/_headers` that enforces immutable `/_astro/*` asset caching, baseline security headers on all routes without breaking `BaseLayout.astro`'s inline theme script or `data:` favicon, and `X-Robots-Tag: noindex` on Cloudflare's `.pages.dev` production alias, verified by dedicated unit and Playwright specs.

**Changes for members** Once deployed to Cloudflare Pages, visitors' browsers cache `/_astro/*` bundles, WebP media, and self-hosted fonts immutably across navigations, every response carries hardened security headers, and search engines do not index the `.pages.dev` alias alongside `octadecimal.com`.

The slice covers:

- Adding `public/_headers` (leaving `public/_redirects`, `public/robots.txt`, and `public/og-default.png` untouched) with Cloudflare Pages `_headers` rules (Decision 3):
  - `/_astro/*`: `Cache-Control: public, max-age=31536000, immutable` covering Astro's content-hashed JS, CSS, WebP, and `@fontsource` assets.
  - `/*`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`, explicitly omitting `Content-Security-Policy` so `BaseLayout.astro`'s inline no-FOUC theme script and `data:image/svg+xml` favicon stay maintenance-free.
  - `https://:project.pages.dev/*`: `X-Robots-Tag: noindex` (Cloudflare Pages' documented host placeholder syntax covering the production `<project>.pages.dev` alias regardless of chosen project name, while Cloudflare automatically sends `X-Robots-Tag: noindex` on `<deployment>.<project>.pages.dev` preview URLs and leaves `octadecimal.com` indexable).
- Adding a dedicated Vitest suite in `tests/unit/headers.test.ts` (avoiding edits to `tests/unit/content.test.ts`) that parses `public/_headers` and validates Cloudflare Pages `_headers` structural limits (<= 100 rules, <= 2000 characters per line, valid indented `Header: Value` pairs, no malformed rule blocks), asserts every required header rule and value is present, asserts no `Content-Security-Policy` header is emitted, and verifies `https://octadecimal.com` is never matched by a `noindex` rule (Decision 3).
- Adding a dedicated Playwright build-output spec in `tests/e2e/deploy-assets.spec.ts` (avoiding edits to `tests/e2e/site-audit.spec.ts` or `tests/e2e/secondary-pages.spec.ts`) that runs after `npm run build` to assert `dist/_headers` exists and matches `public/_headers` byte-for-byte, and checks that built stylesheet/script/image/font assets emitted by Astro on `/` resolve under `/_astro/` so the `/_astro/*` cache rule matches real build output (Decision 3).

**Verify** `npm run check`, `npm run test:unit` (including `tests/unit/headers.test.ts`), `npm run build`, `npm run test:e2e` (including `npx playwright test tests/e2e/deploy-assets.spec.ts`), and `npm run upshot -- plans check` all exit 0.

### Slice 2: CI-gated Cloudflare Pages Direct Upload workflow

- **Status:** proposed
- **Merge:** on green

**Outcome** `.github/workflows/ci.yml` builds and Playwright-verifies `dist/` once per run in `Verify site`, hands that exact verified artifact to conditional Cloudflare Pages Direct Upload jobs for `main` production deploys, `workflow_dispatch` on `main`, and same-repo PR previews—staying green before manual setup is enabled, failing loudly once enabled if secrets or uploads fail, and safely skipping deploy on fork PRs—backed by deterministic workflow unit tests.

The slice covers:

- Updating `.github/workflows/ci.yml` while keeping the `Verify site` job name stable for branch protection (Decisions 1, 2, 4):
  - Triggers: keep `push` on `branches: [main]` and `pull_request`, and add `workflow_dispatch` for on-demand verified production deploys on `main` (Decision 2).
  - Concurrency: change `cancel-in-progress` from unconditional `true` to `${{ github.event_name == 'pull_request' }}` so superseded PR runs cancel immediately while `push` to `main` and `workflow_dispatch` production deploys never abort mid-upload.
  - Least-privilege job permissions: keep top-level `permissions: { contents: read }` so `verify` never receives write permissions or Cloudflare secrets.
  - Single-build artifact handoff in `verify`: after `npm run test:e2e` succeeds, upload `dist/` via `actions/upload-artifact@v4` (`name: site-dist`, `retention-days: 1`, `if-no-files-found: error`) on non-fork runs (`github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository`). When `vars.CLOUDFLARE_DEPLOY_ENABLED != 'true'`, emit a concise `::notice::` step in `verify` explaining that Cloudflare Pages deployment is intentionally skipped until manual setup enables `CLOUDFLARE_DEPLOY_ENABLED=true` (Decisions 1, 4).
  - Conditional `deploy-preview` job (`name: Deploy preview`, `needs: verify`):
    - Runs only when `github.event_name == 'pull_request' && github.event.pull_request.head.repo.full_name == github.repository && vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'` (skipping fork PRs and pre-cutover PRs cleanly with zero secret exposure) (Decisions 2, 4).
    - Requests `permissions: { contents: read, deployments: write, pull-requests: write }`, downloads `site-dist` into `dist/` via `actions/download-artifact@v4`, validates that `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are non-empty (failing loudly if either is missing), and deploys via `cloudflare/wrangler-action@v4` running `pages deploy dist --project-name=${{ vars.CLOUDFLARE_PAGES_PROJECT || 'octadecimal-website' }} --branch=pr-${{ github.event.pull_request.number }} --commit-hash=${{ github.event.pull_request.head.sha }} --commit-dirty=false` (using `pr-<number>` for a DNS-safe, injection-free, non-`main` preview branch alias).
    - Publishes the preview URL (`steps.pages.outputs.deployment-url`) via GitHub Environment `preview` and upserts a single sticky PR comment (keyed by `<!-- cloudflare-pages-preview -->`) showing the unique deployment URL and stable branch alias URL (`steps.pages.outputs.pages-deployment-alias-url`) (Decision 2).
  - Conditional `deploy-production` job (`name: Deploy production`, `needs: verify`):
    - Runs only when `((github.event_name == 'push' && github.ref == 'refs/heads/main') || github.event_name == 'workflow_dispatch') && vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'` (Decisions 1, 2, 4).
    - Requests `permissions: { contents: read, deployments: write }`, downloads `site-dist` into `dist/`, enforces branch safety by failing loudly if `github.ref != 'refs/heads/main'` (preventing accidental production deploys from a non-`main` `workflow_dispatch`), validates that `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are non-empty (failing loudly if missing), deploys via `cloudflare/wrangler-action@v4` running `pages deploy dist --project-name=${{ vars.CLOUDFLARE_PAGES_PROJECT || 'octadecimal-website' }} --branch=main --commit-hash=${{ github.sha }} --commit-dirty=false`, and associates the run with GitHub Environment `production` (`url: https://octadecimal.com`) (Decisions 1, 2, 4).
- Adding `tests/unit/workflow.test.ts` (parsing `.github/workflows/ci.yml` with the repository's existing `yaml` devDependency) to enforce workflow invariants deterministically in Vitest:
  - Triggers include `push` (`main`), `pull_request`, and `workflow_dispatch`.
  - Concurrency cancels `pull_request` runs and does not cancel `push` to `main` or `workflow_dispatch`.
  - `verify` (`Verify site`) runs `check`, `test:unit`, `build`, `test:e2e`, uploads `dist/`, and declares no write permissions or Cloudflare secrets.
  - Both `deploy-preview` and `deploy-production` depend on `needs: verify`, gate on `vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'`, check required secrets before calling Wrangler, and download the verified artifact rather than rebuilding Astro.
  - `deploy-preview` enforces the same-repo fork guard (`head.repo.full_name == github.repository`) and never passes `--branch=main`.
  - `deploy-production` enforces `refs/heads/main` and deploys `--branch=main`.

**Verify** `npm run check`, `npm run test:unit` (including `tests/unit/workflow.test.ts`), `npm run build`, `npm run test:e2e`, and `npm run upshot -- plans check` all exit 0; in the PR's GitHub Actions run (before `CLOUDFLARE_DEPLOY_ENABLED` is enabled), `Verify site` and `plans-check` pass green while `Deploy preview` and `Deploy production` skip cleanly with the pre-cutover notice.

### Slice 3: Deployment runbook, branch-protection guide & repository docs

- **Status:** proposed
- **Merge:** on green
- **Depends on:** Slice 1, Slice 2

**Outcome** `README.md` and `AGENTS.md` replace the superseded Cloudflare Pages Git Integration instructions with an exact, copy-pasteable manual owner runbook for Cloudflare Pages Direct Upload, GitHub Secrets/Variables activation, `octadecimal.com` apex binding + `www` 301 Redirect Rule cutover, post-cutover header/route smoke checks, two-tier rollback, and `main` GitHub Ruleset configuration compatible with solo `merge on green`.

The slice covers:

- Replacing the `Manual Launch Checklist (Cloudflare Pages & octadecimal.com DNS)` section in `README.md` with the Direct Upload + GitHub Actions runbook (Decisions 1, 2, 3, 4):
  - **1. Create Cloudflare Pages Direct Upload project:** Cloudflare Dashboard → Workers & Pages → Create → Pages → **Upload assets** / Direct Upload (not Connect to Git), project name `octadecimal-website` (default) and production branch `main` (Decision 4).
  - **2. Mint least-privilege Cloudflare API token:** Create a custom token scoped strictly to `Account → Cloudflare Pages → Edit` and copy the Cloudflare Account ID (Decision 4).
  - **3. Configure GitHub Secrets & enable CI deploys:** In GitHub → Settings → Secrets and variables → Actions, add Secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, optionally add Variable `CLOUDFLARE_PAGES_PROJECT` if using a non-default project name, and add Variable `CLOUDFLARE_DEPLOY_ENABLED=true` to switch CI from pre-cutover skip to active deploy with fail-loudly secret checks (Decisions 1, 2, 4).
  - **4. Pre-DNS `.pages.dev` verification:** Trigger `CI` via `workflow_dispatch` on `main`, confirm `Verify site` + `Deploy production` succeed, and inspect `https://<project>.pages.dev/` for pages, `/_astro/*` `Cache-Control: public, max-age=31536000, immutable`, baseline security headers, and `X-Robots-Tag: noindex` (Decisions 2, 3, 4).
  - **5. `octadecimal.com` apex binding, `www` 301 Redirect Rule & DNS cutover:**
    - Snapshot existing `@` and `www` DNS records (A/AAAA/CNAME, TTLs, proxy state) before editing.
    - Bind `octadecimal.com` under Cloudflare Pages → Custom domains (leveraging Cloudflare apex CNAME flattening on the existing `octadecimal.com` zone) and wait for SSL/TLS **Active**.
    - Ensure `www.octadecimal.com` has a proxied (orange-cloud) DNS record (such as proxied `AAAA 100::` or proxied `CNAME octadecimal.com`) and configure a Cloudflare zone **Redirect Rule** redirecting `https://www.octadecimal.com/*` → `https://octadecimal.com/${1}` with HTTP `301` preserving path and query string (Decision 3).
    - Run exact post-cutover `curl -I` and browser smoke checks covering `https://octadecimal.com/` (200, security headers, no `X-Robots-Tag: noindex`), `https://www.octadecimal.com/about/?ref=test` (`301` → `https://octadecimal.com/about/?ref=test`), `/_astro/*` (`immutable` cache header), `https://<project>.pages.dev/` (`X-Robots-Tag: noindex`), `/robots.txt`, `/sitemap-index.xml`, `/sitemap-0.xml`, custom `404.html` (HTTP 404), and `/archive/` → `/#catalog` `301` once `unified-project-catalog/3` lands (Decision 3).
  - **6. Two-tier rollback procedure:** Tier 1a instant edge rollback in Cloudflare Pages → Deployments → **Rollback to this deployment**; Tier 1b `git revert` PR on `main` so the next verified CI run stays aligned; Tier 2 full hosting rollback by restoring the saved pre-cutover `@` and `www` DNS records and removing/pausing the custom domain binding (Decision 4).
  - **7. Protect `main` branch (GitHub Ruleset):** Exact settings in GitHub → Settings → Rules → Rulesets targeting `main`: require a pull request before merging with `0` required approvals (preserving solo `merge on green`), require status checks `Verify site` and `plans-check` to pass on the current head, explicitly omit `Deploy preview` and `Deploy production` from required checks (so fork PRs and pre-setup PRs are never blocked by legitimately skipped deploy jobs), and block direct pushes, force-pushes, and branch deletion (Decisions 4, 5).
- Updating `AGENTS.md`:
  - Update the `Branches and pull requests` and `Shared files and parallel slice boundaries` sections to reflect CI-gated Direct Upload deployment in `.github/workflows/ci.yml`, `public/_headers` shared ownership, the `CLOUDFLARE_DEPLOY_ENABLED` gate, and the `main` GitHub Ruleset policy (`Verify site` and `plans-check` required; conditional deploy jobs never required; never bypass branch protection once enabled) (Decisions 1, 3, 4, 5).

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`, and `npm run upshot -- plans check` all exit 0; review `README.md` and `AGENTS.md` to confirm job names (`Verify site`, `plans-check`, `Deploy preview`, `Deploy production`), secret/variable names, and header checks match Slices 1 and 2 verbatim.

## Considered and set aside

- **Cloudflare Pages Git Integration (Decision 1):** Rejected because connecting the repo directly in Cloudflare causes double builds (GitHub Actions + Cloudflare) and deploys `main` in parallel with GitHub Playwright E2E instead of gating production deployments on verified E2E runs.
- **Cloudflare Workers Static Assets (`wrangler deploy`) (Decision 1):** Rejected because `wrangler.jsonc` configuration and Workers preview-URL plumbing add unnecessary complexity for a pure static Astro showcase site.
- **GitHub Pages, Vercel, or Netlify (Decisions 1, 3):** Rejected because `octadecimal.com` DNS is already hosted on Cloudflare (`pat.ns.cloudflare.com`, `rick.ns.cloudflare.com`), and GitHub Pages lacks server-side `_redirects` (required by `unified-project-catalog/3`) and custom `_headers`.
- **Strict hash-pinned `script-src` Content Security Policy (Decision 3):** Rejected because `BaseLayout.astro` uses an inline no-FOUC theme initialization script and an inline `data:` SVG favicon; maintaining CSP hashes across theme-script edits creates brittle maintenance coupling for marginal benefit on a static portfolio site.
- **CLI/IaC Cloudflare & DNS provisioning (Decision 4):** Rejected because automating project creation, custom domain binding, and Redirect Rules would require broader Cloudflare API token permissions (`Zone:Edit`, `DNS:Edit`, `Single Redirects:Edit`) rather than a minimal `Account → Cloudflare Pages → Edit` deploy token.

## Risks

- **Local `astro preview` does not enforce Cloudflare Pages `_headers` (Slice 1):** Playwright runs against `astro preview`, which ignores `_headers`. Mitigated by parsing and validating `public/_headers` syntax and Cloudflare limits in `tests/unit/headers.test.ts`, verifying `dist/_headers` byte-parity and `/_astro/*` asset emission in `tests/e2e/deploy-assets.spec.ts`, and including exact live `curl -I` header checks in Slice 3's pre-DNS and post-cutover runbook.
- **Silent deploy skip after cutover if secrets break (Slice 2):** Gating deployment on `secrets.CLOUDFLARE_API_TOKEN != ''` would silently turn an accidentally deleted secret into a green skipped run. Mitigated by separating opt-in activation (`vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'`) from secret presence validation so missing `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` fails loudly once deploys are enabled.
- **Production deploy cancellation or non-`main` `workflow_dispatch` (Slice 2):** Unconditional `cancel-in-progress: true` could abort an active production deploy when two PRs merge in quick succession, and manual `workflow_dispatch` can be triggered from any branch in GitHub's UI. Mitigated by setting `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`, failing `deploy-production` loudly unless `github.ref == 'refs/heads/main'`, and using `pr-<number>` preview branch names that cannot collide with `main`.
- **Wrangler metadata lookup without `.git` in deploy jobs (Slice 2):** Downloading only the `site-dist` artifact skips `actions/checkout`, so Wrangler cannot infer Git metadata from `.git`. Mitigated by passing `--project-name`, `--branch`, `--commit-hash`, and `--commit-dirty=false` explicitly to `wrangler pages deploy`.
- **Blocked merges from required conditional checks or fork PR secret exposure (Slices 2, 3):** Requiring `Deploy preview` or `Deploy production` in the `main` Ruleset would block fork PRs and pre-cutover PRs when those jobs legitimately skip. Mitigated by running `verify` with read-only permissions, skipping `deploy-preview` on fork PRs at the job level, and documenting that the `main` Ruleset requires only `Verify site` and `plans-check`.
- **`www` → apex 301 Redirect Rule requires a proxied `www` DNS record (Slice 3):** Cloudflare zone Redirect Rules only execute for hostnames proxied through Cloudflare's edge. Mitigated by explicitly instructing the owner in Slice 3's runbook to confirm an orange-cloud proxied DNS record exists for `www.octadecimal.com` before testing the 301 redirect.
- **Docs overlap with active `unified-project-catalog/3` (Slice 3):** Both `cloudflare-pages-deploy/3` and `unified-project-catalog/3` update `README.md` and `AGENTS.md`. Mitigated by keeping Slices 1 and 2 100% file-disjoint from `unified-project-catalog`, leaving `public/_redirects` solely to `unified-project-catalog/3`, and scoping Slice 3's doc edits to deployment and branch-protection sections for clean rebasing.
