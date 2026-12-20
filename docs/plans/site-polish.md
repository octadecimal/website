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

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/44 (202de836420b84625d21c501f6ea05a4f00216b8) on 2026-12-20.

Mockup: [Project viewer and zoom](mockups/site-polish/1.html#project)

**Outcome** Opening a screenshot always shows the one the visitor pressed.

**Changes for members** Visitors can browse fitted screenshots without
closing zoom and inspect a detail at actual size.

In `ProjectMediaViewer.astro` and `project-dossier.ts`, implement Decision 4.

- Keep the six-second interval. Freeze the timer and 2px progress line while
  hovered, focused, offscreen, hidden or touch-scrolling. Respect reduced
  motion. Arrows, tab activation, swipe, Pause or zoom stop playback across
  visibility and focus changes. Never advance inside zoom.
- Add stage arrows on hover and focus, always visible on touch. Handle ←/→
  inside the focused viewer without double-stepping tablist keys. Keep
  screenshot order, human labels such as “Payout distribution”, caption,
  active tab and screenshot-only count in sync. Keep the final, functional
  “Architecture diagram” icon tab outside slideshow and zoom.
- Format existing `media.label` values for tabs, accessible names and titles
  in one viewer helper. Strip the extension, split separators, use sentence
  case and retain acronyms such as CLI, HUD and UI. Leave the schema,
  filename labels and `content.test.ts` asset assertions intact.
- Load small thumbnail source sets eagerly. Today's 25% visibility observer
  promotes stage images only. Hide the phone scrollbar, snap the strip and
  fade the right edge only while more follows.
- Hold the pressed index through a transition. Cancel on drag or cancelled
  press. Support keyboard opening. Fit initially and after each change.
  A click, single tap or double-tap on image pixels toggles 100% around that
  point once per gesture. Coalesce taps and ignore synthetic click duplicates.
  Pinch, pan and swipe cancel pending taps. Keep Actual size and Fit to
  screen keyboard-accessible. Letterboxing inside the media area is inert.
  To dismiss via the outer backdrop, press and release there without dragging.
- In modal zoom show “Emotiona · Optimizer” style titles, caption, n / total,
  arrows and top-right ✕. Preload neighbours. Navigate with ←/→ and, only
  while fitted, horizontal swipe. Keep focus inside. Escape, ✕ and backdrop
  return to the last screenshot and its trigger with playback stopped.

**Verify** In `projects.spec.ts` cover timer pauses and explicit restart,
the mid-transition press, reduced motion, eager thumbnails with nonzero
`naturalWidth` before scrolling, diagram access, fitted bounds, counters,
keyboard navigation, 390px swipe, pan versus swipe, focus return and shortcut
isolation. Assert readable labels including acronyms. On touch check one
toggle per single or double-tap, pinch without a toggle, inert letterboxing
and backdrop dismissal versus a drag out. Capture the stage, strip,
diagram, fitted zoom, next image and actual size in both themes and widths.

### Slice 2: Career, About and contact

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/44 (202de836420b84625d21c501f6ea05a4f00216b8) on 2026-12-20.

Mockup: [Home and footer](mockups/site-polish/2.html#home) and [About](mockups/site-polish/2.html#about)

**Outcome** The professional record, availability and ways to reach Dylan
agree across Home, About and the shared footer.

**Changes for members** Visitors can email Dylan or copy his address from
any page. About explains his professional work and what he builds for fun.

Apply Decisions 2 and 7–10 in `src/data/site.ts`, `HomeHero.astro`,
`about.astro` and the `BaseLayout.astro` footer.

- Copy the full hero eyebrow, H1, bio and availability from the study. Keep
  the muted “Off the clock: more code, woodworking, and pizza from scratch.”
  Follow with Get in touch, Résumé, GitHub and LinkedIn, then the
  address and Copy. Keep descriptions and social metadata consistent.
- Keep the “Principal Software Architect” profile sticky on desktop and
  static on phone, with “1998, self-taught” in facts and Open to work status.
  Below the email, stack full-width GitHub (`octadecimal`) and LinkedIn
  (`in/dylanheyes`) buttons with their brand icons and trailing ↗ arrows.
  Break after “Game platforms by trade.” Continue with “Apps, dev tools and
  woodworking for the love of it.” Preserve all three Background paragraphs.
- Retain the Genesis Gaming engine, Gamesys migration, MahiGaming progression
  from Lead Game Developer to Principal Architect, generative AI initiative
  and 2026 patent co-invention. Add “What I'm looking for” after Background,
  including Email me. Use the four approved focus areas and wrapping Core
  stack chips in order. Keep both profile and lower résumé links.
- Share the email control across hero, profile, looking-for block and footer.
  Report Copied only on confirmed success. Keep the address selectable on
  failure or without scripts. Include the approved footer Copy addition in
  the comparison.
  Use “Thanks for looking around.”, the approved sub-line, four actions in
  a 2×2 phone grid and “Source on GitHub”.

**Verify** In `content.test.ts`, `home.spec.ts`, `secondary-pages.spec.ts`,
`shell.spec.ts` and `site-audit.spec.ts` check exact copy and metadata,
tenure, contact destinations, independent keyboard Copy feedback and denial,
no-script links and résumé destinations. Replace the fixed 39px stack
assertion with column bounds including Blender. Capture the hero, About
top and scrolled profile, stack, contact feedback and footer.

### Slice 3: Now building, statistics and Full index

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/44 (202de836420b84625d21c501f6ea05a4f00216b8) on 2026-12-20.

Mockup: [Home](mockups/site-polish/3.html#home)

**Outcome** Visitors see current work immediately and can scan the full
collection by year or domain.

**Changes for members** Five direct project links replace the timeline.
Selected cards and index rows are easier to distinguish on a phone.

Apply Decisions 1, 3 and 8–10 in `index.astro`, `src/components/home/`,
`index-rows.css` and the corresponding project summaries.

- Curate five active or pre-release projects with local images, short
  descriptions, status text and dots. Propose Emotiona (active), Upshot
  (active · v3), Folkstead (pre-release), Medspread (active) and Virtue Crew
  (active). Check each against the collection. The study's fifth sample,
  Scenerra, is in design and remains a Selected card. Record this sample
  substitution in the comparison. Preserve approved copy for shared rows.
  Keep the panel top-aligned alongside the bio and match the phone flow.
- In a Home-only module keep an ordered list of five slugs from the seven
  currently eligible projects and an editorial review month (“Updated Dec
  2026”). Refresh it when revising the selection. At build time reject
  missing, duplicate or ineligible picks. Use collection names, first images,
  URLs and statuses, including the compact “v3” from Upshot's versioned
  status. Use `homeTagline` unless the study calls for shorter panel copy,
  stored alongside that slug. No schema changes. Link “All 31 projects”
  to `#index` using the collection count.
- Use **18** years building software professionally, **16** years in regulated
  casino gaming, **100+** games built on the platform I designed and **31**
  personal projects in this index. Derive tenure and count. Match four equal
  columns on desktop and 2×2 on phone. Align first cells to the content edge,
  with no left padding or divider, including the third on phone. Put the
  horizontal rule only between rows inside the outer borders.
- Keep the lead, two-column and three-column rhythm for all eight cards.
  Use “A few I'd show you first.” and “View project” throughout. Keep
  independent eligible site links and Scenerra's GitHub action as shown.
  Drop fallback years. Use “archived · prototype” where applicable and
  “active · v4” for Daybed only with evidence of activity.
- Remove index numbers, tag the eight Selected rows, use initial tiles for
  dark archived previews and the illustrated Mesh row, and wrap all five
  filters on phone. Preserve counts, sorting and static links. Review all
  31 `homeTagline` values for plain descriptions of roughly eight words.
  Keep approved wording and allow two lines. Check reuse in search and cards.

**Verify** In `content.test.ts` and `home.spec.ts` replace timeline tests
with selection rejection cases, five ordered links, descriptions, statuses,
review month, exact stats and grid alignment. Verify cards, ordered rows,
tags, summaries, filter counts and reset. With Slice 2 integrated, measure
both sections at 390×844 after Inter loads. In Clean mode in
both themes the approved first Now building row starts at y=1,041px and
the first Selected card at y=1,932px from the canvas top. The latter is
666px beyond the earlier 1.5-screen aspiration. Preserve the approved layout
and report differences from both positions. Capture hero, stats, first
card, secondary cards and filtered and unfiltered index.

### Slice 4: Project stories, navigation and filters

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/44 (202de836420b84625d21c501f6ea05a4f00216b8) on 2026-12-20.

Mockup: [Project and compact bar](mockups/site-polish/4.html#project)

**Outcome** Each project explains the work and offers consistent ways to
continue exploring it.

**Changes for members** Visitors see the story before technical details,
can move to a named neighbour while scrolling, and return to a filtered index.

Integrate Decisions 3, 5, 10 and 11 across content, schema and both routes.

- Require three trimmed nonempty story fields in `src/lib/project-schema.ts`
  and populate all 31 Markdown entries. In `[slug].astro` place “Why I built
  it” (one or two sentences), “What I did” and “Where it is now” before
  Overview. Record sources per claim in the PR. Verify even the draft
  Emotiona story. If motivation is undocumented, state the evidenced problem
  the project addresses. If any required field still lacks evidence, ask
  Dylan for source material before shipping that story. Never invent claims,
  insert placeholders or weaken validation.
  Describe Scenerra as design work. Keep Daybed's four iterations here.
- Retain Overview, Architecture and Highlights. Remove the CSS L1/L2/L3
  labels. Describe capabilities and outcomes in Highlights and move
  toolchain detail to Architecture or Stack. Preserve language shares,
  stack chips, design focus, license, archive and video where present.
- Keep eligible Visit and GitHub actions above the viewer and destinations
  in Links. Move “Copy clone command”, feedback and manual fallback into
  `ProjectSpecCard.astro`. Replace Domain and Repository facts with Built
  with (top stack items, design focus for an unbuilt concept). Match three
  equal columns for Status, Year and Built with. Align the first cell flush
  left. On phone use two columns and a flush full-width third cell below a
  rule, with no stray left divider.
- Share the proposed ordering in `src/lib/projects.ts` with Home. Replace
  both project counters. Use identical neighbours for the top pager,
  compact bar and Next project card. Keep names on one line and show only
  arrows on phone with full accessible names. This is the dedicated numbering
  integration PR. Update the `AGENTS.md` ordering rule with the new pager
  behaviour here alone. Coordinate with 3 and 5 so any earlier card, index
  or search display edits preserve existing ordering until this change.
- Observe the H1 against the sticky header's lower edge, accounting for
  header height changes. Show the 52px compact bar (48px phone) only after
  the heading clears that edge. Place it flush under the header on desktop
  and phone with no gap, overlap or mockup toolbar offset. Reverse on
  scroll back without layout shift.
  Fade the H1 as the bar slides and fades in and the name shrinks into
  place. Show the tagline on desktop only. With reduced motion use opacity
  alone. Keep one semantic H1. Give the compact nav a distinct label.
  While hidden make it inert and hidden from assistive technology, returning
  focus safely if needed. Keep normal navigation usable without scripts.
- Link the breadcrumb via `categorySlug`, e.g. `/?domain=games-math#index`.
  In `home-index.ts` accept a single known slug. Missing, invalid or duplicate
  values show All. Update history on filter changes, clear the parameter for
  All and restore chips, rows and groups on reload or Back/Forward. Without
  scripts show every row. Keep canonical URLs clean.

**Verify** Add schema rejection, content and ordering tests in
`content.test.ts`. In `projects.spec.ts`, `home.spec.ts` and
`site-audit.spec.ts` cover every story, both neighbour orders and wraps,
link safety, clone fallback, theme and phone grids, scroll in both directions,
bar top equal to header bottom after resize, hidden tab stops, valid and
invalid filters, history and no-script navigation. Allow only valid filtered
home links to `#index` in the audit's query check. Capture top, compact bar,
story, rail, Next project and restored filter, including design and archived
examples.

### Slice 5: Search scope and empty results

- **Status:** in progress
- **Merge:** on green

Picked for a build from merged Plan PR https://github.com/octadecimal/website/pull/44 (202de836420b84625d21c501f6ea05a4f00216b8) on 2026-12-20.

**Outcome** Search includes the full stack and secondary languages.

**Changes for members** React finds Folkstead and visitors can try another
search with one tap after a miss.

In `ProjectSearch.astro`, `src/lib/search.ts` and `src/scripts/shell.ts`:

- Keep literal case-insensitive matches for name, slug, home tagline,
  primary language, domain and year. Add stack and every language name.
  Keep number order but hide numbers (Decision 3). Exclude demo details.
- Remove “t theme” from the dialog. Show “No projects match. Try a language
  or domain.” with Rust, Unity, Platforms and Developer Tools buttons.
  Include suggestions in the Tab loop only while present. Fill, refilter
  and refocus the input on selection.

**Verify** Extend `search.test.ts` and `shell.spec.ts` for React, Blender,
secondary languages, domain, empty stack, punctuation, excluded content,
keyboard and touch suggestions, reset, slash, arrows, Enter, announcements,
Escape, restored focus and theme isolation. Capture results and empty states.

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
