export type ProjectCategory =
  | 'Platforms'
  | 'Developer Tools'
  | 'Games & Math'
  | 'Physical Craft';

export type ProjectId =
  | 'folkstead'
  | 'upshot'
  | 'emotiona'
  | 'bloom'
  | 'virtue-crew'
  | 'ww-daybed';

export interface ProjectLayer {
  readonly name: string;
  readonly detail: string;
}

export interface Project {
  readonly id: ProjectId;
  readonly index: string;
  readonly name: string;
  readonly repo: string;
  readonly tagline: string;
  readonly summary: string;
  readonly category: ProjectCategory;
  readonly status: string;
  readonly year: string;
  readonly primaryLanguage: string;
  readonly languageColor: string;
  readonly stack: readonly string[];
  readonly highlights: readonly string[];
  readonly layers: readonly ProjectLayer[];
  readonly githubUrl: string;
  readonly liveUrl?: string;
  readonly accentHex: string;
}

export interface ProfileLink {
  readonly label: string;
  readonly handle: string;
  readonly href: string;
}

export interface PersonProfile {
  readonly name: string;
  readonly handle: string;
  readonly role: string;
  readonly headline: string;
  readonly bio: string;
  readonly location: string;
  readonly coordinates: string;
  readonly yearsExperience: string;
  readonly focusAreas: readonly string[];
  readonly coreStack: readonly string[];
  readonly links: readonly ProfileLink[];
}

export const PROFILE: PersonProfile = {
  name: 'Dylan Heyes',
  handle: 'octadecimal',
  role: 'Software Architect & Hands-On Engineer',
  headline: 'Building platforms, developer tools, game engines, and the occasional piece of furniture.',
  bio: 'Principal software architect and hands-on engineer in Las Vegas. Sixteen years building regulated game platforms, deterministic math runtimes, multi-agent developer workflows, and community software.',
  location: 'Las Vegas, NV',
  coordinates: '36.1699° N, 115.1398° W',
  yearsExperience: '16+ yrs',
  focusAreas: [
    'Community & Web Platforms',
    'AI Developer Tooling',
    'Deterministic Game Math & Engines',
    'Parametric CAD & Woodworking',
  ],
  coreStack: ['TypeScript', 'React', 'Rust', 'C#', 'Python', 'NestJS', 'Unity', 'Blender'],
  links: [
    { label: 'GitHub', handle: 'github.com/octadecimal', href: 'https://github.com/octadecimal' },
    { label: 'LinkedIn', handle: 'in/dylanheyes', href: 'https://www.linkedin.com/in/dylanheyes/' },
    { label: 'Website', handle: 'dylanheyes.com', href: 'https://www.dylanheyes.com' },
  ],
} as const;

export const PINNED_PROJECTS: readonly Project[] = [
  {
    id: 'folkstead',
    index: '01',
    name: 'Folkstead',
    repo: 'folkstead/folkstead',
    tagline: 'A home for independent communities, online and in person.',
    summary:
      'A shared platform where each independent community owns its members, identity, meetups, and conversations—built in a strict TypeScript Nx monorepo with React, NestJS, and Playwright E2E coverage.',
    category: 'Platforms',
    status: 'Pre-release',
    year: '2026',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    stack: ['TypeScript (strict)', 'React', 'NestJS', 'Nx', 'Playwright'],
    highlights: [
      'Multi-community identity & membership spaces',
      'In-person meetups paired with ongoing discussion',
      'End-to-end verified Nx monorepo architecture',
    ],
    layers: [
      { name: 'Web Client', detail: 'React + strict TypeScript community workspace' },
      { name: 'Platform API', detail: 'NestJS services for spaces, events & messaging' },
      { name: 'Verification', detail: 'Playwright browser suite & CI pipeline' },
    ],
    githubUrl: 'https://github.com/folkstead/folkstead',
    accentHex: '#2f6f4e',
  },
  {
    id: 'upshot',
    index: '02',
    name: 'Upshot',
    repo: 'octadecimal/upshot',
    tagline: 'Plan, build, and review software with Claude Code, Codex, and Antigravity.',
    summary:
      'A multi-agent plugin and command center for coding agents. Compare designs, decompose features into reviewable PRs, run parallel TDD workers, and route tasks automatically across model capacity.',
    category: 'Developer Tools',
    status: 'Active · v3',
    year: '2026',
    primaryLanguage: 'JavaScript',
    languageColor: '#f1e05a',
    stack: ['JavaScript', 'Python', 'Multi-Agent Orchestration', 'TDD', 'Atlas UI'],
    highlights: [
      'Parallel worker orchestration & PR decomposition',
      'Atlas Command Center with live model capacity gauges',
      'Test-first workflow where workers write failing tests before fixes',
    ],
    layers: [
      { name: 'Skills Engine', detail: '16 composable planning, TDD & review workflows' },
      { name: 'Routing', detail: 'Automatic model selection across Claude, Codex & Gemini' },
      { name: 'Atlas UI', detail: 'Telemetry strip, timeline & capacity inspector' },
    ],
    githubUrl: 'https://github.com/octadecimal/upshot',
    liveUrl: 'https://www.upshot-plugin.com',
    accentHex: '#d97706',
  },
  {
    id: 'emotiona',
    index: '03',
    name: 'Emotiona',
    repo: 'octadecimal/emotiona',
    tagline: 'A studio for exploring slot math.',
    summary:
      'An interactive workbench pairing a TypeScript frontend with a high-throughput Rust simulation engine to explore, visualize, and tune probabilistic game mechanics and return-to-player distributions.',
    category: 'Games & Math',
    status: 'Active',
    year: '2026',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    stack: ['TypeScript', 'Rust', 'Monte Carlo Sim', 'pnpm Workspace'],
    highlights: [
      'High-speed Rust math core paired with reactive studio UI',
      'Deep exploration of payout curves, hit rates & volatility',
      'Deterministic workspace checks across Node and Cargo',
    ],
    layers: [
      { name: 'Studio Frontend', detail: 'Interactive parameter & distribution explorer' },
      { name: 'Rust Engine', detail: 'Compiled simulation & exact paytable math' },
      { name: 'Toolchain', detail: 'Pinned Node + Rustup reproducible workspace' },
    ],
    githubUrl: 'https://github.com/octadecimal/emotiona',
    accentHex: '#7c3aed',
  },
  {
    id: 'bloom',
    index: '04',
    name: 'Bloom',
    repo: 'octadecimal/bloom',
    tagline: 'AI-assisted casino game authoring with deterministic math and an authoritative runtime.',
    summary:
      'An experimental authoring platform with a strict trust boundary: creative iteration happens in a React/Pixi visual studio, while game outcomes stay exclusively inside verified Rust math and an authoritative runtime.',
    category: 'Games & Math',
    status: 'Experimental',
    year: '2026',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    stack: ['TypeScript', 'Rust', 'Python', 'React', 'PixiJS'],
    highlights: [
      'Strict separation between AI authoring and outcome code',
      'Shared deterministic Rust math & signed game packages',
      'Visual Pixi scene inspector, chat & design-doc workflow',
    ],
    layers: [
      { name: 'Studio', detail: 'React/TS workbench, Pixi inspector & AI-assisted design' },
      { name: 'Trusted', detail: 'Rust deterministic slot math & package format' },
      { name: 'Runtime', detail: 'Seeded outcomes, verification & audit trail (zero AI)' },
    ],
    githubUrl: 'https://github.com/octadecimal/bloom',
    accentHex: '#e11d48',
  },
  {
    id: 'virtue-crew',
    index: '05',
    name: 'Virtue Crew',
    repo: 'octadecimal/virtue-crew',
    tagline: 'Invite-only meetup scheduling, availability matching, and group chat.',
    summary:
      'A focused, self-hostable group coordination app built for real friend groups. Timezone-aware availability, single-use invite links, RSVP proposals, announcements, and direct messages backed by SQLite.',
    category: 'Platforms',
    status: 'Shipped',
    year: '2026',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    stack: ['TypeScript', 'Node.js', 'SQLite', 'Docker'],
    highlights: [
      'Device-local timezone rendering for cross-zone planning',
      'Single-use 7-day invite links with zero social-graph bloat',
      'Lightweight SQLite deployment with built-in Crew Chat & DMs',
    ],
    layers: [
      { name: 'Planner', detail: 'Availability matching, meetup proposals & RSVPs' },
      { name: 'Comms', detail: 'Crew Chat, Announcements & direct messaging' },
      { name: 'Ops', detail: 'Single-file SQLite + Docker self-hostable runtime' },
    ],
    githubUrl: 'https://github.com/octadecimal/virtue-crew',
    accentHex: '#0284c7',
  },
  {
    id: 'ww-daybed',
    index: '06',
    name: 'Bay Window Daybed',
    repo: 'octadecimal/ww-daybed',
    tagline: 'Parametric Python + Blender furniture design that outputs 3D models and woodworking cut lists.',
    summary:
      'Code-driven furniture engineering for a three-module bay window daybed. Generates square-cut 2×4 framing separately from plywood and finish surfaces, validates clearances, and exports fabrication cut lists.',
    category: 'Physical Craft',
    status: 'V4 Model',
    year: '2026',
    primaryLanguage: 'Python',
    languageColor: '#3572A5',
    stack: ['Python', 'Blender 5.2', 'Parametric CAD', 'Woodworking'],
    highlights: [
      'Three-module architecture: raised landing, deck & lower wing',
      'Automated geometry checks for fit, clearances & assembly',
      'Single source of truth for 3D renders and shop cut lists',
    ],
    layers: [
      { name: 'Parameters', detail: 'Room geometry, cushion stack & framing specs' },
      { name: 'Generator', detail: 'Headless Blender Python 3D framing & plywood build' },
      { name: 'Fabrication', detail: 'Isometric renders, dimension tables & cut lists' },
    ],
    githubUrl: 'https://github.com/octadecimal/ww-daybed',
    accentHex: '#b45309',
  },
] as const;

export const PROJECT_CATEGORIES: readonly ('All' | ProjectCategory)[] = [
  'All',
  'Platforms',
  'Developer Tools',
  'Games & Math',
  'Physical Craft',
] as const;
