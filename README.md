# octadecimal/website

Personal website and interactive design exploration studio for **Dylan Heyes** (`@octadecimal`), built with **React**, **strict TypeScript**, and **Tailwind CSS**.

## What's Inside

An interactive **Desktop + Phone Mockup Explorer** featuring **7 distinct responsive concepts**, all populated with Dylan's 6 pinned GitHub repositories:

- **Folkstead** (`folkstead/folkstead`) — Independent online and in-person communities platform
- **Upshot** (`octadecimal/upshot`) — Multi-agent software planning, parallel TDD builds, and review
- **Emotiona** (`octadecimal/emotiona`) — Studio for exploring slot math (TypeScript + Rust)
- **Bloom** (`octadecimal/bloom`) — AI-assisted casino game authoring with deterministic Rust math & authoritative runtime
- **Virtue Crew** (`octadecimal/virtue-crew`) — Invite-only meetup scheduling, availability matching, and group chat
- **Bay Window Daybed** (`octadecimal/ww-daybed`) — Parametric Python + Blender furniture CAD and woodworking cut lists

### The 7 Design Concepts

| # | Concept | Mood | Aesthetic |
| --- | --- | --- | --- |
| 01 | **Editorial Monograph** | Light | Warm paper, Fraunces serif spreads, sticky index rail |
| 02 | **Studio Workbench** | Dark | Obsidian precision UI, live split-pane architecture inspector |
| 03 | **Swiss Grid Index** | Light | Monumental Space Grotesk masthead, razor grid rules, international orange |
| 04 | **Bento Atelier** | Light | Tactile spatial card mosaic with quick-inspect modal |
| 05 | **Technical Blueprint** | Dark | Drafting Prussian blue, millimeter grid, title block & subsystem BOMs |
| 06 | **Terminal Dossier** | Dark | Modern phosphor shell with clickable commands, repo tree & copyable clone |
| 07 | **Warm Craft Gallery** | Light | Linen, pine & walnut maker narrative with spotlight & staggered gallery |

## Local Development

```bash
npm install
npm run dev
```

Open the studio to switch between **Split (Desktop + Phone)**, **Desktop**, **Phone**, and **Compare All** modes. Use `←` / `→` arrow keys to cycle through mockups, or append `?standalone=1&mockup=editorial` (or `workbench`, `swiss`, `bento`, `blueprint`, `terminal`, `gallery`) to view any mockup edge-to-edge.

## Checks

```bash
npm run typecheck
npm run build
```
