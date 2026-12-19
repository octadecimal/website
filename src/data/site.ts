export type ThemeId = 'phosphor' | 'slate' | 'paper';

export const THEME_ORDER: readonly ThemeId[] = ['phosphor', 'slate', 'paper'] as const;
export const DEFAULT_THEME: ThemeId = 'phosphor';
export const THEME_STORAGE_KEY = 'octadecimal-theme';

export const SITE_URL = 'https://octadecimal.com';
export const GITHUB_PROFILE_URL = 'https://github.com/octadecimal';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/dylanheyes/';
export const RESUME_URL = 'https://www.dylanheyes.com';
export const SOURCE_REPO_URL = 'https://github.com/octadecimal/website';

export type CatalogDomain = 'Platforms' | 'Developer Tools' | 'Games & Math' | 'Frameworks';

export type CatalogDomainSlug = 'platforms' | 'devtools' | 'games-math' | 'frameworks';

export const CATALOG_DOMAINS: readonly ('all' | CatalogDomainSlug)[] = [
  'all',
  'platforms',
  'devtools',
  'games-math',
  'frameworks',
] as const;

export interface CatalogRepo {
  readonly id: string;
  readonly name: string;
  readonly repo: string;
  readonly defaultBranch: string;
  readonly year: string;
  readonly description: string;
  readonly language: string;
  readonly languageColor: string;
  readonly domain: CatalogDomain;
  readonly domainSlug: CatalogDomainSlug;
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
    'Principal Software Architect in Las Vegas with 16+ years building regulated game platforms, custom engines, and shared runtimes powering 100+ titles and 120M+ daily rounds. Outside of work I build community apps, AI developer tools, woodworking projects, and pizza from scratch.',
  bio: 'Principal Software Architect and hands-on engineer in Las Vegas with 16+ years building regulated game platforms, shared runtimes (100+ titles, 120M+ daily rounds), custom game engines, and AI developer toolingâ€”plus woodworking and making pizza from scratch.',
  extendedBio: [
    'Over 16+ years in Las Vegasâ€”including Principal Architect and Lead Game Developer roles at MahiGaming (Games Global)â€”I have designed organization-wide game platforms, custom engines, visual node-graph editors, and shared runtimes shipping 100+ regulated titles at 120M+ daily rounds.',
    'Outside of work I build independent community apps, multi-agent coding tools, deterministic Rust slot-math studios, parametric woodworking furniture, and pizza from scratch.',
  ],
  location: 'Las Vegas, NV',
  coordinates: '36.1699Â° N, 115.1398Â° W',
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
    { label: 'RÃ©sumÃ©', handle: 'dylanheyes.com', href: RESUME_URL },
  ],
} as const;

export const CATALOG_REPOS: readonly CatalogRepo[] = [] as const;
