# octadecimal/website

Personal website for **Dylan Heyes** (`@octadecimal`), built with **React**, **strict TypeScript**, and **Tailwind CSS** in a terminal dossier aesthetic.

## Highlights

- **Pinned GitHub Showcase (`~/pinned`)**: Folkstead, Upshot, Emotiona, Bloom, Virtue Crew, and Bay Window Daybed—each with real repository screenshots (plus zoom lightbox), vector architecture schematics, layer breakdowns, language composition bars, and 1-click `git clone`.
- **Public Archive (`~/archive`) & Bio (`~/about`)**: Filterable index of earlier public Unity/C#, Haxe, and TypeScript repositories plus a structured `man dylan-heyes` profile.
- **Interactive Shell & Keyboard Navigation**:
  - Run commands in the `$` prompt: `help`, `ls [tag]`, `cat <project>`, `open <project>`, `archive`, `about`, `theme [phosphor|slate|paper]`, `clear`
  - Keyboard shortcuts: `j`/`k` or `↑`/`↓` to navigate projects, `1`–`6` to jump directly, `/` to focus the prompt, `t` to cycle themes (`phosphor`, `slate`, `paper`)
  - URL deep-linking via `?project=<slug>` or `?section=archive|about`
- **Responsive Desktop + Phone Design**: 2-pane directory tree + dossier on desktop; compact horizontal project rail and full-width dossier on mobile.

## Development

```bash
npm install
npm run dev
```

## Checks & Build

```bash
npm run typecheck
npm run build
```

> Note: The original 7 design exploration mockups are preserved in git history (`git show 58aba39`).
