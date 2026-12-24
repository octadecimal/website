# Repository instructions

## Workflow and repository map

- Start development work with `upshot:upshot-start` and follow the workflow it selects.
- Start with [the planning index](docs/plans.md), then read only the plans the task needs and their dependencies. Plans live in `docs/plans/`, one file per plan.
- Run plan tools through the pinned script in [package.json](package.json):
  - Validate plans and index: `npm run upshot -- plans check`
  - List slice states: `npm run upshot -- plans status`
  - List ready slices: `npm run upshot -- plans ready`
- The root `package.json` `scripts.upshot` entry is the sole Upshot pin and must use a full 40-character commit SHA; never copy the SHA into other files.
- Repository map:
  - `src/pages/` — 34 canonical Astro routes (`/`, `/about/` and 32 `/projects/[slug]/` dossiers), plus `404.html`.
  - `src/components/` — page-scoped (`home/`, `project/`) and shared search, frame, diagram and badge components. `src/layouts/BaseLayout.astro` owns the header, footer and theme initialization.
  - `src/content/projects/` and `src/lib/project-schema.ts` — project dossiers and frontmatter validation schema.
  - `src/assets/projects/` — local bundled project images.
  - `src/scripts/` — `shell.ts` for search and theme shortcuts (`/` and `t`), `home-index.ts` for shareable domain filters, `project-compact.ts` for the sticky project pager, and `project-dossier.ts` for gallery, zoom and clone controls.
  - `src/styles/` — design tokens (`tokens.css`) and Full index row styles (`index-rows.css`).
  - `src/data/site.ts`, `src/lib/projects.ts` and `src/lib/search.ts` — site metadata, ordered project data and search matching.
  - `public/_headers` and `public/_redirects` — Cloudflare Pages edge caching/security/`noindex` headers and HTTP 301 redirects from `/archive` and `/archive/` to `/` and from `/projects/scenerra` and `/projects/scenerra/` to `/projects/scenaria/`.

## Implementation

- Build as a static Astro 5 site targeting Cloudflare Pages (`dist/`). Keep pages static with zero or minimal client-side JavaScript; prefer semantic HTML and CSS over client scripts unless interaction genuinely requires JS, and never assume a Node or SSR runtime.
- Write TypeScript in `src/` and `tests/` following [tsconfig.json](tsconfig.json) (`astro/tsconfigs/strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitOverride`). Validate external or content inputs at trust boundaries (`src/lib/project-schema.ts`, URL/query parameters) before using them as application types.
- Use [tokens.css](src/styles/tokens.css) for colors, spacing, and typography, and keep variable Inter bundled locally (`@fontsource-variable/inter`).
- Preserve accessibility and keyboard UX across the shared shell, index and dossiers: use semantic landmarks/controls, maintain keyboard navigation and visible focus states, respect color contrast, and honor `prefers-reduced-motion`.
- Keep project dossier copy, tech stacks, metrics, and links in `src/content/projects/*.md` and `src/data/site.ts` grounded in the actual repositories—never invent claims.
- Keep two-digit project numbers as internal keys and display them only on the eight Selected work cards. Order Selected work and search by ascending number. Group the Full index by descending year and ascending number within each year. Selected dossiers cycle within 01–08. Other dossiers cycle through the entire unfiltered Full index, regardless of how visitors reached them.
- Never introduce runtime image hotlinks to `raw.githubusercontent.com`; bundle local assets under `src/assets/projects/` and optimize them at build time with Astro `<Image />`. Dossiers render screenshots in content order followed by an architecture tab. Upshot has six screenshots, Medspread and Tapjob have five, Emotiona has four, and each other dossier has three.
- Identify the constraints the change must satisfy. Choose the simplest design that makes the required behavior easy to predict. Within the scope of the change, keep or add complexity only when you can explain which constraint it serves.
- Clean as you go. When you touch a file and spot a small improvement to readability, correctness, or maintainability, make it if it fits the scope of the task and you can verify it alongside the main change.

## Approved mockups

An approved mockup is the visual specification for the change it covers.

- Match the approved revision's layout, spacing, sizes, colors, typography, icons, copy, and interaction states at every width it shows. Copy its CSS values rather than reinterpreting them. Only its sample data is illustrative.
- Commit the approved revision with its plan as `docs/plans/mockups/<plan>/<slice-id>.html` and link it from the slice. It stays until the slice's own pull request, which the owner tests, replaces the slice with its summary.
- Before opening the pull request, capture the implementation and the mockup at the same widths and states, and include the pairs in the pull request. Fix every difference, or list each remaining one with its reason. Any visible deviation needs the owner's approval before merge.
- When a mockup conflicts with existing code or another plan, ask the owner instead of choosing silently.

## Verification

- Dev server: `npm run dev`
- Preview built `dist/`: `npm run preview`
- Fast checks (before each draft push): `npm run check` and `npm run test:unit`
- Before marking a PR ready, run `npm run check`, `npm run test:unit`, `npm run build`, `npm run upshot -- plans check` and the affected Playwright suites against `dist/`. CI runs the full `npm run test:e2e` suite.
- Targeted Playwright E2E suites by area:
  - Shell & sticky header: `npx playwright test tests/e2e/shell.spec.ts`
  - Home page: `npx playwright test tests/e2e/home.spec.ts`
  - Project dossiers: `npx playwright test tests/e2e/projects.spec.ts`
  - About page & `/archive/` redirect config: `npx playwright test tests/e2e/secondary-pages.spec.ts`
  - 34-route audit, joined navigation, no-script navigation and 404 recovery: `npx playwright test tests/e2e/site-audit.spec.ts`
  - Cloudflare Pages `_headers` & `/_astro/` assets: `npx playwright test tests/e2e/deploy-assets.spec.ts`
- Every slice includes the automated unit and/or Playwright E2E checks listed in its `Verify` section and keeps `npm run upshot -- plans check` passing.

## Local previews

- For UI or layout changes, start `npm run dev` or `npm run preview` from the feature worktree on its own port, check desktop and phone widths in Ink and Paper, and keep the preview available through review if requested.
- Share demo and test previews over Tailscale for phone or remote review, for example with `tailscale serve --bg http://127.0.0.1:<port>`. Remove the preview's share when it stops. Keep previews with operator data local.
- For UI review, share both the local URL and the Tailscale HTTPS URL as clickable Markdown links alongside a short verification checklist with expected results.
- Record the processes you start. Before stopping a process, verify that it belongs to your preview (using its recorded PID or confirming the listener on your preview port belongs to your worktree).

## Branches, commits, and pull requests

- Submit changes through pull requests. Do not push directly to `main`.
- Branch names carry no personal prefix: use `plan-<subject>`, `<plan>-<id>`, and `build-<plan>`.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit subjects and squash-merge titles (for example, `feat: add dossier filter`, `fix: restore row focus ring`, `docs: update planning index`).
- Never attribute commits, pull requests, reviews, or comments to an AI model or provider. Omit `Co-Authored-By` trailers, generated footers, and AI names, signatures, and email addresses, including those added by tooling.
- There is no merge queue. Merge only after both required checks—`Verify site` ([ci.yml](.github/workflows/ci.yml)) and `plans-check` ([plans-check.yml](.github/workflows/plans-check.yml))—pass for the current PR head, the slice's merge policy is satisfied, the owner tests the change, and the owner explicitly approves the tested revision. Carry approval forward after a conflict-free base-only update only when the diff is unchanged and the base changes do not affect tested behavior. Record both the tested and green SHAs in the merge handoff.
- `main` GitHub Ruleset policy (configured manually per [deployment checklist](docs/deployment.md)): require pull requests before merging with `0` required approvals (preserving solo `merge on green`), require `Verify site` and `plans-check` to pass on the current head, and block direct pushes, force-pushes, and branch deletion. **Never** add conditional deploy jobs (`Deploy preview`, `Deploy production`) as required status checks on `main` (fork PRs and pre-cutover PRs legitimately skip them). Once branch protection or a ruleset is enabled on `main`, never bypass it.
- CI-gated Cloudflare Pages Direct Upload ([ci.yml](.github/workflows/ci.yml)): `Verify site` builds and Playwright-verifies `dist/` once with read-only, secret-free permissions and uploads `site-dist` on non-fork runs. Conditional `Deploy preview` (same-repo PRs) and `Deploy production` (`main` push and `workflow_dispatch` on `main`, enforcing `refs/heads/main` and live `main` HEAD freshness) are gated on repository variable `CLOUDFLARE_DEPLOY_ENABLED=true`. Before manual setup enables that variable, deploy jobs skip cleanly with a notice; once enabled, missing `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` secrets or upload/environment mismatches fail loudly.
- Cloudflare Pages Direct Upload project creation (`octadecimal-website` with `--production-branch main`), API token minting, GitHub Secrets/Variables activation (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, optional `CLOUDFLARE_PAGES_PROJECT`, `CLOUDFLARE_DEPLOY_ENABLED`), `octadecimal.com` custom domain binding, `www` → apex `301` Redirect Rule, DNS cutover, and `main` Ruleset activation are manual owner steps outside pull requests and CI (see [deployment checklist](docs/deployment.md)).

## Shared files and parallel slice boundaries

- Foundation and site-wide files include build and test configuration, `BaseLayout.astro`, `tokens.css`, `ProjectSearch.astro`, `shell.ts`, the content collection and schema, and project data in `src/lib/` and `src/data/`. Coordinate shared changes through a foundation or integration slice. The redesign established the current shell in `website-redesign/1`.
- Edge configuration, CI deployment workflows, and repository docs (`public/_headers`, `public/_redirects`, `.github/workflows/ci.yml`, `.github/workflows/plans-check.yml`, `README.md`, `AGENTS.md`) are shared site-wide surfaces—coordinate changes through dedicated slices rather than editing them from parallel feature slices. `public/_headers` and `.github/workflows/ci.yml` invariants are guarded by `tests/unit/headers.test.ts`, `tests/e2e/deploy-assets.spec.ts`, and `tests/unit/workflow.test.ts`.
- Keep parallel page changes in disjoint routes, page-scoped components and scripts, and their separate Playwright specs. In the redesign, `website-redesign/2` covers home (`home.spec.ts`), `/3` covers dossiers (`projects.spec.ts`), `/4` covers About (`secondary-pages.spec.ts`), and `/5` covers the combined site audit and contributor guidance.
