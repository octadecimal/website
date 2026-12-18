import { ArrowUpRight, Compass, Hammer, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import { PINNED_PROJECTS, PROFILE, type Project } from '../data/profile';

export function BentoAtelier() {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <div
      className="min-h-screen bg-[#F2F3F5] text-slate-900 selection:bg-slate-900 selection:text-white"
      style={{ fontFamily: 'var(--font-display-bento)' }}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        {/* Floating pill navbar */}
        <header className="mb-6 flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)] md:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 font-mono text-xs font-bold text-white">
              DH
            </span>
            <div>
              <div className="text-sm font-bold leading-none">{PROFILE.name}</div>
              <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                @{PROFILE.handle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://www.linkedin.com/in/dylanheyes/"
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:inline-block"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/octadecimal"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        {/* Bento Mosaic Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Hero identity tile */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_2px_14px_rgba(15,23,42,0.03)] md:col-span-8 md:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                {PROFILE.role}
              </span>
              <h1 className="mt-4 text-3xl leading-[1.1] font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-[42px]">
                {PROFILE.headline}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 md:text-base">
                {PROFILE.bio}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {PROFILE.coreStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Right stacked meta tiles */}
          <div className="grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1">
            <div className="flex flex-col justify-between rounded-3xl bg-slate-950 p-5 text-white md:p-6">
              <div className="flex items-center justify-between text-slate-400">
                <Compass className="h-4 w-4 text-emerald-400" />
                <span className="font-mono text-[10px] uppercase tracking-wider">Base</span>
              </div>
              <div className="mt-6">
                <div className="text-lg font-bold md:text-xl">{PROFILE.location}</div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                  {PROFILE.coordinates}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-amber-50 p-5 md:p-6">
              <div className="flex items-center justify-between">
                <Hammer className="h-4 w-4 text-amber-700" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-amber-700/80">
                  Range
                </span>
              </div>
              <div className="mt-4">
                <div className="text-base font-bold text-amber-950 md:text-lg">
                  Rust engines to 2×4 cut lists
                </div>
                <p className="mt-1 text-xs text-amber-900/75">
                  6 pinned public builds spanning web platforms, AI agents, game math, and CAD.
                </p>
              </div>
            </div>
          </div>

          {/* 6 Pinned Project Bento Tiles with varied spans on desktop */}
          {PINNED_PROJECTS.map((project, idx) => {
            const wide = idx === 0 || idx === 1 || idx === 5;
            return (
              <article
                key={project.id}
                onClick={() => setSelected(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(project);
                  }
                }}
                className={`group flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_28px_rgba(15,23,42,0.07)] ${
                  wide ? 'md:col-span-6' : 'md:col-span-4'
                }`}
              >
                <div>
                  <div className="mb-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50">
                    <ProjectArtwork projectId={project.id} tone="light" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        backgroundColor: `${project.accentHex}16`,
                        color: project.accentHex,
                      }}
                    >
                      {project.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{project.status}</span>
                  </div>
                  <h2 className="mt-2.5 flex items-center justify-between text-xl font-bold tracking-tight text-slate-950">
                    <span>{project.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-900" />
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {project.tagline}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, wide ? 4 : 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-slate-400 group-hover:text-slate-700">
                    Inspect →
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Footer tile */}
        <footer className="mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white px-6 py-5 sm:flex-row sm:items-center">
          <div className="text-xs font-medium text-slate-500">
            © 2026 {PROFILE.name} (@{PROFILE.handle}) · Built with React, strict TypeScript & Tailwind
          </div>
          <div className="flex flex-wrap gap-4">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-xs font-semibold text-slate-700 hover:text-slate-950"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        </footer>
      </div>

      {/* Interactive quick-inspect modal */}
      {selected && (
        <div
          className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-xs sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-xs text-slate-500">{selected.repo}</div>
                <h3 className="mt-1 text-2xl font-extrabold text-slate-950">{selected.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                aria-label="Close project details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
              <ProjectArtwork projectId={selected.id} tone="light" />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">{selected.summary}</p>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {selected.layers.map((l) => (
                <div key={l.name} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/80">
                  <div className="font-mono text-[10px] font-bold uppercase text-slate-900">
                    {l.name}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">{l.detail}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={selected.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Open GitHub Repo <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {selected.liveUrl && (
                <a
                  href={selected.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
