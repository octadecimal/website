# Site Polish

**Status:** proposed

The owner approved the Home, About, Project and zoom study `site-polish@1`
on Dec 20, 2026. All six slices are proposed. Design approval alone
does not authorize implementation.

[Planning index](../plans.md)

**Goal** Visitors can see what Dylan builds professionally and for fun,
reach him directly, find a relevant project, understand his work and inspect
its screenshots at their own pace.

## Why

The Dec 20 review of `c4111d5` at 1440px and 390px in Ink and Paper found
that a slide could change during a click. Zoom opened cropped and visitors
had to close it to switch images. Home emphasized gaps in public work and
offered no email address. On phone the first Selected work card started
about 2,300px down. Project pages repeated links and tooling without
explaining the work. Searching for React missed Folkstead.

## Decisions

The owner confirmed the following on Dec 20, 2026.

1. Replace the hero timeline with **Now building**. A small year chart in
   the Full index remains undecided.
2. Show **dheyes@gmail.com** as a visible `mailto:` link with Copy in the
   hero, on About and in the footer. The owner clarified on Dec 20, 2026
   that the footer must add Copy beside the email, matching Home and About,
   overriding the study's omission.
3. The owner requested a recommendation on numbering. The approved study
   confirms examples only. The full policy below remains a proposal.
4. Keep auto-advance, a progress line and Pause/Play. Pause for hover and
   focus. Stop on deliberate interaction until explicit Play. Lock the
   pressed image at `pointerdown`. Open fitted zoom with its own navigation.
5. Ground each project story in its existing content, repository README and
   the [résumé](https://www.dylanheyes.com/). Leave out collaborator claims,
   solo wording and role fields.
6. Keep the current Bay Window Daybed and MLE Platform images. Dylan will
   provide replacements for a later asset-only swap.
7. Dylan left MahiGaming in May 2026. Describe that work in the past tense.
   The hero availability line reads “Open to principal and architect roles,
   remote or in Las Vegas” with no final period.
8. Distinguish programming for fun since 1998, **18** professional years and
   **16** years in casino iGaming. The MahiGaming platform combined a custom
   game engine and a rich, interactive visual authoring environment. It
   replaced the legacy stack across four studios. 100+ games were built on
   it. Omit “shared runtime” from all MahiGaming copy.
9. Use “woodworking”. Keep programming for fun in the off-hours copy.
10. Use the approved study's copy verbatim, including punctuation. Remove
    em dashes everywhere on the site and enforce this on the built pages.
11. When the project H1 scrolls behind the header, show a compact project
    bar immediately below it. Use an IntersectionObserver.

**Proposed numbering and ordering rule** Merging this plan approves the
entire recommendation for Decision 3. Show numbers only on the eight
Selected work cards. Use a Selected tag in the index and named neighbours
on project pages. Keep two-digit numbers as internal keys. Search and Selected
work use ascending number. Selected projects cycle within 01–08. For any
other project take the adjacent rows of the entire unfiltered Full index,
wrapping at the ends, newest year first and ascending number within a year.
The current project determines the order regardless of entry point. This
means Previous from Mesh can lead to Daybed while Next from Daybed leads
to Emotiona.

## Scope and verification

This updates [Website Redesign](website-redesign.md) Decisions 3–4 for the
intro, About copy, timeline and statistics. Retain its Decision 3 exclusion
of the 120M+ rounds claim site-wide, including metadata. Keep the résumé
separate. Use only eligible public URLs and confine Medspread demo instructions
to their existing uses. Preserve 33 canonical routes plus 404, static Astro
output, local responsive images, bundled Inter, Ink and Paper, contrast, visible focus,
44px hit areas and reduced motion. Leave deployment and edge settings alone.

Each linked file preserves the same approved study. Hash links set the page
only on fresh open. Switch pages with the toolbar inside the study. Use Clean
mode and exclude toolbar, offsets, annotations, optional note and sample
omissions. Match its CSS values, spacing, icons, typography, states and copy.
Use real links and validated collection data for all 31 projects. The
Emotiona story marked draft requires source verification. Preserve static
links, accessible controls and working interactions where the study only
illustrates a state. Resolve any other conflict with the owner.

For the statistics and project facts grids, target direct child `div` cells
with `:first-of-type`, `:nth-of-type(odd)` and `:nth-of-type(n+3)` as shown.
Use `:nth-of-type(3)` for the full-width phone fact. Review-note spans
must never shift the padding, dividers or grid alignment.

**Every slice** Start with focused failing tests and update affected
assertions in the same PR. Run `npm run check`, `npm run test:unit`,
`npm run build`, `npm run upshot -- plans check` and the named Playwright
specs against `dist/`. CI runs the full suite. Before opening each PR,
capture matching before/after pairs at **1440px and 390px in Ink and Paper**
for the states listed below. Include pairs of approved mockup and implementation
at those widths and states wherever shown. Identify production-only states.
Fix differences or list each with its reason. Obtain explicit owner approval
for any visible deviation. Check the worktree preview and provide local and
Tailscale links with a short test checklist. Require owner testing and explicit
merge approval, plus green `Verify site` and `plans-check` on the current head.

## Slices

Each slice ships in one PR. Prioritize 1 and 2, with search (5) independent.
No slice requires a new artifact to begin testing. Coordinate integration as follows.

- Home (3) can start with curation, statistics and index tests against the
  current collection. Integrate 2's copy and contact actions in `HomeHero.astro`
  before 3's final layout measurements and visual comparison.
- Slice 4 owns the numbering integration, `AGENTS.md`, project schema, stories,
  ordering and filter behaviour. Slice 3 owns Home presentation and summaries,
  5 owns search. Serialize changes to the Home route, content and shared specs.
  Whichever lands later rechecks the affected filter, pager and search journeys.
- Slice 6 can start on frame and punctuation tests against today's site.
  Coordinate its edits with 1's viewer, 2's footer and 4's project route.
  After integrating shared files, rerun the build and affected Playwright
  checks, including zoom, sticky offsets and both themes on phone and desktop.

### Slice 1: Screenshot viewer and zoom

- **Status:** merged in #48
- **Merge:** on green

The screenshot viewer pauses while visitors inspect it and keeps the image they
press through slide transitions. Zoom opens fitted, offers its own screenshot
navigation and returns focus to the last screenshot on dismissal.

Rules:
- Hover, focus, visibility and touch scrolling freeze the six-second interval
  and its progress line. Manual navigation, Pause and zoom require explicit Play.
- Use formatted labels for display and keep source filenames in the collection.
  Only screenshots count toward slideshow and zoom. Architecture has its own tab.
- Load thumbnail source sets eagerly and promote stage images at 25% visibility.
- Zoom fits each screenshot first. Only fitted zoom swipes between screenshots.
  Actual size supports panning and keeps dismissal and size controls available.

### Slice 2: Career, About and contact

- **Status:** merged in #47
- **Merge:** on green

Updated Home and About with the approved career and availability copy. Added
email links and a shared Copy control to Home, the About profile and looking-for
section, and the site footer.

Rules:

- Keep the professional record in past tense for MahiGaming and distinguish
  programming for fun since 1998, 18 professional years and 16 casino iGaming
  years in the approved copy and related metadata.
- Keep visible, selectable email links in all four contact placements. Confirm
  clipboard success before showing Copied and preserve manual copying on failure.
- Keep the About profile sticky on desktop and static on phone, both résumé
  links, wrapping stack chips inside the content column, and the footer actions
  in two columns on phone.

### Slice 3: Now building, statistics and Full index

- **Status:** merged in #49
- **Merge:** on green

Replaced Home's timeline with five direct project links and updated the career
statistics. Selected cards keep their numbers and share a View project action.
The Full index uses Selected tags, concise descriptions and wrapping filters.

Rules:

- Keep the editorial review month alongside five distinct active or pre-release
  project slugs. Validate their eligibility and use each project's first
  collection image, except Medspread's owner-approved dashboard image.
- Derive tenure and project count from site and collection data. Keep four
  equal desktop columns and a phone grid with first-column cells flush left.
- Keep index links static, sorted newest year first and by project number
  within each year. Keep visible numbers on Selected cards and use tags in
  the Full index.

### Slice 4: Project stories, navigation and filters

- **Status:** merged in #50
- **Merge:** on green

Added validated three-part stories to all 31 project dossiers. Named project links
follow the appropriate order at the top, in the compact bar and on the Next
card. Domain breadcrumbs open the filtered Full index and filters survive reload
and browser history.

Rules:

- Only Selected work cards display project numbers. Search and the eight
  Selected work cards use ascending number. Selected dossiers cycle within
  those eight. All other dossiers cycle through the unfiltered Full index,
  newest year first and ascending number within each year.
- Use one known category slug in the domain query of a home link to the Full
  index. Invalid or duplicate values show All. Keep canonical URLs query-free
  and keep the full set of rows available without scripts.
- Keep project stories grounded in existing dossiers, repositories and the
  résumé. Use a design focus for unbuilt concepts and keep clone controls in
  the Links rail.
- Use `active · v4` for Upshot in the collection. Now building shows the
  compact `v4` label. Selected work, the Full index and the dossier show
  the full status. Keep the story's availability wording version-neutral.
- Keep the compact bar flush below the sticky header after the H1 passes,
  and remove the compact controls from focus and accessibility navigation when hidden.

### Slice 5: Search scope and empty results

- **Status:** merged in #46
- **Merge:** on green

Project search covers the full stack and every listed language. Empty results
offer Rust, Unity, Platforms and Developer Tools as one-step retries.

Rules:

- Keep literal, case-insensitive substring matching in ascending project-number
  order. Display project names without their numbers.
- Search the project name, slug, home tagline, primary language, domain, year,
  stack entries and language names. Keep demo details outside the search index.
- Keep suggestions in the Tab sequence only when results are empty. Activating
  one fills, refilters and refocuses the search input.

### Slice 6: Frames, small screens and punctuation

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/44 (202de836420b84625d21c501f6ea05a4f00216b8) on 2026-12-20.

Mockup: [Shell and cards](mockups/site-polish/6.html#home) and [Project](mockups/site-polish/6.html#project)

**Outcome** Frames suit the work, the narrow header fits and each build
checks the site's punctuation.

**Changes for members** Desktop apps, CLI projects and woodworking previews
lose misleading URL bars. The phone header keeps every control accessible.

Integrate shared presentation and build checks for Decisions 6 and 10.

- Apply the study's plain frames across `ProjectFrame.astro`, the viewer
  and Next project. Cover Scenerra, MLE and Daybed explicitly. Preserve
  artwork positioning, media order and paths. For other marketing slides
  add useful caption details where the image repeats the headline. Verify
  legibility in phone zoom. Keep approved captions verbatim.
- Match the phone header in `BaseLayout.astro`, hiding the visible name but
  retaining DH and an accessible home label. Use the neutral “Built with
  Upshot” external link shown in the footer instead of the warning triangle.
- Sweep templates, project content, metadata, accessible names and UI strings
  for U+2014. Replace each with appropriate punctuation. Update exact title
  and label assertions.
- CI runs `test:unit` before `build`. Use an npm `postbuild` script to run
  a separate Vitest unit test against fresh output, outside the pre-build
  `tests/unit` glob, with its own include configuration. Scan every HTML
  file recursively under `dist/`, including metadata and `404.html`.
  Fail on literal or entity-encoded em dashes, missing output or missing
  expected pages. Report offending paths. Keep one build and the existing
  CI workflow and Upshot pin.
- Complement the HTML test with Playwright assertions on rendered text
  and accessible names after interaction. Check email and clone feedback,
  search announcements and no-match suggestions, zoom titles, captions and
  control labels for U+2014. Each later slice keeps these assertions current.
  Scope checks to site output and UI, excluding vendor bundles.

**Verify** Exercise the post-build test with failing fixtures and the real
33 canonical pages plus 404. Check `workflow.test.ts`, `home.spec.ts`,
`projects.spec.ts`, `shell.spec.ts`, `secondary-pages.spec.ts` and
`site-audit.spec.ts` for titles, labels, frames, header, links and overflow.
Capture web and non-web previews, header and footer. Also check 320px and
375px targets and wrapping.

## Deferred

Leave out the optional year chart and portrait. When Dylan supplies matching
Daybed and MLE artwork, replace the files under `src/assets/projects/` at
their current paths and verify crops and captions without code changes.
