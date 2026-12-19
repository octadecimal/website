export type ThemeId = 'phosphor' | 'slate' | 'paper';

export const THEME_ORDER: readonly ThemeId[] = ['phosphor', 'slate', 'paper'] as const;
export const DEFAULT_THEME: ThemeId = 'phosphor';
export const THEME_STORAGE_KEY = 'octadecimal-theme';

export const SITE_URL = 'https://octadecimal.com';
export const GITHUB_PROFILE_URL = 'https://github.com/octadecimal';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/dylanheyes/';
export const RESUME_URL = 'https://www.dylanheyes.com';
export const SOURCE_REPO_URL = 'https://github.com/octadecimal/website';

export type ArchiveDomain = 'Games' | 'Frameworks' | 'Libraries';

export const ARCHIVE_DOMAINS: readonly ('All' | ArchiveDomain)[] = [
  'All',
  'Games',
  'Frameworks',
  'Libraries',
] as const;

export interface ArchiveRepo {
  readonly name: string;
  readonly repo: string;
  readonly description: string;
  readonly language: string;
  readonly languageColor: string;
  readonly domain: ArchiveDomain;
  readonly githubUrl: string;
}

export interface ProfileLink {
  readonly label: string;
  readonly handle: string;
  readonly href: string;
}

export interface FocusArea {
  readonly title: string;
  readonly detail: string;
}

export interface PersonProfile {
  readonly name: string;
  readonly handle: string;
  readonly role: string;
  readonly headline: string;
  readonly homeBio: string;
  readonly bio: string;
  readonly extendedBio: readonly string[];
  readonly location: string;
  readonly coordinates: string;
  readonly yearsExperience: string;
  readonly focusAreas: readonly FocusArea[];
  readonly coreStack: readonly string[];
  readonly links: readonly ProfileLink[];
}

export const PROFILE: PersonProfile = {
  name: 'Dylan Heyes',
  handle: 'octadecimal',
  role: 'Principal Software Architect & Hands-On Engineer',
  headline:
    'Building platforms, developer tools, deterministic game engines, and parametric furniture.',
  homeBio:
    'Software architect in Las Vegas with 16+ years in regulated game platforms. Outside of work I build community apps, developer tools, slot-math studios, and furniture generated from Python.',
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
      detail:
        'Independent social spaces, meetup coordination, and self-hostable TypeScript systems.',
    },
    {
      title: 'AI Developer Tooling',
      detail:
        'Multi-agent planning, parallel TDD workers, model routing, and review pipelines.',
    },
    {
      title: 'Deterministic Game Math & Engines',
      detail:
        'Strict trust boundaries between visual studios, compiled Rust math, and authoritative runtimes.',
    },
    {
      title: 'Parametric CAD & Woodworking',
      detail:
        'Headless Python + Blender generators turning room measurements into 3D models and shop cut lists.',
    },
  ],
  coreStack: ['TypeScript', 'React', 'Rust', 'C#', 'Python', 'NestJS', 'Unity', 'Blender'],
  links: [
    { label: 'GitHub', handle: 'github.com/octadecimal', href: GITHUB_PROFILE_URL },
    { label: 'LinkedIn', handle: 'in/dylanheyes', href: LINKEDIN_URL },
    { label: 'Résumé', handle: 'dylanheyes.com', href: RESUME_URL },
  ],
} as const;

export const ARCHIVE_REPOS: readonly ArchiveRepo[] = [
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
