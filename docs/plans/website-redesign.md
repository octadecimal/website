# Website Redesign

**Status:** proposed

The owner approved `redesign@5` on Dec 19, 2026. All five slices are proposed.
The merge policy applies when the slices are picked for a build.

[Planning index](../plans.md)

**Goal** Visitors can see what Dylan Heyes builds, open eight selected projects,
explore the whole collection by year or domain, and search from any page.
The first useful milestone is the shared shell plus the new home page.

## Why

The current home presents all 30 dossiers in one numbered list with a desktop
preview. The terminal prompt duplicates project data, and the profile conflates
professional experience with time in casino iGaming. The approved design leads
with Dylan's own words and work, then gives visitors several routes into the
same projects.

The [original site](personal-website.md) and [catalog](unified-project-catalog.md)
plans describe earlier releases. The live source has 30 Markdown projects,
90 local screenshots, an empty `CATALOG_REPOS` and 32 canonical routes.
Some test names and contributor instructions still describe eight dossiers
and ten routes. Keep the existing URLs and correct that drift.

## Decisions

The owner confirmed these choices in the review of `redesign@5` and the
planning handoff.

1. Use the approved whole-site design. Lead with Dylan Heyes and the green-dot
   DH mark. Keep octadecimal as the handle and source identity. Replace the
   terminal decoration, prompt headings and JetBrains Mono with Inter
   (Dec 19, 2026).
2. Use Ink and Paper. Keep `t` for theme switching. Open project search with
   `/` or the header control. Replace the prompt and expand the footer
   (Dec 19, 2026).
3. Keep the study headline, intro, timeline and About paragraphs verbatim.
   Dylan is self-taught and has programmed since 1998. Distinguish 18 professional
   years from 16 in casino iGaming. Keep industry tenure on About and 100+
   regulated titles in its Background. Omit the 120M+ rounds claim site-wide,
   including metadata. The résumé site remains separate (Dec 19, 2026).
4. Use the four statistics in this order — **18** years building software
   professionally, **2009** oldest code in this index, **7** primary languages
   across 30 projects, **4** iterations of one daybed (Dec 19, 2026).
5. Select **01** Emotiona, **02** Upshot, **03** Folkstead, **04** Bloom,
   **05** Medspread, **06** Virtue Crew, **07** MLE Platform and **08** Bay
   Window Daybed. Homespace becomes **09**. Keep 10–30 unchanged and include
   all 30 in the year-grouped, filterable Full index (Dec 19, 2026).
6. Label the dossier action “Copy clone command” (Dec 19, 2026).
7. The owner approved all five slices for merge on green on Dec 19, 2026.
   For these slices this overrides the usual hands-on testing and merge
   approval pause. Keep the previews, checks and visual comparisons. Any
   remaining visible deviation still requires the owner's explicit approval
   before merge under [AGENTS.md](../../AGENTS.md).

## Approach and limits

Use the existing static Astro 5 routes and build-time Content Collection.
The study's hash router would lose per-project URLs and social previews.
Keeping both the prompt and search would duplicate project lookup. Derive
the views and search results from one validated collection and enhance
the static links with small, strict TypeScript modules. Keep local responsive
Astro images, semantic landmarks, visible keyboard focus, contrast and reduced
motion. Exclude SSR, external asset loads, edge or CI changes, edits to other
repositories and résumé changes.

**Existing automatic publishing** The repository had
`CLOUDFLARE_DEPLOY_ENABLED=true` on Dec 19, 2026. The existing
[workflow](../../.github/workflows/ci.yml) publishes same-repository PR previews
after verification. Each push to `main` can publish production after `Verify site`
and the live-head check, even for documentation-only changes with no visual
effect. Every merge must be independently shippable, including the new shell
around older page bodies and any mix of finished pages. This plan grants no
new deployment authority. Leave the workflow and settings alone and do not
trigger deployments manually.

**Proposed implementation choices** Migrate old dark preferences to Ink.
Refresh the identity assets and clean the Emotiona screenshot. Restyle the
existing Upshot badge and architecture SVG. Keep click-to-zoom on screenshots.
Retire peek navigation (`j`/`k`, arrows and numeric jumps) and the changing
label in the scrolled header. Use DH as shown for the new identity assets.
Keep the 404 recovery layout
in the new shell and remove terminal wording. Preserve optional dossier license,
video and archive information in the technical rail when present.

**Visual evidence** Each visual slice links the full approved revision so it can
be reviewed independently. Open the files in the merged plan checkout. Inter
and its OFL notice are embedded, and screenshots use relative paths into
`src/assets/projects/`. Preserve this baseline before replacing the Emotiona asset.
The offline copies omit Medspread public demo details and substitute an example
address for Quietly. The original approved study matches both original
Medspread summaries in `medspread.md`. Preserve those fields, including the
public demo instructions, in their existing uses for the transitional peek,
dossier Overview and description metadata. The new Medspread card uses only
its home tagline. Keep login details out of search, new surfaces and test
fixtures. Most study dossiers illustrate one screenshot. Production uses all
three from each entry. Use real destinations in place of placeholder links.

[PR #28](https://github.com/octadecimal/website/pull/28) updates Upshot's
screenshots and dossier tests. Use current `main` for production media,
ordering, captions and tab labels. Preserve that coverage when adapting
`projects.spec.ts` in Slices 1 and 3. Record media differences from the study.

The owner's revision 5 recheck covered the dark desktop home hero, statistics
and selected work. Earlier dossier and About reviews were desktop only. Offline
rendering checks confirm the saved copies and do not imply owner phone review.
Use the study CSS values, icons, copy, spacing and states, including the 1080px and
820px breakpoints. Exclude the purple study bar and its 38px offset everywhere.
Before opening each visual PR, pair matching browser captures of the affected
surfaces at 1440px and 390px in both themes, including the states in **Verify**.
Include pairs in the PR, identify any production-only states separately, fix
differences or list each with its reason, and obtain owner approval for remaining
visible deviations. Flag other conflicts with the study to the owner.

Check text contrast against the rendered backgrounds in both themes, including
hover, focus, selected and inactive states. Account for opacity and require at
least 4.5:1 for normal text and 3:1 for large text. Apply the smallest local
correction where needed. Include before and after ratios and the visible
changes in the comparison for owner approval.

**Verification for every slice** Start behavior changes with a focused failing
test and record its passing result after implementation. Migrate obsolete
assertions in the same PR as the behavior. Keep checks meaningful at each merge.
Run `npm run check`, `npm run test:unit`, `npm run build`,
`npm run upshot -- plans check` and the affected Playwright journeys against
`dist/`. Use the full Playwright suite in CI. Before UI PRs, verify the feature
worktree preview on desktop and phone and share local and Tailscale links with
a short checklist. Require `Verify site` and `plans-check` on the current head.

## Slices

Slice 1 establishes the shared layout, order, data and browser behavior. Then
Slices 2, 3 and 4 can start together, each owning its page and spec. Prioritize
home for the first milestone. Slice 5 verifies cross-page navigation and updates
contributor guidance after all three page changes.

### Slice 1 — Shared shell, project search and content

- **Status:** merged in #31
- **Merge:** on green

Added the shared DH header, Ink and Paper themes, keyboard project search,
expanded footer and identity assets. Updated the profile, project order,
Emotiona media and 404 recovery while preserving the existing page bodies.

Rules:

- Derive project order, search, statistics and eligible links from the
  validated collection. Keep raw IP addresses out of public actions and
  use a repository fallback in frames.
- Keep main full width. Use the shared wrapper inside sections, bundled
  variable Inter, Ink and Paper, visible focus and 44px targets. Protect
  editable fields and other dialogs from shortcuts.

### Slice 2 — Home, selected work and full index

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 1

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/29 (2eec0c2e9a8a945b977e7fbba0c6e79c7c683295) on 2026-12-19.

Mockup: [Home at redesign@5](mockups/website-redesign/2.html)

**Outcome** The landing page shows the approved introduction, timeline, four
statistics, eight selected projects and every dossier in chronological groups.

**Changes for members** A timeline and illustrated cards replace the preview
panel. Each project opens directly. The Full index can be filtered by domain.

Home needs Slice 1's order, profile, tokens and shared frame rules.
This slice owns `src/pages/index.astro`, `src/components/home/`,
`src/scripts/home-index.ts`, `src/styles/index-rows.css` and `home.spec.ts`.

- Replace the transitional home wrapper with a full-width `.hero` and glow,
  with separate inner wrappers for hero content, selected work and index.
  Render the kicker, two-tone headline, intro and résumé, GitHub and LinkedIn
  actions from the approved content. Build the 18 year columns including gaps,
  one accessible linked dot per project, hover/focus labels and status legend.
  Keep adjacent targets distinct and include name, year and status in each
  accessible label. Provide an equivalent large link in the index.
  Derive the range, project and language counts from content. Keep professional
  years separate from the timeline length (Decisions 3–4).
- Use the six-column Selected work grid with a full-width Emotiona lead
  including summary and stack, four half-width cards and three smaller cards.
  Use tinted local screenshot frames, category, index, status, home tagline
  and independent site link or year. Stack at phone widths. Remove Dossier
  Peek, its hints, shortcuts and unused row styles (Decision 5).
- Link Full index to `#index`. Render all rows statically by descending year,
  then ascending project number within years. Use sticky year headings on
  desktop, compact phone thumbnails, and horizontally scrollable phone
  filters. Filter only index rows. Keep chip totals, hide empty year groups,
  show pressed state and restore all on reset. With JavaScript disabled,
  every project remains reachable.

**Verify** In `home.spec.ts` check exact copy, statistic order, 30 dot targets,
the ten-dot 2026 column, all card destinations and independent external links,
year groups and all 30 unique rows. Exercise All (30), Platforms (5), Developer
Tools (7), Games & Math (17) and Physical Craft (1) with pointer and keyboard.
Compare initial, hovered/focused, filtered and reset states. Check the glow
extends past the content gutters without clipping at 1440px. Check edge
tooltips, the cleaned Emotiona image, accessible full-size index links for
every small dot, tab order, reduced motion, phone scrolling and static HTML.

### Slice 3 — Project dossiers and gallery

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 1

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/29 (2eec0c2e9a8a945b977e7fbba0c6e79c7c683295) on 2026-12-19.

Mockup: [Project view at redesign@5](mockups/website-redesign/3.html)

**Outcome** All 30 static dossiers share an illustrated gallery, technical
rail and navigation that agree with the selected work and search.

**Changes for members** Thumbnails switch screenshots and diagrams. A facts
strip, site and source links, clone action, adjacent arrows and next project
card replace the old command-style page.

The pager, media frames and dialog shortcuts require Slice 1's ordering,
frame and search behavior. This slice owns `src/pages/projects/[slug].astro`,
`src/components/project/`, `src/components/ProjectSchematic.astro`,
`src/scripts/project-dossier.ts` and `projects.spec.ts`.

- Use the breadcrumb, index/total, cyclic arrows, title, full tagline,
  Visit when eligible, GitHub and “Copy clone command”. Keep GitHub primary
  without a site. Copy the real repo command, announce success only on
  successful copy, reset the label and offer manual copy if both clipboard
  and fallback fail (Decisions 5–6).
- Show Status, Year, Domain and Repository. Pair the captioned stage with
  three optimized local screenshots and a fourth architecture tab using
  the real three-layer SVG. Keep thumbnails, accessible tab names, active
  panel, caption and counter synchronized. Zoom only raster images and
  restore focus after dismissal. Preserve per-project social images.
- Render Overview, Architecture and Highlights alongside sticky Languages,
  Stack and Links. Preserve the language percentages and optional details.
  Stack on phones, then close with the framed next project matching the pager.

**Verify** Exercise `projects.spec.ts` for exact counters and destinations
across all 30, including 05–10 and Breeze ↔ Emotiona. Compare Upshot's default,
alternate and architecture tabs, copied state, technical rail and next card.
Check inactive thumbnail labels. The study's 0.72 button opacity yields about
3.68:1 in Ink and 3.43:1 in Paper. Dim only the image if needed. Verify
Medspread's Overview and description metadata against its source summary.
Check Emotiona, Quietly and a long name on phones. Test real and denied copy,
tab arrows/Home/End, caption and counts, keyboard zoom, focus return, Escape,
backdrop and interaction with search. Check no empty images or IP links.

### Slice 4 — About and résumé handoff

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 1

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/29 (2eec0c2e9a8a945b977e7fbba0c6e79c7c683295) on 2026-12-19.

Mockup: [About at redesign@5](mockups/website-redesign/4.html)

**Outcome** About presents the approved biography, career context, focus
areas and stack with direct links to the full résumé.

**Changes for members** A profile column and readable background replace
the manual-page layout. Work history and downloads remain on dylanheyes.com.

This slice uses Slice 1's revised profile fields, shared type and sticky
header offset. It owns `src/pages/about.astro` and `secondary-pages.spec.ts`.

- Use the sticky identity column with role, location, programming since
  1998, professional and industry tenure, GitHub, LinkedIn and résumé.
  Reproduce the two-tone statement, three Background paragraphs, four
  numbered focus areas, slash-separated stack and résumé panel (Decision 3).
- Stack the columns on phones. At 390px the study's unbroken Core stack
  makes the document 660px wide in both themes. Allow wrapping at separators
  without changing the order or type. Show this visible correction in the
  comparison for owner approval.

**Verify** In `secondary-pages.spec.ts` compare top, scrolled profile, stack
and handoff at both widths. Check exact words and chronology, eight stack
items, four focus areas, real profile and résumé URLs, visible focus, no
horizontal overflow and no rounds claim. Preserve the archive redirect
assertions and correct the stale test title to show the actual `/` destination.

### Slice 5 — Cross-route verification and contributor guidance

- **Status:** in progress
- **Merge:** on green
- **Depends on:** Slice 2, Slice 3, Slice 4

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/29 (2eec0c2e9a8a945b977e7fbba0c6e79c7c683295) on 2026-12-19.

**Outcome** The site audit follows real journeys through the completed pages
and the repository map, tests and launch checks describe the same site.

The joined journey needs all three finished page layouts. This slice owns
`tests/e2e/site-audit.spec.ts` after Slice 1, `README.md` and `AGENTS.md`.

- Verify home filter → dossier → adjacent project → About → search → dossier
  → Work (home) with persistent themes. Cover 32 canonical routes plus 404 recovery,
  unique metadata, local OG assets, robots and sitemap, trailing slashes,
  no placeholder or retired links, no terminal UI or rounds claim, accessible
  controls, stable scrolling and zero document overflow in both themes.
- Update route counts, shared ownership, component and script map, Inter,
  shortcuts, content ordering, media, preview, test and smoke-check guidance.
  The checked-in `public/_redirects` and assertions send both archive spellings
  to `/` with 301. Correct obsolete `/#catalog` documentation and audit labels
  without changing edge behavior. Preserve release and deployment safeguards.

**Verify** Run the site audit and deployment asset checks, check navigation
with scripts disabled, inspect generated HTML and confirm `dist/_redirects`
and `dist/_headers` match the public files. Confirm the updated instructions
reference actual scripts, files and tests. CI runs the complete browser suite.

## Considered and set aside

- Patent counts felt self-congratulatory. Career dates, industry tenure and
  regulated titles belong in prose or profile details. Rounds stay on the
  résumé. The four chosen statistics won over a live-site count or three
  cells because they include the range of projects and a personal detail.
- A single site-wide replacement would combine every route and browser test
  in one review. The shared shell first keeps the page changes independently
  verifiable and lets the new home ship before every dossier detail is ready.
