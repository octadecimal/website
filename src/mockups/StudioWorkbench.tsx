import { ArrowUpRight, Cpu, FolderGit2, Layers, Terminal } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import {
  PINNED_PROJECTS,
  PROFILE,
  PROJECT_CATEGORIES,
  type Project,
  type ProjectCategory,
} from '../data/profile';

export function StudioWorkbench() {
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [selectedId, setSelectedId] = useState<string>('folkstead');

  const filtered =
    category === 'All'
      ? PINNED_PROJECTS
      : PINNED_PROJECTS.filter((p) => p.category === category);

  const activeProject: Project =
    filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? PINNED_PROJECTS[0]!;

  return (
    <div className="min-h-screen bg-[#0B0D11] text-slate-100 selection:bg-emerald-400/25">
      {/* Command bar header */}
      <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-[#0B0D11]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-400/10 font-mono text-xs font-semibold text-emerald-300">
              0x
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  {PROFILE.name}
                </span>
                <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
                  @{PROFILE.handle}
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-400">
                {PROFILE.location} · {PROFILE.yearsExperience}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              6 PINNED REPOS LIVE
            </span>
            <a
              href="https://github.com/octadecimal"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-emerald-400/60 hover:text-white transition-colors"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 md:px-8 md:py-10">
        {/* Telemetry hero strip */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-[#10131A] p-5 md:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] text-sky-400">
                <Terminal className="h-3.5 w-3.5" />
                <span>PRINCIPAL ARCHITECT // HANDS-ON SYSTEMS BUILDER</span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
                {PROFILE.headline}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 md:text-base">
                {PROFILE.bio}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-xl border border-slate-800 bg-[#0B0D11] p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Pinned
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold text-white">06</div>
                <div className="mt-0.5 text-[11px] text-emerald-400">Public projects</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0B0D11] p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Primary Stack
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-white">TS · Rust</div>
                <div className="mt-0.5 text-[11px] text-sky-400">C# · Python · Unity</div>
              </div>
            </div>
          </div>
        </section>

        {/* Filter toolbar */}
        <div className="mb-5 flex items-center justify-between gap-3 overflow-x-auto pb-1">
          <div className="flex items-center gap-1.5">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/40'
                      : 'bg-[#10131A] text-slate-400 ring-1 ring-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="hidden font-mono text-[11px] text-slate-500 md:inline">
            Select a module to inspect layers
          </span>
        </div>

        {/* Workbench split layout: project list on left, deep inspector on right (desktop) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {filtered.map((project) => {
              const selected = activeProject.id === project.id;
              return (
                <div
                  key={project.id}
                  onClick={() => setSelectedId(project.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(project.id);
                    }
                  }}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    selected
                      ? 'border-emerald-400/50 bg-[#121822] shadow-[0_0_0_1px_rgba(52,211,153,0.2)]'
                      : 'border-slate-800/90 bg-[#10131A] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-slate-500">
                          {project.index}
                        </span>
                        <h2 className="text-base font-semibold text-white">{project.name}</h2>
                        <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          {project.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-300">{project.tagline}</p>
                    </div>
                    <span
                      className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.languageColor }}
                      title={project.primaryLanguage}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-[#0B0D11] px-2 py-0.5 font-mono text-[10px] text-slate-400 ring-1 ring-slate-800"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">{project.repo}</span>
                  </div>

                  {/* Mobile inline inspector */}
                  {selected && (
                    <div className="mt-4 space-y-3 border-t border-slate-800 pt-4 lg:hidden">
                      <div className="overflow-hidden rounded-lg border border-slate-800">
                        <ProjectArtwork projectId={project.id} tone="dark" />
                      </div>
                      <p className="text-xs leading-relaxed text-slate-400">{project.summary}</p>
                      <div className="space-y-1.5">
                        {project.layers.map((layer) => (
                          <div
                            key={layer.name}
                            className="rounded-lg bg-[#0B0D11] px-3 py-2 text-xs"
                          >
                            <span className="font-mono text-emerald-300">{layer.name}: </span>
                            <span className="text-slate-300">{layer.detail}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2 font-mono text-xs font-semibold text-slate-950"
                        >
                          Open Repo <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 px-3 py-2 font-mono text-xs text-slate-200"
                          >
                            Site <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop sticky inspector pane */}
          <aside className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-20 overflow-hidden rounded-2xl border border-slate-800 bg-[#10131A]">
              <div className="flex items-center justify-between border-b border-slate-800 bg-[#0D1016] px-4 py-2.5">
                <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                  <FolderGit2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{activeProject.repo}</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  INSPECTOR
                </span>
              </div>

              <div className="p-5">
                <div className="overflow-hidden rounded-xl border border-slate-800">
                  <ProjectArtwork projectId={activeProject.id} tone="dark" />
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white">{activeProject.name}</h3>
                    <span className="font-mono text-xs text-emerald-300">
                      {activeProject.primaryLanguage}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {activeProject.summary}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    <Layers className="h-3.5 w-3.5 text-sky-400" />
                    <span>Architecture Layers</span>
                  </div>
                  <div className="space-y-2">
                    {activeProject.layers.map((layer) => (
                      <div
                        key={layer.name}
                        className="rounded-lg border border-slate-800 bg-[#0B0D11] px-3 py-2.5"
                      >
                        <div className="font-mono text-xs font-medium text-emerald-300">
                          {layer.name}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">{layer.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    <Cpu className="h-3.5 w-3.5 text-amber-400" />
                    <span>Key Highlights</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {activeProject.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex gap-2.5">
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2.5 font-mono text-xs font-semibold text-slate-950 hover:bg-emerald-300 transition-colors"
                  >
                    View on GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-xs text-slate-200 hover:border-slate-500 transition-colors"
                    >
                      Live Site
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer links */}
        <footer className="mt-12 flex flex-col justify-between gap-4 border-t border-slate-800/90 pt-6 font-mono text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>
            {PROFILE.name} · @{PROFILE.handle} · {PROFILE.coordinates}
          </span>
          <div className="flex flex-wrap gap-5">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-emerald-300 transition-colors"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}
