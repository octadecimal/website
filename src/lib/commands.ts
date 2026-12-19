import {
  CATALOG_REPOS,
  GITHUB_PROFILE_URL,
  RESUME_URL,
  THEME_ORDER,
  type ThemeId,
} from '../data/site';

export interface CommandProject {
  readonly id: string;
  readonly name: string;
  readonly githubUrl: string;
}

export const DEFAULT_COMMAND_PROJECTS: readonly CommandProject[] = [
  { id: 'folkstead', name: 'Folkstead', githubUrl: 'https://github.com/folkstead/folkstead' },
  { id: 'upshot', name: 'Upshot', githubUrl: 'https://github.com/octadecimal/upshot' },
  { id: 'emotiona', name: 'Emotiona', githubUrl: 'https://github.com/octadecimal/emotiona' },
  { id: 'bloom', name: 'Bloom', githubUrl: 'https://github.com/octadecimal/bloom' },
  { id: 'medspread', name: 'Medspread', githubUrl: 'https://github.com/octadecimal/medspread' },
  { id: 'homespace', name: 'Homespace', githubUrl: 'https://github.com/octadecimal/homespace' },
  { id: 'mle', name: 'MLE Platform', githubUrl: 'https://github.com/octadecimal/mle' },
  {
    id: 'ww-daybed',
    name: 'Bay Window Daybed',
    githubUrl: 'https://github.com/octadecimal/ww-daybed',
  },
  { id: 'virtue-crew', name: 'Virtue Crew', githubUrl: 'https://github.com/octadecimal/virtue-crew' },
  { id: 'mesh', name: 'Mesh', githubUrl: 'https://github.com/octadecimal/mesh' },
  { id: 'quietly', name: 'Quietly', githubUrl: 'https://github.com/octadecimal/quietly' },
  { id: 'spacer', name: 'Spacer', githubUrl: 'https://github.com/octadecimal/spacer' },
  { id: 'storm', name: 'Storm', githubUrl: 'https://github.com/octadecimal/Storm' },
  { id: 'bloom-unity', name: 'Bloom Unity', githubUrl: 'https://github.com/octadecimal/bloom-unity' },
  { id: 'o8', name: 'o8', githubUrl: 'https://github.com/octadecimal/o8' },
  { id: 'slotr', name: 'Slotr', githubUrl: 'https://github.com/octadecimal/slotr' },
  {
    id: 'longlost-unity',
    name: 'Longlost Unity',
    githubUrl: 'https://github.com/octadecimal/longlost-unity',
  },
  { id: 'chisel', name: 'Chisel', githubUrl: 'https://github.com/octadecimal/chisel' },
  {
    id: 'rust-slotsim',
    name: 'Rust Slotsim',
    githubUrl: 'https://github.com/octadecimal/rust-slotsim',
  },
  {
    id: 'cs-genetic-reelstrips',
    name: 'C# Genetic Reelstrips',
    githubUrl: 'https://github.com/octadecimal/cs-genetic-reelstrips',
  },
  { id: 'octane-core', name: 'Octane Core', githubUrl: 'https://github.com/octadecimal/octane-core' },
  {
    id: 'hx-neato-core',
    name: 'hx-neato-core',
    githubUrl: 'https://github.com/octadecimal/hx-neato-core',
  },
  { id: 'alchemical', name: 'Alchemical', githubUrl: 'https://github.com/octadecimal/alchemical' },
  {
    id: 'unity-terrain-gen',
    name: 'UnityTerrainGen',
    githubUrl: 'https://github.com/octadecimal/UnityTerrainGen',
  },
  { id: 'voyage', name: 'Voyage', githubUrl: 'https://github.com/octadecimal/voyage' },
  { id: 'nodebend', name: 'Nodebend', githubUrl: 'https://github.com/octadecimal/nodebend' },
  { id: 'curvebend', name: 'Curvebend', githubUrl: 'https://github.com/octadecimal/curvebend' },
  {
    id: 'neuralsense',
    name: 'NeuralSense',
    githubUrl: 'https://github.com/octadecimal/neuralsense',
  },
  { id: 'tilebreeze', name: 'TileBreeze', githubUrl: 'https://github.com/octadecimal/tilebreeze' },
  { id: 'breeze', name: 'Breeze', githubUrl: 'https://github.com/octadecimal/breeze' },
] as const;

export const DEFAULT_COMMAND_CATALOG: readonly CommandProject[] = CATALOG_REPOS.map((repo) => ({
  id: repo.id,
  name: repo.name,
  githubUrl: repo.githubUrl,
}));

export type CommandAction =
  | { readonly type: 'noop' }
  | {
      readonly type: 'navigate';
      readonly url: string;
      readonly external: boolean;
      readonly message: string;
    }
  | { readonly type: 'open'; readonly url: string; readonly message: string }
  | { readonly type: 'theme'; readonly theme: ThemeId; readonly message: string }
  | { readonly type: 'status'; readonly message: string }
  | { readonly type: 'error'; readonly message: string };

export function isThemeId(value: string): value is ThemeId {
  return value === 'phosphor' || value === 'slate' || value === 'paper';
}

export function getNextTheme(current: ThemeId): ThemeId {
  const idx = THEME_ORDER.indexOf(current);
  return THEME_ORDER[(idx + 1) % THEME_ORDER.length] ?? 'phosphor';
}

function cleanProjectTarget(rawArg: string): string {
  return rawArg
    .trim()
    .toLowerCase()
    .replace(/^~\/(pinned|projects)\//, '')
    .replace(/^projects\//, '')
    .replace(/\/.*$/, '');
}

function findProject(
  rawArg: string,
  projects: readonly CommandProject[],
): CommandProject | undefined {
  const cleaned = cleanProjectTarget(rawArg);
  if (!cleaned) return undefined;
  return (
    projects.find((p) => p.id.toLowerCase() === cleaned) ??
    projects.find((p) => p.name.toLowerCase() === cleaned)
  );
}

export function parseCommand(
  rawInput: string,
  currentTheme: ThemeId,
  projects: readonly CommandProject[] = DEFAULT_COMMAND_PROJECTS,
  catalog: readonly CommandProject[] = DEFAULT_COMMAND_CATALOG,
): CommandAction {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { type: 'noop' };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = (parts[0] ?? '').toLowerCase();
  const rest = parts.slice(1).join(' ').trim();
  const restLower = rest.toLowerCase();

  if (cmd === 'help' || cmd === '?') {
    return {
      type: 'status',
      message:
        'commands: <project>, cat <project>, open <repo|github>, ls, home, catalog, about, resume, theme [phosphor|slate|paper], help',
    };
  }

  if (cmd === 'ls' || cmd === 'projects') {
    const slugs = projects.map((p) => p.id).join('  ');
    const catalogSuffix = catalog.length > 0 ? ` (+${catalog.length} in catalog)` : '';
    return {
      type: 'status',
      message: `projects${catalogSuffix}: ${slugs}`,
    };
  }

  if (cmd === 'home' || cmd === '..') {
    return {
      type: 'navigate',
      url: '/',
      external: false,
      message: 'navigating to /',
    };
  }

  if (cmd === 'cd') {
    if (!restLower || restLower === '~' || restLower === '/' || restLower === '..') {
      return {
        type: 'navigate',
        url: '/',
        external: false,
        message: 'navigating to /',
      };
    }
    if (restLower === 'catalog' || restLower === '~/catalog' || restLower === 'archive' || restLower === '~/archive') {
      return {
        type: 'navigate',
        url: '/',
        external: false,
        message: 'all projects unified on / — navigating to /',
      };
    }
    if (restLower === 'about' || restLower === '~/about') {
      return {
        type: 'navigate',
        url: '/about/',
        external: false,
        message: 'navigating to /about/',
      };
    }
    const cdProject = findProject(rest, projects);
    if (cdProject) {
      return {
        type: 'navigate',
        url: `/projects/${cdProject.id}/`,
        external: false,
        message: `navigating to /projects/${cdProject.id}/`,
      };
    }
    return {
      type: 'error',
      message: `directory not found: "${rest}". Try: ~, catalog, about, or a project slug`,
    };
  }

  if (cmd === 'catalog' || cmd === 'archive') {
    return {
      type: 'navigate',
      url: '/',
      external: false,
      message: 'all projects unified on / — navigating to /',
    };
  }

  if (
    cmd === 'about' ||
    cmd === 'whoami' ||
    (cmd === 'man' && (!restLower || restLower === 'dylan-heyes'))
  ) {
    return {
      type: 'navigate',
      url: '/about/',
      external: false,
      message: 'navigating to /about/',
    };
  }

  if (cmd === 'resume') {
    return {
      type: 'navigate',
      url: RESUME_URL,
      external: true,
      message: `navigating to ${RESUME_URL}`,
    };
  }

  if (cmd === 'theme') {
    if (!restLower) {
      const next = getNextTheme(currentTheme);
      return {
        type: 'theme',
        theme: next,
        message: `theme switched to ${next}`,
      };
    }
    if (isThemeId(restLower)) {
      return {
        type: 'theme',
        theme: restLower,
        message: `theme set to ${restLower}`,
      };
    }
    return {
      type: 'error',
      message: `unknown theme "${rest}". Valid themes: ${THEME_ORDER.join(', ')}`,
    };
  }

  if (cmd === 'cat') {
    const project = findProject(rest, projects);
    if (project) {
      return {
        type: 'navigate',
        url: `/projects/${project.id}/`,
        external: false,
        message: `navigating to /projects/${project.id}/`,
      };
    }
    return {
      type: 'error',
      message: `project not found: "${rest || '(empty)'}". Try: ${projects.map((p) => p.id).join(', ')}`,
    };
  }

  if (cmd === 'open') {
    const cleaned = cleanProjectTarget(rest);
    if (cleaned === 'github') {
      return {
        type: 'open',
        url: GITHUB_PROFILE_URL,
        message: `opening ${GITHUB_PROFILE_URL} in a new tab`,
      };
    }
    const project = findProject(rest, projects) ?? findProject(rest, catalog);
    if (project) {
      return {
        type: 'open',
        url: project.githubUrl,
        message: `opening ${project.githubUrl} in a new tab`,
      };
    }
    return {
      type: 'error',
      message: `usage: open <${projects.map((p) => p.id).join('|')}|catalog-repo|github>`,
    };
  }

  const direct = findProject(trimmed, projects);
  if (direct) {
    return {
      type: 'navigate',
      url: `/projects/${direct.id}/`,
      external: false,
      message: `navigating to /projects/${direct.id}/`,
    };
  }

  return {
    type: 'error',
    message: `command not found: "${trimmed}". Type "help" for available commands.`,
  };
}
