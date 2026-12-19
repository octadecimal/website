# Cloudflare Pages Deployment

**Status:** complete

Completed on Dec 18, 2026. All 3 slices merged in PRs #15, #16, and #20.

[Planning index](../plans.md)

**Goal** Deliver CI-gated, zero-downtime static deployments of `octadecimal.com` to Cloudflare Pages from GitHub Actions (`wrangler pages deploy dist`) with automatic same-repo PR preview deployments, hardened caching and security headers (`public/_headers`), `main` branch protection compatible with solo `merge on green`, and an exact manual Cloudflare/DNS cutover and two-tier rollback runbook.

## Why

The Astro rebuild (`personal-website`) established local and CI verification, but deployment, edge headers, and `main` branch guardrails are still incomplete:

- **Verification-only CI with no deployment pipeline:** `.github/workflows/ci.yml` currently runs only `Verify site` (`astro check`, Vitest, `astro build`, Playwright E2E) and does not upload artifacts, publish PR previews, or deploy `main` to Cloudflare Pages.
- **Outdated Git Integration runbook:** `README.md` currently documents Cloudflare Pages **Connect to Git**, which double-builds the site (GitHub Actions + Cloudflare) and deploys `main` in parallel with GitHub Playwright E2E instead of gating production releases on verified builds.
- **Missing edge caching, security, and `.pages.dev` `noindex` headers:** The repository has no `public/_headers` file, so `/_astro/*` content-hashed assets lack explicit `immutable` caching, HTML/static responses lack baseline security headers, and the production `<project>.pages.dev` alias would be crawlable alongside `octadecimal.com`.
- **Cloudflare edge ready, GitHub `main` unprotected:** `octadecimal.com` nameservers already point to Cloudflare (`pat.ns.cloudflare.com`, `rick.ns.cloudflare.com`, with `@` and `www` currently serving a live site behind Cloudflare-proxied IPs `104.21.6.141` and `172.67.155.14` over both HTTP and HTTPS), while GitHub `main` currently has no branch protection or ruleset configured (`404` / `[]`).

## Decisions

1. **CI-gated Cloudflare Pages Direct Upload (`wrangler pages deploy dist`):** Deploy `octadecimal.com` from GitHub Actions to Cloudflare Pages via Direct Upload gated behind `Verify site` (`astro check`, Vitest, `astro build`, Playwright E2E) so the Astro site builds once per CI run and only verified `dist/` artifacts reach Cloudflare Pages (user, Dec 18, 2026).
2. **Deploy triggers, PR previews, and fork safety:** Pushes to `main` (after `Verify site` passes) deploy to Cloudflare Pages production (`octadecimal.com`); same-repo `pull_request` runs (after `Verify site` passes) deploy to a Cloudflare Pages preview URL (`*.pages.dev`) surfaced on the PR, while fork PRs still run `Verify site` and cleanly skip deploy with zero secret exposure; manual `workflow_dispatch` on `main` triggers an on-demand verified production deploy without needing an empty commit (user, Dec 18, 2026).
3. **Apex canonical routing, `www` 301 redirect, and `public/_headers`:** Keep `https://octadecimal.com` canonical (matching `astro.config.mjs`) and redirect `https://www.octadecimal.com/*` → `https://octadecimal.com/${1}` (HTTP 301 preserving path and query) via a Cloudflare zone Redirect Rule. Ship `public/_headers` with immutable `/_astro/*` caching (`Cache-Control: public, max-age=31536000, immutable`), baseline security headers on `/*` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, explicitly omitting a brittle hash-pinned `script-src` CSP because `BaseLayout.astro` uses an inline no-FOUC theme script and an inline `data:` SVG favicon), and `X-Robots-Tag: noindex` on `.pages.dev` hosts (`https://:project.pages.dev/*`). Leave `public/_redirects` untouched so `unified-project-catalog/3` retains sole ownership of `/archive` → `/#catalog` 301 redirects (user, Dec 18, 2026).
4. **Manual Cloudflare/DNS setup boundary, pre/post-cutover CI gating, rollback, and protected `main`:** Creating the Cloudflare Pages Direct Upload project (proposed default name `octadecimal-website`), minting a least-privilege Cloudflare API token scoped only to `Account → Cloudflare Pages → Edit`, configuring GitHub Secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) and enabling the deploy gate, binding `octadecimal.com`, adding the `www` → apex 301 Redirect Rule, and performing DNS cutover remain manual owner steps outside PRs and CI. Before manual setup is enabled, CI must stay green (`Verify site` + `plans-check` pass while deploy skips cleanly with a clear notice); once enabled, missing secrets or deploy failures must fail loudly. Support two-tier application rollback (instant Cloudflare Pages dashboard rollback + `git revert` on `main`) plus full cutover rollback by restoring saved pre-cutover `@` and `www` DNS records. Protect `main` with a GitHub Ruleset requiring PRs and passing `Verify site` + `plans-check` (`0` required human approvals so solo `merge on green` works, blocking direct pushes, force-pushes, and branch deletion), never marking conditional deploy jobs as required status checks on `main` (user, Dec 18, 2026).
5. **Merge policy:** `Merge: on green` throughout plan, build, and slices (user, Dec 18, 2026).

## Slices

**Parallel execution & shared-surface ownership:** Slices 1 and 2 touch completely disjoint files (`public/_headers` + dedicated header/deploy-asset tests vs. `.github/workflows/ci.yml` + workflow unit tests) and **can run in parallel**, with zero file overlap against active `unified-project-catalog` slices (`src/`, `public/_redirects`, `tests/unit/content.test.ts`, `tests/unit/commands.test.ts`, and existing E2E specs). Slice 3 depends on `Slice 1`, `Slice 2`, and `unified-project-catalog/3` so it is the sole final editor of `README.md`'s `Manual Launch Checklist` and `AGENTS.md`—replacing the superseded Connect-to-Git runbook with Direct Upload while preserving `unified-project-catalog/3`'s 10-route, 8-dossier, and `/archive/` 301 checks and referencing Slices 1 and 2's exact shipped jobs, variables, and header checks with zero semantic merge conflict.

### Slice 1: Edge headers (`public/_headers`) & static build/header verification

- **Status:** merged in #15
- **Merge:** on green

Added Cloudflare Pages edge headers in `public/_headers` (copied verbatim to `dist/_headers` by Astro) with immutable `/_astro/*` caching, baseline security headers on `/*` without a brittle `Content-Security-Policy`, and `X-Robots-Tag: noindex` on `https://:project.pages.dev/*`, backed by dedicated `tests/unit/headers.test.ts` and `tests/e2e/deploy-assets.spec.ts` specs.

Rules:

- `public/_headers` sets `Cache-Control: public, max-age=31536000, immutable` on `/_astro/*`, baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`) on `/*` with no `Content-Security-Policy` header, and `X-Robots-Tag: noindex` on `https://:project.pages.dev/*` while leaving `octadecimal.com` indexable and `public/_redirects`, `public/robots.txt`, and `public/og-default.png` untouched.
- `tests/unit/headers.test.ts` validates Cloudflare Pages `_headers` limits (`<= 100` rules, `<= 2000` chars/line), required rules/values, and `octadecimal.com` indexability; `tests/e2e/deploy-assets.spec.ts` asserts `dist/_headers` matches `public/_headers` byte-for-byte and built CSS/JS/image/font assets on `/` resolve under `/_astro/`.

### Slice 2: CI-gated Cloudflare Pages Direct Upload workflow

- **Status:** merged in #16
- **Merge:** on green

Updated `.github/workflows/ci.yml` to build and Playwright-verify `dist/` once in read-only `Verify site`, upload `site-dist` on non-fork runs, emit a pre-cutover notice when `CLOUDFLARE_DEPLOY_ENABLED != 'true'`, and hand the verified artifact to gated `Deploy preview` (same-repo PRs with sticky comment and `preview` environment) and `Deploy production` (`main` push / `workflow_dispatch` with `refs/heads/main` + live HEAD freshness guards and `production` environment) jobs using `cloudflare/wrangler-action@v4`, verified by deterministic YAML workflow invariant tests in `tests/unit/workflow.test.ts`.

Rules:

- `.github/workflows/ci.yml` keeps top-level `permissions: { contents: read }`, keeps `verify` (`Verify site`) secret-free and read-only, triggers on `push` (`main`), `pull_request`, and `workflow_dispatch`, and scopes `concurrency.cancel-in-progress` to `${{ github.event_name == 'pull_request' }}`.
- `verify` uploads verified `dist/` as `site-dist` (`retention-days: 1`, `if-no-files-found: error`) after `npm run test:e2e` on non-fork runs and emits a `::notice::` when `vars.CLOUDFLARE_DEPLOY_ENABLED != 'true'`.
- `deploy-preview` (`Deploy preview`) and `deploy-production` (`Deploy production`) both declare `needs: verify`, gate solely on `vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'` (never skipping on missing secrets), validate `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` loudly before calling `cloudflare/wrangler-action@v4` (`id: pages`), download `site-dist` without checking out or rebuilding, pass explicit `--project-name`, `--branch`, `--commit-hash`, and `--commit-dirty=false`, and assert `steps.pages.outputs.pages-environment` (`preview` vs `production`).
- `deploy-preview` enforces `github.event.pull_request.head.repo.full_name == github.repository`, deploys `--branch=pr-${{ github.event.pull_request.number }}`, publishes GitHub Environment `preview`, and upserts a single `github-actions[bot]` PR comment keyed by `<!-- cloudflare-pages-preview -->`; `deploy-production` enforces `refs/heads/main` and verifies `${{ github.sha }}` matches live `refs/heads/main` HEAD via the GitHub REST API before deploying `--branch=main` to GitHub Environment `production` (`https://octadecimal.com`).
- `tests/unit/workflow.test.ts` parses `.github/workflows/ci.yml` with `yaml` and enforces these trigger, concurrency, permission, artifact-handoff, secret-validation, fork-guard, branch/HEAD-freshness, and `pages-environment` invariants in `npm run test:unit`.

### Slice 3: Deployment runbook, branch-protection guide & repository docs

- **Status:** merged in #20
- **Merge:** on green
- **Depends on:** Slice 1, Slice 2, unified-project-catalog/3

Replaced `README.md`'s superseded Cloudflare Pages Connect-to-Git launch checklist with the manual owner runbook for CI-gated Cloudflare Pages Direct Upload (`wrangler pages deploy dist`), preserving `unified-project-catalog/3`'s 10-route, 8-dossier, and `/archive/` `301` checks while adding least-privilege `Pages:Edit` token creation, CLI project setup (`--production-branch main`), GitHub Secrets/Variables activation, pre-DNS `.pages.dev` header checks, pre-cutover origin/binding audit, `octadecimal.com` apex binding + `www` `301` Redirect Rule cutover, two-tier rollback, and `main` GitHub Ruleset settings; updated `AGENTS.md` to match.

Rules:

- `README.md` documents the 7-step manual owner runbook for Cloudflare Pages Direct Upload (`npx wrangler pages project create octadecimal-website --production-branch main`, `Account → Cloudflare Pages → Edit` token, GitHub Secrets `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`, Variables `CLOUDFLARE_PAGES_PROJECT` / `CLOUDFLARE_DEPLOY_ENABLED=true`, pre-DNS `.pages.dev` checks, pre-cutover origin/binding audit + `octadecimal.com` apex binding + proxied `www` `301` Redirect Rule + Always Use HTTPS + `curl -I` smoke checks, two-tier rollback, and `main` Ruleset setup) while preserving the 10-route, 8-dossier, and `/archive/` `301` launch checks.
- `AGENTS.md` documents CI-gated Direct Upload in `.github/workflows/ci.yml` (`Verify site`, `Deploy preview`, `Deploy production`, `CLOUDFLARE_DEPLOY_ENABLED=true`), shared site-wide ownership of `public/_headers`, `public/_redirects`, `.github/workflows/ci.yml`, `.github/workflows/plans-check.yml`, `README.md`, and `AGENTS.md`, and the `main` GitHub Ruleset policy (`Verify site` and `plans-check` required with `0` approvals for solo `merge on green`; conditional deploy jobs never required; never bypass once enabled).

### Slice 4: Harden `_headers` unit and `/_astro/` asset E2E checks

- **Status:** proposed

**Outcome** `tests/unit/headers.test.ts` and `tests/e2e/deploy-assets.spec.ts` reject invalid Cloudflare Pages `_headers` rules, guarantee no `noindex` rule can ever match any `octadecimal.com` path, and fail if `/` loads any font outside `/_astro/`.

Found in post-merge review of PR #15 (`cloudflare-pages-deploy/1`). The shipped `public/_headers` file itself is valid; these follow-ups tighten the verification suites against three missed adversarial cases:

- **Apex `noindex` coverage (`tests/unit/headers.test.ts`):** Source: `docs/plans/cloudflare-pages-deploy.md`, Slice 1 (Decision 3), `"verifies https://octadecimal.com is never matched by a noindex rule"`. Currently only three URLs (`/`, `/about/`, `/projects/folkstead/`) are sampled, so a relative `noindex` rule such as `/projects/upshot/*` or `https://octadecimal.com/projects/emotiona/*` passes the suite. Update the test to assert that every rule emitting `X-Robots-Tag` containing `noindex` is host-scoped to a non-`octadecimal.com` host (never a relative path and never matching `octadecimal.com`).
- **Cloudflare `_headers` parser strictness (`tests/unit/headers.test.ts`):** Source: `docs/plans/cloudflare-pages-deploy.md`, Slice 1, `"validates Cloudflare Pages _headers structural limits (<= 100 rules, <= 2000 characters per line, valid indented Header: Value pairs, no malformed rule blocks)"`. The parser currently accepts `http://` rule patterns and patterns with multiple `*` wildcards, both of which Wrangler rejects as invalid header rules. Update the parser (and add unit test cases) to accept only relative `/` or `https://` patterns and reject patterns containing more than one `*` wildcard.
- **Full font response coverage (`tests/e2e/deploy-assets.spec.ts`):** Source: `docs/plans/cloudflare-pages-deploy.md`, Slice 1, `"checks that built stylesheet/script/image/font assets emitted by Astro on / resolve under /_astro/ so the /_astro/* cache rule matches real build output"`. The response listener currently records only `/_astro/` URLs and checks `.some()` for `.woff2?`, silently ignoring any font loaded from outside `/_astro/`. Record all same-origin font responses on `/` and assert that at least one font loads and every loaded font resolves under `/_astro/` with HTTP `200`.

**Verify** `npm run check`, `npm run test:unit`, `npm run build`, `npx playwright test tests/e2e/deploy-assets.spec.ts`, and `npm run upshot -- plans check` all exit 0.

### Slice 5: Harden CI workflow unit tests against inverted or weakened guards

- **Status:** proposed

**Outcome** `tests/unit/workflow.test.ts` structurally verifies the guard conditions, failure calls, and job `if:` expressions in `.github/workflows/ci.yml` so inverted or weakened security and freshness checks fail Vitest deterministically.

Found in post-merge review of PR #16 (`cloudflare-pages-deploy/2`). `.github/workflows/ci.yml` itself matches Slice 2; these follow-ups tighten `tests/unit/workflow.test.ts` against two missed adversarial cases:

- **Guard logic and failure enforcement (`tests/unit/workflow.test.ts`):** Source: `docs/plans/cloudflare-pages-deploy.md`, Slice 2, `"enforce workflow invariants deterministically in Vitest"` (`deploy-production` enforces `refs/heads/main`, verifies `${{ github.sha }}` matches live `refs/heads/main` HEAD before deploying, verifies `pages-environment == 'production'`; `deploy-preview` verifies `pages-environment == 'preview'`; both check required secrets before calling Wrangler). Current assertions only check substring presence inside step text, allowing inverted comparisons (`!=` → `=`, `!==` → `===`, `||` → `&&`) or non-failing calls (`core.setFailed` → `core.info`) to pass. Tighten assertions (or test parsed guard helpers) so mutating the secret validation operator, branch guard comparison, HEAD freshness comparison/`core.setFailed`, or `pages-environment` expected value/operator fails `workflow.test.ts`.
- **Job `if:` boolean structure (`tests/unit/workflow.test.ts`):** Source: `docs/plans/cloudflare-pages-deploy.md`, Slice 2 & Decision 1, `"`deploy-preview` enforces the same-repo fork guard (`head.repo.full_name == github.repository`)"`, `"Both `deploy-preview` and `deploy-production` depend on `needs: verify`"`, and `"only verified dist/ artifacts reach Cloudflare Pages"`. Job `if:` expressions are currently checked with `toContain` on individual fragments, so weakening `&&` to `||` in `deploy-preview` or prefixing `always() &&` in `deploy-production` still passes. Assert the full normalized `if:` boolean expressions (and explicitly reject `always()`, `failure()`, or `||`-weakened fork/gate guards).

**Verify** `npm run check`, `npm run test:unit` (including `tests/unit/workflow.test.ts`), `npm run build`, `npm run test:e2e`, and `npm run upshot -- plans check` all exit 0.

## Considered and set aside

- **Cloudflare Pages Git Integration (Decision 1):** Rejected because connecting the repo directly in Cloudflare causes double builds (GitHub Actions + Cloudflare) and deploys `main` in parallel with GitHub Playwright E2E instead of gating production deployments on verified E2E runs.
- **Cloudflare Workers Static Assets (`wrangler deploy`) (Decision 1):** Rejected because `wrangler.jsonc` configuration and Workers preview-URL plumbing add unnecessary complexity for a pure static Astro showcase site.
- **GitHub Pages, Vercel, or Netlify (Decisions 1, 3):** Rejected because `octadecimal.com` DNS is already hosted on Cloudflare (`pat.ns.cloudflare.com`, `rick.ns.cloudflare.com`), and GitHub Pages lacks server-side `_redirects` (required by `unified-project-catalog/3`) and custom `_headers`.
- **Strict hash-pinned `script-src` Content Security Policy (Decision 3):** Rejected because `BaseLayout.astro` uses an inline no-FOUC theme initialization script and an inline `data:` SVG favicon; maintaining CSP hashes across theme-script edits creates brittle maintenance coupling for marginal benefit on a static portfolio site.
- **CLI/IaC Cloudflare & DNS provisioning (Decision 4):** Rejected because automating project creation, custom domain binding, and Redirect Rules would require broader Cloudflare API token permissions (`Zone:Edit`, `DNS:Edit`, `Single Redirects:Edit`) rather than a minimal `Account → Cloudflare Pages → Edit` deploy token.

## Risks

- **Local `astro preview` does not enforce Cloudflare Pages `_headers` (Slice 1):** Playwright runs against `astro preview`, which ignores `_headers`. Mitigated by parsing and validating `public/_headers` syntax and Cloudflare limits in `tests/unit/headers.test.ts`, verifying `dist/_headers` byte-parity and `/_astro/*` asset emission in `tests/e2e/deploy-assets.spec.ts`, and including exact live `curl -I` header checks in Slice 3's pre-DNS and post-cutover runbook.
- **Silent deploy skip after cutover if secrets break (Slice 2):** Gating deployment on `secrets.CLOUDFLARE_API_TOKEN != ''` would silently turn an accidentally deleted secret into a green skipped run. Mitigated by separating opt-in activation (`vars.CLOUDFLARE_DEPLOY_ENABLED == 'true'`) from secret presence validation so missing `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` fails loudly once deploys are enabled.
- **Production deploy cancellation, stale re-runs, or non-`main` `workflow_dispatch` (Slice 2):** Unconditional `cancel-in-progress: true` could abort an active production deploy when two PRs merge in quick succession, manual `workflow_dispatch` can be triggered from any branch, and GitHub Actions re-runs of older `main` runs reuse their original `github.sha` and could silently revert production or undo a rollback. Mitigated by setting `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`, failing `deploy-production` loudly unless `github.ref == 'refs/heads/main'` AND `${{ github.sha }}` matches live `refs/heads/main` HEAD, and using `pr-<number>` preview branch names that cannot collide with `main`.
- **Direct Upload production branch mismatch (Slices 2, 3):** Cloudflare Dashboard's Direct Upload flow does not expose a production-branch selector, so a project whose production branch is not `main` would silently classify `--branch=main` uploads as `preview` while leaving `octadecimal.com` stale. Mitigated by creating the project manually with `npx wrangler pages project create octadecimal-website --production-branch main` (Slice 3) and asserting `steps.pages.outputs.pages-environment == 'production'` in `deploy-production` (Slice 2).
- **Wrangler metadata lookup without `.git` in deploy jobs (Slice 2):** Downloading only the `site-dist` artifact skips `actions/checkout`, so Wrangler cannot infer Git metadata from `.git`. Mitigated by passing `--project-name`, `--branch`, `--commit-hash`, and `--commit-dirty=false` explicitly to `wrangler pages deploy`.
- **Blocked merges from required conditional checks or fork PR secret exposure (Slices 2, 3):** Requiring `Deploy preview` or `Deploy production` in the `main` Ruleset would block fork PRs and pre-cutover PRs when those jobs legitimately skip. Mitigated by running `verify` with read-only permissions, skipping `deploy-preview` on fork PRs at the job level, and documenting that the `main` Ruleset requires only `Verify site` and `plans-check`.
- **Existing Cloudflare origin bindings and HTTP `www` cutover/rollback hazards (Slice 3):** `octadecimal.com` and `www.octadecimal.com` already serve a live site over both HTTP and HTTPS behind Cloudflare's proxy (potentially a Worker Custom Domain/Route or prior Pages binding). A DNS-only snapshot/rollback would miss detached Worker/Pages bindings or leave the `www` 301 Redirect Rule active during Tier 2 rollback, and an `https://`-only `www` rule without **Always Use HTTPS** would send plain `http://www` requests to an unbound placeholder record (`522`). Mitigated in Slice 3's runbook by snapshotting all DNS records + Worker/Pages bindings + Always Use HTTPS before cutover, matching `http.host eq "www.octadecimal.com"` (both HTTP and HTTPS) plus enabling **Always Use HTTPS**, testing `http://` and `https://` in smoke checks, and explicitly disabling the `www` Redirect Rule and restoring detached bindings in Tier 2 rollback.
- **`README.md` / `AGENTS.md` sequencing with `unified-project-catalog/3` (Slice 3):** Both `cloudflare-pages-deploy/3` and `unified-project-catalog/3` edit `README.md`'s `Manual Launch Checklist` and `AGENTS.md`. Mitigated by keeping Slices 1 and 2 100% file-disjoint and unblocked in parallel, leaving `public/_redirects` solely to `unified-project-catalog/3`, and adding `unified-project-catalog/3` to Slice 3's `Depends on:` so Slice 3 lands cleanly after it with zero semantic conflict.
