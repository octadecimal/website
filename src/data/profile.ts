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

export interface ProjectMedia {
  readonly label: string;
  readonly url: string;
  readonly caption: string;
}

export interface LanguageShare {
  readonly name: string;
  readonly percent: number;
  readonly color: string;
}

export interface Project {
  readonly id: ProjectId;
  readonly index: string;
  readonly name: string;
  readonly repo: string;
  readonly defaultBranch: string;
  readonly tagline: string;
  readonly summary: string;
  readonly category: ProjectCategory;
  readonly status: string;
  readonly year: string;
  readonly license?: string;
  readonly primaryLanguage: string;
  readonly languageColor: string;
  readonly languages: readonly LanguageShare[];
  readonly stack: readonly string[];
  readonly highlights: readonly string[];
  readonly layers: readonly ProjectLayer[];
  readonly media: readonly ProjectMedia[];
  readonly githubUrl: string;
  readonly liveUrl?: string;
  readonly accentHex: string;
}

export interface ArchiveRepo {
  readonly name: string;
  readonly repo: string;
  readonly description: string;
  readonly language: string;
  readonly languageColor: string;
  readonly domain: 'Games' | 'Frameworks' | 'Libraries';
  readonly githubUrl: string;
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
  readonly extendedBio: readonly string[];
  readonly location: string;
  readonly coordinates: string;
  readonly yearsExperience: string;
  readonly focusAreas: readonly { title: string; detail: string }[];
  readonly coreStack: readonly string[];
  readonly links: readonly ProfileLink[];
}

export const PROFILE: PersonProfile = {
  name: 'Dylan Heyes',
  handle: 'octadecimal',
  role: 'Principal Software Architect & Hands-On Engineer',
  headline: 'Building platforms, developer tools, deterministic game engines, and parametric furniture.',
  bio: 'Software architect and hands-on engineer in Las Vegas with 16+ years building regulated game platforms, developer tooling, community software, and Rust/TypeScript systems.',
  extendedBio: [
    'I like working across the full vertical slice: from system boundaries, deterministic Rust engines, and strict TypeScript monorepos down to developer ergonomics and visual craft.',
    'Most of my career has been spent modernizing regulated online gaming platforms and authoring tooling. Outside of work, I build independent community apps, multi-agent coding workflows, slot-math studios, and Python-generated woodworking plans.',
  ],
  location: 'Las Vegas, NV',
  coordinates: '36.1699° N, 115.1398° W',
  yearsExperience: '16+ yrs',
  focusAreas: [
    {
      title: 'Platforms & Communities',
      detail: 'Independent social spaces, meetup coordination, and self-hostable TypeScript systems.',
    },
    {
      title: 'AI Developer Tooling',
      detail: 'Multi-agent planning, parallel TDD workers, model routing, and review pipelines.',
    },
    {
      title: 'Deterministic Game Math & Engines',
      detail: 'Strict trust boundaries between visual studios, compiled Rust math, and authoritative runtimes.',
    },
    {
      title: 'Parametric CAD & Woodworking',
      detail: 'Headless Python + Blender generators turning room measurements into 3D models and shop cut lists.',
    },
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
    defaultBranch: 'master',
    tagline: 'A home for independent communities, online and in person.',
    summary:
      'A shared platform where each independent community owns its members, identity, meetups, and conversations—built in a strict TypeScript Nx monorepo with React, NestJS, and Playwright E2E coverage.',
    category: 'Platforms',
    status: 'pre-release',
    year: '2026',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    languages: [
      { name: 'TypeScript', percent: 97, color: '#3178c6' },
      { name: 'CSS', percent: 2, color: '#663399' },
      { name: 'Shell / JS', percent: 1, color: '#89e051' },
    ],
    stack: ['TypeScript (strict)', 'React 18', 'NestJS', 'Nx Monorepo', 'Playwright'],
    highlights: [
      'Multi-community identity, membership spaces, and independent branding',
      'In-person meetups paired with ongoing real-time conversations',
      'End-to-end verified Nx monorepo with strict TypeScript and CI',
    ],
    layers: [
      { name: 'Web Client', detail: 'React + strict TypeScript responsive community workspace' },
      { name: 'Platform API', detail: 'NestJS backend services for spaces, events & messaging' },
      { name: 'Verification', detail: 'Playwright end-to-end browser suite & CI pipeline' },
    ],
    media: [
      {
        label: 'meetup.png',
        url: 'https://raw.githubusercontent.com/folkstead/folkstead/master/docs/assets/readme/meetup.png',
        caption: 'In-person meetup planning and RSVP flow inside a Folkstead community.',
      },
      {
        label: 'communities.png',
        url: 'https://raw.githubusercontent.com/folkstead/folkstead/master/docs/assets/readme/communities.png',
        caption: 'Directory of independent communities on the shared platform.',
      },
      {
        label: 'dashboard.png',
        url: 'https://raw.githubusercontent.com/folkstead/folkstead/master/docs/assets/readme/dashboard.png',
        caption: 'Community organizer dashboard and overview.',
      },
    ],
    githubUrl: 'https://github.com/folkstead/folkstead',
    accentHex: '#2f6f4e',
  },
  {
    id: 'upshot',
    index: '02',
    name: 'Upshot',
    repo: 'octadecimal/upshot',
    defaultBranch: 'main',
    tagline: 'Plan, build, and review software with Claude Code, Codex, and Antigravity.',
    summary:
      'A multi-agent plugin and Atlas Command Center for coding agents. Compare designs, split features into reviewable pull requests, run independent TDD workers in parallel, and route models automatically.',
    category: 'Developer Tools',
    status: 'active · v3',
    year: '2026',
    primaryLanguage: 'JavaScript',
    languageColor: '#f1e05a',
    languages: [
      { name: 'JavaScript', percent: 76, color: '#f1e05a' },
      { name: 'Python', percent: 15, color: '#3572A5' },
      { name: 'CSS', percent: 5, color: '#663399' },
      { name: 'HTML', percent: 4, color: '#e34c26' },
    ],
    stack: ['JavaScript', 'Python', 'Multi-Agent Orchestration', 'TDD', 'Atlas Command Center'],
    highlights: [
      '16 composable skills spanning design comparison, parallel builds, and independent reviews',
      'Atlas Command Center with live telemetry strip and multi-provider capacity gauges',
      'Test-first workflow where the same worker writes the failing test and implements the fix',
    ],
    layers: [
      { name: 'Skills Engine', detail: '16 planning, parallel build, TDD & independent review skills' },
      { name: 'Model Routing', detail: 'Automatic provider/model selection across Claude, Codex & Gemini' },
      { name: 'Atlas UI', detail: 'Telemetry strip, interactive timeline, board & capacity inspector' },
    ],
    media: [
      {
        label: 'atlas-project.png',
        url: 'https://raw.githubusercontent.com/octadecimal/upshot/main/assets/readme/atlas-project.png',
        caption: 'Atlas Command Center showing telemetry, capacity gauges, timeline, and routing inspector.',
      },
      {
        label: 'atlas-board.png',
        url: 'https://raw.githubusercontent.com/octadecimal/upshot/main/assets/readme/atlas-board.png',
        caption: 'Live parallel task board across multi-agent workers.',
      },
      {
        label: 'capacity.png',
        url: 'https://raw.githubusercontent.com/octadecimal/upshot/main/assets/readme/capacity.png',
        caption: 'Segmented Codex, Claude, and Google AI subscription capacity tracking.',
      },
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
    defaultBranch: 'main',
    tagline: 'A studio for exploring slot math.',
    summary:
      'An interactive workbench pairing a TypeScript studio frontend with a compiled Rust math core to model, simulate, and explore probabilistic slot mechanics, volatility profiles, and payout distributions.',
    category: 'Games & Math',
    status: 'active',
    year: '2026',
    license: 'PolyForm Noncommercial 1.0',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    languages: [
      { name: 'TypeScript', percent: 58, color: '#3178c6' },
      { name: 'Rust', percent: 33, color: '#dea584' },
      { name: 'CSS', percent: 5, color: '#663399' },
      { name: 'Shell / JS', percent: 4, color: '#89e051' },
    ],
    stack: ['TypeScript', 'Rust', 'pnpm Workspace', 'Deterministic Math', 'Simulation'],
    highlights: [
      'High-throughput Rust simulation core paired with an interactive TypeScript studio',
      'Pinned Node.js and Rustup toolchains with unified full-workspace checks',
      'Built for deep exploration of paytables, hit frequencies, and return-to-player curves',
    ],
    layers: [
      { name: 'Studio Frontend', detail: 'Interactive parameter tuning & probability distribution explorer' },
      { name: 'Rust Core', detail: 'Compiled simulation engine and exact paytable evaluation' },
      { name: 'Workspace', detail: 'Reproducible Node + Cargo toolchain with Clippy & rustfmt checks' },
    ],
    media: [],
    githubUrl: 'https://github.com/octadecimal/emotiona',
    accentHex: '#8b5cf6',
  },
  {
    id: 'bloom',
    index: '04',
    name: 'Bloom',
    repo: 'octadecimal/bloom',
    defaultBranch: 'main',
    tagline: 'AI-assisted casino game authoring with deterministic math and an authoritative runtime.',
    summary:
      'An experimental authoring platform built around a hard architectural trust boundary: creative iteration happens in a React/Pixi visual studio, while game outcomes stay strictly inside verified Rust math and an authoritative server.',
    category: 'Games & Math',
    status: 'experimental',
    year: '2026',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    languages: [
      { name: 'TypeScript', percent: 45, color: '#3178c6' },
      { name: 'Python', percent: 40, color: '#3572A5' },
      { name: 'Rust', percent: 14, color: '#dea584' },
      { name: 'HTML / CSS', percent: 1, color: '#e34c26' },
    ],
    stack: ['TypeScript', 'Rust', 'Python', 'React', 'PixiJS'],
    highlights: [
      'Strict separation between AI-assisted creative authoring and outcome-deciding code',
      'Shared Rust deterministic slot math and signed game-package format',
      'Visual Pixi scene inspection, design docs, asset workflows, and audit records',
    ],
    layers: [
      { name: 'Studio', detail: 'React/TS workbench, chat, design docs & Pixi scene inspector' },
      { name: 'Trusted', detail: 'Rust deterministic slot math & shared game-package format' },
      { name: 'Runtime', detail: 'Package verification, seeded outcomes & audit records (zero AI)' },
    ],
    media: [
      {
        label: 'reference-workbench.png',
        url: 'https://raw.githubusercontent.com/octadecimal/bloom/main/docs/design-language/reference-workbench.png',
        caption: 'Bloom Studio workbench authoring shell captured in a test room.',
      },
    ],
    githubUrl: 'https://github.com/octadecimal/bloom',
    accentHex: '#e11d48',
  },
  {
    id: 'virtue-crew',
    index: '05',
    name: 'Virtue Crew',
    repo: 'octadecimal/virtue-crew',
    defaultBranch: 'master',
    tagline: 'An invite-only app for finding a time to meet, planning get-togethers, and chatting with your group.',
    summary:
      'A focused, self-hostable coordination app designed for real friend groups. Features device-local timezone rendering, single-use 7-day invite links, RSVP proposals, Crew Chat, Announcements, and direct messages on SQLite.',
    category: 'Platforms',
    status: 'shipped',
    year: '2026',
    license: 'MIT',
    primaryLanguage: 'TypeScript',
    languageColor: '#3178c6',
    languages: [
      { name: 'TypeScript', percent: 96, color: '#3178c6' },
      { name: 'CSS', percent: 2, color: '#663399' },
      { name: 'Shell / Java', percent: 2, color: '#89e051' },
    ],
    stack: ['TypeScript', 'Node.js 24', 'SQLite', 'Docker'],
    highlights: [
      'Viewer-local timezone conversion for availability and proposed meetups',
      'Single-use 7-day invite links with clean local admin onboarding',
      'Crew Chat, Announcements, and DMs packaged for simple SQLite / Docker hosting',
    ],
    layers: [
      { name: 'Planner', detail: 'Timezone-aware availability matching, meetup proposals & RSVPs' },
      { name: 'Comms', detail: 'Crew Chat, Announcements & direct group messaging' },
      { name: 'Operations', detail: 'Single-file SQLite database, Git changelog build & Docker deploy' },
    ],
    media: [],
    githubUrl: 'https://github.com/octadecimal/virtue-crew',
    accentHex: '#0284c7',
  },
  {
    id: 'ww-daybed',
    index: '06',
    name: 'Bay Window Daybed',
    repo: 'octadecimal/ww-daybed',
    defaultBranch: 'main',
    tagline: 'Python and Blender furniture-design tools that generate daybed models, dimensions, and woodworking cut lists.',
    summary:
      'Code-driven furniture engineering for a three-module bay window daybed. Generates square-cut 2×4 framing separately from plywood and finish objects, runs automated fit/clearance checks, and emits shop fabrication reports.',
    category: 'Physical Craft',
    status: 'v4 model',
    year: '2026',
    primaryLanguage: 'Python',
    languageColor: '#3572A5',
    languages: [{ name: 'Python', percent: 100, color: '#3572A5' }],
    stack: ['Python', 'Blender 5.2', 'Parametric CAD', 'Geometry Checks', 'Woodworking'],
    highlights: [
      'Three-module build: raised wood landing, central cushioned deck & lower right wing',
      'Automated geometry checks covering dimensions, clearances, and assembly constraints',
      'Single parametric source of truth for isometric 3D renders and woodworking cut lists',
    ],
    layers: [
      { name: 'Parameters', detail: 'Bay room dimensions, cushion stack & framing specifications' },
      { name: 'Generator', detail: 'Headless Blender 5.2 Python script for 2×4 framing & plywood' },
      { name: 'Fabrication', detail: 'Saved isometric cameras, geometry checks & shop cut lists' },
    ],
    media: [
      {
        label: 'v4-finished.png',
        url: 'https://raw.githubusercontent.com/octadecimal/ww-daybed/main/docs/images/v4-finished.png',
        caption: 'Rendered finished V4 three-module bay window daybed model from Blender.',
      },
      {
        label: 'v4-framing.png',
        url: 'https://raw.githubusercontent.com/octadecimal/ww-daybed/main/docs/images/v4-framing.png',
        caption: 'Underlying square-cut 2×4 framing assembly generated from the same parameters.',
      },
    ],
    githubUrl: 'https://github.com/octadecimal/ww-daybed',
    accentHex: '#b45309',
  },
] as const;

export const ARCHIVE_PROJECTS: readonly ArchiveRepo[] = [
  {
    name: 'chisel',
    repo: 'octadecimal/chisel',
    description:
      'Unity/C# hex-grid building and resource simulation with production, transport, exploration, and task systems.',
    language: 'C#',
    languageColor: '#7355dd',
    domain: 'Games',
    githubUrl: 'https://github.com/octadecimal/chisel',
  },
  {
    name: 'spacer',
    repo: 'octadecimal/spacer',
    description:
      'Space-game prototype using React, NestJS, and Socket.IO for real-time player state, inventory, and timed tasks.',
    language: 'TypeScript',
    languageColor: '#3178c6',
    domain: 'Games',
    githubUrl: 'https://github.com/octadecimal/spacer',
  },
  {
    name: 'Carderes',
    repo: 'octadecimal/Carderes',
    description:
      'Experimental C# card-game library with hands, paytables, evaluators, and unit tests.',
    language: 'C#',
    languageColor: '#7355dd',
    domain: 'Libraries',
    githubUrl: 'https://github.com/octadecimal/Carderes',
  },
  {
    name: 'gnosis',
    repo: 'octadecimal/gnosis',
    description:
      'Unity gameplay prototype exploring entity selection, character controls, camera movement, and input.',
    language: 'C#',
    languageColor: '#7355dd',
    domain: 'Games',
    githubUrl: 'https://github.com/octadecimal/gnosis',
  },
  {
    name: 'octane-core',
    repo: 'octadecimal/octane-core',
    description:
      'Haxe/Pixi game-framework experiments covering application structure, display abstractions, asset loading, and platform integration.',
    language: 'Haxe',
    languageColor: '#df7900',
    domain: 'Frameworks',
    githubUrl: 'https://github.com/octadecimal/octane-core',
  },
  {
    name: 'hx-neato-core',
    repo: 'octadecimal/hx-neato-core',
    description:
      'Historical Haxe casino-game framework with action queues, game models, views, loading, and integration interfaces.',
    language: 'Haxe',
    languageColor: '#df7900',
    domain: 'Frameworks',
    githubUrl: 'https://github.com/octadecimal/hx-neato-core',
  },
  {
    name: 'Combust.App',
    repo: 'octadecimal/Combust.App',
    description:
      'Historical Unity slot-game frontend with custom sprite-editor and asset-bundle build tooling.',
    language: 'C# / Unity',
    languageColor: '#7355dd',
    domain: 'Frameworks',
    githubUrl: 'https://github.com/octadecimal/Combust.App',
  },
] as const;

export const PROJECT_CATEGORIES: readonly ('All' | ProjectCategory)[] = [
  'All',
  'Platforms',
  'Developer Tools',
  'Games & Math',
  'Physical Craft',
] as const;
