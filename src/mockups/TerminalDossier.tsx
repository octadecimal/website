import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import { PINNED_PROJECTS, PROFILE, type Project } from '../data/profile';

type ShellCommand = 'all' | 'platforms' | 'devtools' | 'games-math' | 'craft';

const COMMANDS: readonly { id: ShellCommand; cmd: string; label: string }[] = [
  { id: 'all', cmd: 'ls ~/pinned', label: 'all (6)' },
  { id: 'platforms', cmd: 'ls ~/pinned --tag=platforms', label: 'platforms' },
  { id: 'devtools', cmd: 'ls ~/pinned --tag=devtools', label: 'devtools' },
  { id: 'games-math', cmd: 'ls ~/pinned --tag=math', label: 'games-math' },
  { id: 'craft', cmd: 'ls ~/pinned --tag=craft', label: 'craft' },
];

export function TerminalDossier() {
  const [cmd, setCmd] = useState<ShellCommand>('all');
  const [activeId, setActiveId] = useState<string>('folkstead');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = PINNED_PROJECTS.filter((p) => {
    if (cmd === 'all') return true;
    if (cmd === 'platforms') return p.category === 'Platforms';
    if (cmd === 'devtools') return p.category === 'Developer Tools';
    if (cmd === 'games-math') return p.category === 'Games & Math';
    return p.category === 'Physical Craft';
  });

  const active: Project =
    filtered.find((p) => p.id === activeId) ?? filtered[0] ?? PINNED_PROJECTS[0]!;

  function handleCopyClone(project: Project) {
    const text = `git clone ${project.githubUrl}.git`;
    void navigator.clipboard?.writeText(text);
    setCopiedId(project.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === project.id ? null : prev)), 1500);
  }

  return (
    <div className="min-h-screen bg-[#0B0E0C] font-mono text-[#D6E6D7] selection:bg-[#F5A623]/30">
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-8">
        {/* Terminal window chrome */}
        <div className="overflow-hidden rounded-xl border border-[#243227] bg-[#0F1410] shadow-[0_20px_70px_rgba(0,0,0,0.65)]">
          {/* Titlebar */}
          <header className="flex items-center justify-between border-b border-[#243227] bg-[#131915] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F5A623]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#7EE787]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#3B4F40]" />
              <span className="ml-2 text-[#8CA691]">
                octadecimal@las-vegas: ~/portfolio
              </span>
            </div>
            <div className="hidden text-[11px] text-[#6E8673] sm:block">
              SESSION: 2026.12 · TTY1
            </div>
          </header>

          {/* whoami prompt block */}
          <section className="border-b border-[#243227] p-4 sm:p-6">
            <div className="text-xs text-[#7EE787]">
              <span className="text-[#F5A623]">$</span> whoami --verbose
            </div>

            <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h1 className="text-2xl font-semibold tracking-tight text-[#F3FAF4] sm:text-3xl">
                  {PROFILE.name}{' '}
                  <span className="text-base font-normal text-[#F5A623]">
                    (@{PROFILE.handle})
                  </span>
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-[#A6BFA9] sm:text-sm">
                  {PROFILE.bio}
                </p>
              </div>
              <div className="rounded-lg border border-[#243227] bg-[#0B0E0C] p-3.5 text-xs lg:col-span-4">
                <div className="flex justify-between">
                  <span className="text-[#6E8673]">ROLE</span>
                  <span className="text-[#D6E6D7]">Principal Architect</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span className="text-[#6E8673]">LOC</span>
                  <span className="text-[#D6E6D7]">{PROFILE.location}</span>
                </div>
                <div className="mt-1.5 flex justify-between">
                  <span className="text-[#6E8673]">EXP</span>
                  <span className="text-[#7EE787]">{PROFILE.yearsExperience}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-[#1E2A21] pt-2.5">
                  {PROFILE.links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#F5A623] hover:underline"
                    >
                      [{link.label.toLowerCase()}]
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Command filter bar */}
          <div className="border-b border-[#243227] bg-[#0C100D] px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#F5A623]">$</span>
              {COMMANDS.map((c) => {
                const isSelected = cmd === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCmd(c.id)}
                    className={`cursor-pointer rounded px-2.5 py-1 text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#7EE787]/15 text-[#7EE787] ring-1 ring-[#7EE787]/50'
                        : 'bg-[#131A15] text-[#8CA691] hover:text-[#D6E6D7]'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 hidden text-[11px] text-[#5B7360] sm:block">
              &gt; {COMMANDS.find((c) => c.id === cmd)?.cmd}
            </div>
          </div>

          {/* Interactive tree + man-page preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left project tree */}
            <aside className="border-b border-[#243227] p-4 lg:col-span-5 lg:border-r lg:border-b-0 sm:p-5">
              <div className="mb-3 text-[11px] text-[#6E8673]">
                ~/pinned/ ({filtered.length} entries)
              </div>
              <ul className="space-y-1.5">
                {filtered.map((project, idx) => {
                  const isCurrent = active.id === project.id;
                  const branch = idx === filtered.length - 1 ? '└──' : '├──';
                  return (
                    <li key={project.id}>
                      <button
                        type="button"
                        onClick={() => setActiveId(project.id)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                          isCurrent
                            ? 'bg-[#19231B] text-[#F3FAF4] ring-1 ring-[#7EE787]/40'
                            : 'text-[#9CB5A0] hover:bg-[#131A15]'
                        }`}
                      >
                        <span className="truncate">
                          <span className="mr-2 text-[#4E6453]">{branch}</span>
                          <span className={isCurrent ? 'text-[#F5A623]' : 'text-[#7EE787]'}>
                            {project.id}/
                          </span>
                        </span>
                        <span className="ml-2 shrink-0 text-[10px] text-[#6E8673]">
                          {project.primaryLanguage}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 rounded-lg border border-[#1E2A21] bg-[#0B0E0C] p-3 text-[11px] text-[#7F9884]">
                <div className="text-[#F5A623]">$ cat ~/.stack</div>
                <div className="mt-1.5 leading-relaxed">
                  {PROFILE.coreStack.join(' · ')}
                </div>
              </div>
            </aside>

            {/* Right man-page / README detail */}
            <section className="p-4 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#243227] pb-3 text-xs">
                <span className="text-[#7EE787]">
                  <span className="text-[#F5A623]">$</span> cat ~/pinned/{active.id}/README.md
                </span>
                <span className="rounded border border-[#2C3E30] bg-[#131915] px-2 py-0.5 text-[10px] text-[#F5A623]">
                  {active.status}
                </span>
              </div>

              <div className="mt-4 overflow-hidden rounded-lg border border-[#243227]">
                <ProjectArtwork projectId={active.id} tone="terminal" />
              </div>

              <div className="mt-4">
                <h2 className="text-xl font-semibold text-[#F3FAF4]">
                  # {active.name}
                </h2>
                <p className="mt-1.5 text-xs text-[#F5A623] sm:text-sm">
                  {active.tagline}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#A6BFA9]">
                  {active.summary}
                </p>
              </div>

              {/* Architecture lines */}
              <div className="mt-5 rounded-lg border border-[#243227] bg-[#0B0E0C] p-3.5 text-xs">
                <div className="mb-2 text-[10px] uppercase tracking-wider text-[#6E8673]">
                  ARCHITECTURE
                </div>
                <div className="space-y-2">
                  {active.layers.map((layer) => (
                    <div key={layer.name} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                      <span className="w-28 shrink-0 text-[#7EE787]">{layer.name}</span>
                      <span className="text-[#C3D8C6]">{layer.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action row */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <a
                  href={active.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded bg-[#7EE787] px-3.5 py-2 text-xs font-semibold text-[#0B0E0C] hover:bg-[#9AF0A2] transition-colors"
                >
                  open {active.repo} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyClone(active)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#2C3E30] bg-[#131915] px-3 py-2 text-xs text-[#C3D8C6] hover:border-[#F5A623]"
                >
                  {copiedId === active.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#7EE787]" />
                      copied clone cmd
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#F5A623]" />
                      git clone
                    </>
                  )}
                </button>
                {active.liveUrl && (
                  <a
                    href={active.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#2C3E30] px-3 py-2 text-xs text-[#F5A623] hover:border-[#F5A623]"
                  >
                    live <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
