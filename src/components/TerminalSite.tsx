import { ArrowUpRight, Palette } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PINNED_PROJECTS, PROFILE, type Project, type ProjectId } from '../data/profile';
import {
  TERMINAL_THEMES,
  THEME_ORDER,
  type TerminalThemeId,
} from '../types/theme';
import { AboutView } from './AboutView';
import { ArchiveView } from './ArchiveView';
import { CommandBar, type CommandEntry } from './CommandBar';
import { ProjectDossier } from './ProjectDossier';

type SectionTab = 'pinned' | 'archive' | 'about';
type FilterTag = 'all' | 'platforms' | 'devtools' | 'games-math' | 'craft';

const FILTER_TAGS: readonly { id: FilterTag; label: string; cmd: string }[] = [
  { id: 'all', label: 'all (6)', cmd: 'ls ~/pinned' },
  { id: 'platforms', label: 'platforms', cmd: 'ls ~/pinned --tag=platforms' },
  { id: 'devtools', label: 'devtools', cmd: 'ls ~/pinned --tag=devtools' },
  { id: 'games-math', label: 'games-math', cmd: 'ls ~/pinned --tag=math' },
  { id: 'craft', label: 'craft', cmd: 'ls ~/pinned --tag=craft' },
];

function getInitialTheme(): TerminalThemeId {
  try {
    const saved = window.localStorage.getItem('octadecimal-theme');
    if (saved === 'phosphor' || saved === 'slate' || saved === 'paper') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'phosphor';
}

function getInitialState(): { section: SectionTab; projectId: ProjectId } {
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace(/^#/, '');
  const sectionParam = params.get('section');
  const projectParam = params.get('project') ?? hash;

  const matchedProject = PINNED_PROJECTS.find((p) => p.id === projectParam);
  if (matchedProject) {
    return { section: 'pinned', projectId: matchedProject.id };
  }
  if (sectionParam === 'archive' || sectionParam === 'about') {
    return { section: sectionParam, projectId: PINNED_PROJECTS[0]!.id };
  }
  return { section: 'pinned', projectId: PINNED_PROJECTS[0]!.id };
}

export function TerminalSite() {
  const initial = useMemo(getInitialState, []);
  const [section, setSection] = useState<SectionTab>(initial.section);
  const [filter, setFilter] = useState<FilterTag>('all');
  const [activeId, setActiveId] = useState<ProjectId>(initial.projectId);
  const [themeId, setThemeId] = useState<TerminalThemeId>(getInitialTheme);
  const [entries, setEntries] = useState<CommandEntry[]>([]);

  const cmdInputRef = useRef<HTMLInputElement>(null);
  const nextEntryId = useRef<number>(1);
  const theme = TERMINAL_THEMES[themeId];
  const v = theme.vars;

  const filteredProjects = useMemo(() => {
    return PINNED_PROJECTS.filter((p) => {
      if (filter === 'all') return true;
      if (filter === 'platforms') return p.category === 'Platforms';
      if (filter === 'devtools') return p.category === 'Developer Tools';
      if (filter === 'games-math') return p.category === 'Games & Math';
      return p.category === 'Physical Craft';
    });
  }, [filter]);

  const activeProject: Project =
    filteredProjects.find((p) => p.id === activeId) ??
    filteredProjects[0] ??
    PINNED_PROJECTS[0]!;

  // Sync URL query params cleanly without polluting history stack
  useEffect(() => {
    const params = new URLSearchParams();
    if (section === 'pinned') {
      params.set('project', activeProject.id);
    } else {
      params.set('section', section);
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [section, activeProject.id]);

  // Persist theme choice & sync body background
  useEffect(() => {
    document.body.style.backgroundColor = theme.vars.bg;
    try {
      window.localStorage.setItem('octadecimal-theme', themeId);
    } catch {
      // Ignore storage access errors
    }
  }, [themeId, theme.vars.bg]);

  const cycleTheme = useCallback(() => {
    setThemeId((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      return THEME_ORDER[(idx + 1) % THEME_ORDER.length] ?? 'phosphor';
    });
  }, []);

  const appendOutput = useCallback(
    (command: string, output: readonly string[], kind: CommandEntry['kind'] = 'info') => {
      const id = nextEntryId.current++;
      setEntries((prev) => [...prev.slice(-7), { id, command, output, kind }]);
    },
    [],
  );

  // Global keyboard shortcuts (desktop power-user ergonomics)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        cmdInputRef.current?.focus();
        return;
      }
      if (e.key === 't') {
        e.preventDefault();
        cycleTheme();
        return;
      }
      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        const proj = PINNED_PROJECTS[idx];
        if (proj) {
          setSection('pinned');
          setFilter('all');
          setActiveId(proj.id);
        }
        return;
      }
      if (section === 'pinned' && (e.key === 'j' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const curIdx = filteredProjects.findIndex((p) => p.id === activeProject.id);
        const next = filteredProjects[(curIdx + 1) % filteredProjects.length];
        if (next) setActiveId(next.id);
      } else if (section === 'pinned' && (e.key === 'k' || e.key === 'ArrowUp')) {
        e.preventDefault();
        const curIdx = filteredProjects.findIndex((p) => p.id === activeProject.id);
        const prev =
          filteredProjects[(curIdx - 1 + filteredProjects.length) % filteredProjects.length];
        if (prev) setActiveId(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [section, filteredProjects, activeProject.id, cycleTheme]);

  function handleRunCommand(raw: string) {
    const parts = raw.trim().split(/\s+/);
    const cmd = (parts[0] ?? '').toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    if (cmd === 'clear' || cmd === 'cls') {
      setEntries([]);
      return;
    }

    if (cmd === 'help' || cmd === '?') {
      appendOutput(raw, [
        'commands: ls [tag] · cat <project> · open <project> · archive · about · theme [phosphor|slate|paper] · clear',
        'shortcuts: j/k or ↑/↓ navigate tree · 1–6 jump to pinned project · / focus prompt · t cycle theme',
      ]);
      return;
    }

    if (cmd === 'whoami' || cmd === 'about' || cmd === 'man') {
      setSection('about');
      appendOutput(raw, [`${PROFILE.name} (@${PROFILE.handle}) — ${PROFILE.role} · ${PROFILE.location}`], 'ok');
      return;
    }

    if (cmd === 'archive') {
      setSection('archive');
      appendOutput(raw, ['switched to ~/archive (7 public repositories)'], 'ok');
      return;
    }

    if (cmd === 'theme') {
      if (arg === 'phosphor' || arg === 'slate' || arg === 'paper') {
        setThemeId(arg);
        appendOutput(raw, [`theme set to "${arg}"`], 'ok');
      } else {
        const nextIdx = (THEME_ORDER.indexOf(themeId) + 1) % THEME_ORDER.length;
        const next = THEME_ORDER[nextIdx] ?? 'phosphor';
        setThemeId(next);
        appendOutput(raw, [`theme cycled to "${next}" (options: phosphor, slate, paper)`], 'ok');
      }
      return;
    }

    if (cmd === 'ls' || cmd === 'projects') {
      setSection('pinned');
      if (arg.includes('platform')) setFilter('platforms');
      else if (arg.includes('dev')) setFilter('devtools');
      else if (arg.includes('math') || arg.includes('game')) setFilter('games-math');
      else if (arg.includes('craft') || arg.includes('wood')) setFilter('craft');
      else setFilter('all');

      appendOutput(
        raw,
        [PINNED_PROJECTS.map((p) => `${p.id}/ (${p.primaryLanguage})`).join('   ')],
        'ok',
      );
      return;
    }

    if (cmd === 'cat' || cmd === 'cd' || cmd === 'view') {
      const cleaned = arg.replace(/^~\/pinned\//, '').replace(/\/.*$/, '');
      const match = PINNED_PROJECTS.find(
        (p) => p.id === cleaned || p.name.toLowerCase().includes(cleaned),
      );
      if (match && cleaned.length > 0) {
        setSection('pinned');
        setFilter('all');
        setActiveId(match.id);
        appendOutput(raw, [`loaded ~/pinned/${match.id}/README.md — ${match.tagline}`], 'ok');
      } else {
        appendOutput(
          raw,
          [`project not found: "${arg || '(empty)'}". Try: ${PINNED_PROJECTS.map((p) => p.id).join(', ')}`],
          'err',
        );
      }
      return;
    }

    if (cmd === 'open') {
      const cleaned = arg.replace(/^~\/pinned\//, '').replace(/\/.*$/, '');
      const match = PINNED_PROJECTS.find(
        (p) => p.id === cleaned || p.name.toLowerCase().includes(cleaned),
      );
      if (match && cleaned.length > 0) {
        window.open(match.githubUrl, '_blank', 'noopener,noreferrer');
        appendOutput(raw, [`opening ${match.githubUrl} in a new tab`], 'ok');
      } else if (cleaned === 'github') {
        window.open('https://github.com/octadecimal', '_blank', 'noopener,noreferrer');
        appendOutput(raw, ['opening https://github.com/octadecimal'], 'ok');
      } else {
        appendOutput(raw, [`usage: open <${PINNED_PROJECTS.map((p) => p.id).join('|')}>`], 'err');
      }
      return;
    }

    // Direct project slug shortcut (typing just "bloom" or "upshot")
    const direct = PINNED_PROJECTS.find((p) => p.id === cmd || p.name.toLowerCase() === cmd);
    if (direct) {
      setSection('pinned');
      setFilter('all');
      setActiveId(direct.id);
      appendOutput(raw, [`loaded ~/pinned/${direct.id}/README.md`], 'ok');
      return;
    }

    appendOutput(raw, [`command not found: "${cmd}". Type "help" for available commands.`], 'err');
  }

  const activeFilterObj = FILTER_TAGS.find((f) => f.id === filter) ?? FILTER_TAGS[0]!;
  const pathLabel =
    section === 'pinned'
      ? `~/pinned/${activeProject.id}`
      : section === 'archive'
        ? '~/archive'
        : '~/about';

  return (
    <div
      className="min-h-screen font-mono transition-colors duration-200"
      style={{ backgroundColor: v.bg, color: v.text }}
    >
      <div className="mx-auto max-w-6xl px-2.5 py-3 sm:px-6 sm:py-7">
        {/* Main Terminal Frame */}
        <div
          className="overflow-hidden rounded-xl border shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
          style={{ borderColor: v.border, backgroundColor: v.surface }}
        >
          {/* Top Titlebar & Primary Section Navigation */}
          <header
            className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5 sm:px-5"
            style={{ borderColor: v.border, backgroundColor: v.surfaceAlt }}
          >
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: v.accent }} />
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: v.primary }} />
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: v.borderStrong }} />
              <span className="ml-1.5 truncate text-[11px] sm:text-xs" style={{ color: v.muted }}>
                <span style={{ color: v.primary }}>octadecimal</span>
                <span className="hidden sm:inline">@las-vegas</span>:{pathLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Primary section tabs */}
              <nav
                className="inline-flex rounded-md border p-0.5 text-[11px]"
                style={{ borderColor: v.border, backgroundColor: v.bg }}
                aria-label="Primary sections"
              >
                {(
                  [
                    { id: 'pinned', label: 'pinned' },
                    { id: 'archive', label: 'archive' },
                    { id: 'about', label: 'about' },
                  ] as const
                ).map((tab) => {
                  const isActive = section === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSection(tab.id)}
                      className="cursor-pointer rounded px-2.5 py-1 transition-colors"
                      style={{
                        backgroundColor: isActive ? v.primarySoft : 'transparent',
                        color: isActive ? v.primary : v.muted,
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={cycleTheme}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors"
                style={{
                  borderColor: v.border,
                  backgroundColor: v.bg,
                  color: v.muted,
                }}
                title="Cycle color theme (shortcut: t)"
                aria-label={`Switch theme (current: ${theme.label})`}
              >
                <Palette className="h-3.5 w-3.5" style={{ color: v.accent }} />
                <span className="hidden sm:inline">{theme.label}</span>
              </button>
            </div>
          </header>

          {/* Compact whoami identity strip */}
          <section
            className="border-b px-4 py-4 sm:px-6 sm:py-5"
            style={{ borderColor: v.border }}
          >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <div className="text-[11px]" style={{ color: v.primary }}>
                  <span style={{ color: v.accent }}>$</span> whoami
                </div>
                <h1
                  className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl"
                  style={{ color: v.textStrong }}
                >
                  {PROFILE.name}{' '}
                  <span className="text-sm font-normal sm:text-base" style={{ color: v.accent }}>
                    (@{PROFILE.handle})
                  </span>
                </h1>
                <p
                  className="mt-2 max-w-2xl font-sans text-sm leading-relaxed"
                  style={{ color: v.muted }}
                >
                  {PROFILE.bio}
                </p>
              </div>

              {/* Compact dossier meta box */}
              <div
                className="rounded-lg border p-3.5 text-xs lg:col-span-4"
                style={{ borderColor: v.border, backgroundColor: v.bg }}
              >
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span style={{ color: v.dim }}>ROLE</span>
                    <span className="truncate text-right" style={{ color: v.textStrong }}>
                      Principal Architect
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span style={{ color: v.dim }}>LOC</span>
                    <span className="truncate text-right" style={{ color: v.text }}>
                      {PROFILE.location}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span style={{ color: v.dim }}>EXP</span>
                    <span style={{ color: v.primary }}>{PROFILE.yearsExperience}</span>
                  </div>
                </div>
                <div
                  className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 border-t pt-2.5 text-[11px]"
                  style={{ borderColor: v.border }}
                >
                  {PROFILE.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 hover:underline"
                      style={{ color: v.accent }}
                    >
                      [{link.label.toLowerCase()}]
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Filter command bar (shown in pinned section) */}
          {section === 'pinned' && (
            <div
              className="border-b px-4 py-2.5 sm:px-6"
              style={{ borderColor: v.border, backgroundColor: v.bg }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  <span className="shrink-0 text-xs" style={{ color: v.accent }}>
                    $
                  </span>
                  {FILTER_TAGS.map((tag) => {
                    const selected = filter === tag.id;
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => setFilter(tag.id)}
                        className="shrink-0 cursor-pointer rounded px-2.5 py-1 text-[11px] transition-colors"
                        style={{
                          backgroundColor: selected ? v.primarySoft : v.surfaceAlt,
                          color: selected ? v.primary : v.muted,
                          border: `1px solid ${selected ? v.primary : v.border}`,
                        }}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>

                <span className="hidden text-[11px] md:inline" style={{ color: v.dim }}>
                  &gt; {activeFilterObj.cmd}
                </span>
              </div>

              {/* Mobile horizontal project picker (replaces left tree cleanly on phone) */}
              <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
                {filteredProjects.map((proj) => {
                  const isCurrent = activeProject.id === proj.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setActiveId(proj.id)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors"
                      style={{
                        borderColor: isCurrent ? v.accent : v.border,
                        backgroundColor: isCurrent ? v.accentSoft : v.surface,
                        color: isCurrent ? v.textStrong : v.muted,
                      }}
                    >
                      <span style={{ color: isCurrent ? v.accent : v.dim }}>{proj.index}</span>
                      <span>{proj.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Body: 2-pane on Desktop for Pinned, full width for Archive/About */}
          {section === 'pinned' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Desktop Left Project Tree */}
              <aside
                className="hidden border-r p-5 lg:col-span-4 lg:block"
                style={{ borderColor: v.border }}
              >
                <div className="sticky top-6 space-y-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[11px]" style={{ color: v.dim }}>
                      <span>~/pinned/ ({filteredProjects.length})</span>
                      <span>↑/↓ or 1–6</span>
                    </div>

                    <ul className="space-y-1.5">
                      {filteredProjects.map((project, idx) => {
                        const isCurrent = activeProject.id === project.id;
                        const branch = idx === filteredProjects.length - 1 ? '└──' : '├──';
                        return (
                          <li key={project.id}>
                            <button
                              type="button"
                              onClick={() => setActiveId(project.id)}
                              className="group flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2.5 text-left text-xs transition-colors"
                              style={{
                                backgroundColor: isCurrent ? v.surfaceHover : 'transparent',
                                color: isCurrent ? v.textStrong : v.muted,
                                border: `1px solid ${isCurrent ? v.primary : 'transparent'}`,
                              }}
                            >
                              <span className="min-w-0 truncate">
                                <span className="mr-2" style={{ color: v.dim }}>
                                  {branch}
                                </span>
                                <span
                                  className="font-medium"
                                  style={{ color: isCurrent ? v.accent : v.primary }}
                                >
                                  {project.id}/
                                </span>
                              </span>
                              <span
                                className="ml-2 inline-flex shrink-0 items-center gap-1.5 text-[10px]"
                                style={{ color: v.dim }}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: project.languageColor }}
                                />
                                {project.primaryLanguage}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Stack summary card */}
                  <div
                    className="rounded-lg border p-3.5 text-[11px]"
                    style={{ borderColor: v.border, backgroundColor: v.bg }}
                  >
                    <div style={{ color: v.accent }}>$ cat ~/.stack</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {PROFILE.coreStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded px-2 py-0.5 text-[10px]"
                          style={{
                            backgroundColor: v.surfaceAlt,
                            color: v.text,
                            border: `1px solid ${v.border}`,
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Quick shortcut legend */}
                  <div
                    className="rounded-lg border p-3.5 text-[10px] leading-relaxed"
                    style={{ borderColor: v.border, backgroundColor: v.bg, color: v.dim }}
                  >
                    <div className="mb-1.5 uppercase tracking-wider" style={{ color: v.muted }}>
                      Keybindings
                    </div>
                    <div className="flex justify-between">
                      <span>navigate projects</span>
                      <span style={{ color: v.text }}>j / k · ↑ / ↓</span>
                    </div>
                    <div className="flex justify-between">
                      <span>jump to project</span>
                      <span style={{ color: v.text }}>1 – 6</span>
                    </div>
                    <div className="flex justify-between">
                      <span>focus prompt</span>
                      <span style={{ color: v.text }}>/</span>
                    </div>
                    <div className="flex justify-between">
                      <span>cycle theme</span>
                      <span style={{ color: v.text }}>t</span>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Right Dossier Pane */}
              <main className="p-4 sm:p-6 lg:col-span-8">
                <ProjectDossier project={activeProject} theme={theme} />
              </main>
            </div>
          ) : (
            <main className="p-4 sm:p-6">
              {section === 'archive' ? (
                <ArchiveView theme={theme} />
              ) : (
                <AboutView theme={theme} />
              )}
            </main>
          )}

          {/* Interactive Shell Command Prompt */}
          <CommandBar
            theme={theme}
            inputRef={cmdInputRef}
            entries={entries}
            onRunCommand={handleRunCommand}
            onClearEntries={() => setEntries([])}
          />
        </div>

        {/* Minimal sub-footer */}
        <footer
          className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]"
          style={{ color: v.dim }}
        >
          <span>
            {PROFILE.name} · @{PROFILE.handle} · {PROFILE.coordinates}
          </span>
          <a
            href="https://github.com/octadecimal/website"
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
            style={{ color: v.muted }}
          >
            source: octadecimal/website ↗
          </a>
        </footer>
      </div>
    </div>
  );
}
