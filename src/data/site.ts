export type ThemeId = 'ink' | 'paper';
export const DEFAULT_THEME: ThemeId = 'ink';
export const THEME_STORAGE_KEY = 'octadecimal-theme';

export const SITE_URL = 'https://octadecimal.com';
export const GITHUB_PROFILE_URL = 'https://github.com/octadecimal';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/dylanheyes/';
export const RESUME_URL = 'https://www.dylanheyes.com';
export const SOURCE_REPO_URL = 'https://github.com/octadecimal/website';

export const PROFILE = {
  name: 'Dylan Heyes',
  handle: 'octadecimal',
  role: 'Principal Software Architect & hands-on engineer',
  headline: 'I build game platforms, engines, and the tools around them.',
  headlineAside: 'Also furniture, and pizza from scratch.',
  homeBio:
    "I'm a self-taught engineer, programming since 1998, who designs regulated casino game platforms and the shared runtimes they ship on. Outside of work I build community apps, AI developer tools, and woodworking projects.",
  aboutHeadline: 'Building platforms, developer tools, deterministic game engines, and parametric furniture.',
  extendedBio: [
    "I'm self-taught. I started programming in 1998 and have built software professionally for 18 years, 16 of them in casino iGaming, including Principal Architect and Lead Game Developer roles at MahiGaming (Games Global).",
    'There I designed organization-wide game platforms, custom engines, visual node-graph editors, and shared runtimes shipping 100+ regulated titles.',
    'Outside of work I build independent community apps, multi-agent coding tools, deterministic Rust slot-math studios, parametric woodworking furniture, and pizza from scratch.',
  ],
  location: 'Las Vegas, NV',
  programmingSince: '1998, self-taught',
  professionalYears: 18,
  casinoYears: 16,
  daybedIterations: 4,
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
    { label: 'Résumé', handle: 'dylanheyes.com', href: RESUME_URL },
    { label: 'GitHub', handle: 'github.com/octadecimal', href: GITHUB_PROFILE_URL },
    { label: 'LinkedIn', handle: 'in/dylanheyes', href: LINKEDIN_URL },
  ],
} as const;
