export type ThemeId = 'ink' | 'paper';
export const DEFAULT_THEME: ThemeId = 'ink';
export const THEME_STORAGE_KEY = 'octadecimal-theme';

export const SITE_URL = 'https://octadecimal.com';
export const GITHUB_PROFILE_URL = 'https://github.com/octadecimal';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/dylanheyes/';
export const EMAIL_ADDRESS = 'dheyes@gmail.com';
export const EMAIL_URL = `mailto:${EMAIL_ADDRESS}`;
export const RESUME_URL = 'https://www.dylanheyes.com';
export const SOURCE_REPO_URL = 'https://github.com/octadecimal/website';

export const PROFILE = {
  name: 'Dylan Heyes',
  handle: 'octadecimal',
  role: 'Principal Software Architect',
  headline: 'I build game platforms, engines, and the tools around them.',
  headlineAside: 'Off the clock: more code, woodworking, and pizza from scratch.',
  homeBio:
    "I've been programming for fun since 1998 and professionally for 18 years, 16 of them on regulated casino games and the platforms behind them. Most recently, as Principal Architect at MahiGaming (Games Global), I designed the game platform that replaced the legacy stack across four studios: a custom engine with a rich, interactive visual authoring environment, now behind 100+ games. I've never stopped building for fun, either: lately that's community apps, AI developer tools and woodworking projects designed in code.",
  availability: 'Open to principal and architect roles, remote or in Las Vegas',
  aboutHeadline: 'Game platforms by trade.',
  aboutHeadlineAside: 'Apps, dev tools and woodworking for the love of it.',
  extendedBio: [
    "I started programming in 1998 because I loved it, and I still do. I've built software professionally for 18 years, 16 of them in regulated casino gaming: building a casino engine from scratch at Genesis Gaming, leading the Flash-to-HTML5 engine migration at Gamesys, and most recently serving as Lead Game Developer and then Principal Architect at MahiGaming (Games Global).",
    "At MahiGaming I designed the game platform that replaced the legacy stack across four studios: a custom game engine with a rich, interactive visual authoring environment, now behind 100+ games. I also led a generative-AI initiative for slot development, and I'm a co-inventor on a 2026 U.S. patent for seed-based reel features.",
    "Most evenings and weekends I'm still writing code for fun. Lately that's meant community apps, multi-agent coding tools, and a Rust slot-math studio. I also enjoy woodworking and making pizza from scratch.",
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
        'Tools that let coding agents plan, test and review work the way a careful team would.',
    },
    {
      title: 'Deterministic Game Math & Engines',
      detail:
        'Game math that gives the same answer every time, from the design tool to the live server.',
    },
    {
      title: 'Parametric CAD & Woodworking',
      detail:
        'Python and Blender generators that turn room measurements into 3D models and shop cut lists.',
    },
  ],
  coreStack: ['TypeScript', 'React', 'Rust', 'C#', 'Python', 'NestJS', 'Unity', 'Blender'],
  links: [
    { label: 'Résumé', handle: 'dylanheyes.com', href: RESUME_URL },
    { label: 'GitHub', handle: 'github.com/octadecimal', href: GITHUB_PROFILE_URL },
    { label: 'LinkedIn', handle: 'in/dylanheyes', href: LINKEDIN_URL },
  ],
} as const;
