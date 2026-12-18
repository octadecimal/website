import { ArrowUpRight, Compass, Ruler } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import { PINNED_PROJECTS, PROFILE, PROJECT_CATEGORIES, type ProjectCategory } from '../data/profile';

export function TechnicalBlueprint() {
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');

  const projects =
    category === 'All'
      ? PINNED_PROJECTS
      : PINNED_PROJECTS.filter((p) => p.category === category);

  return (
    <div className="min-h-screen bg-[#0A192F] text-[#E6F1FF] blueprint-grid selection:bg-[#F59E0B]/30">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
        {/* Outer drafting border frame */}
        <div className="border border-sky-300/35 bg-[#0A192F]/85 shadow-[0_0_60px_rgba(2,12,27,0.7)]">
          {/* Top engineering title strip */}
          <header className="grid grid-cols-1 border-b border-sky-300/35 md:grid-cols-12">
            <div className="flex items-center justify-between border-b border-sky-300/35 px-4 py-3 md:col-span-7 md:border-r md:border-b-0 md:px-6">
              <div className="flex items-center gap-2.5 font-mono text-xs tracking-wider">
                <Ruler className="h-4 w-4 text-amber-400" />
                <span className="font-semibold text-white">DWG NO. OCT-2026-PORTFOLIO</span>
              </div>
              <span className="font-mono text-[10px] text-sky-300/70">REV 04</span>
            </div>
            <div className="grid grid-cols-3 divide-x divide-sky-300/35 font-mono text-[10px] md:col-span-5">
              <div className="px-3 py-2.5">
                <div className="text-sky-300/60">AUTHOR</div>
                <div className="mt-0.5 text-white">D. HEYES</div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-sky-300/60">SCALE</div>
                <div className="mt-0.5 text-amber-400">1 : 1</div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-sky-300/60">ORIGIN</div>
                <div className="mt-0.5 text-white">LAS VEGAS</div>
              </div>
            </div>
          </header>

          {/* Blueprint hero elevation */}
          <section className="relative border-b border-sky-300/35 px-4 py-8 md:px-8 md:py-12">
            {/* Corner drafting crosshairs */}
            <span className="pointer-events-none absolute top-2 left-2 font-mono text-[10px] text-sky-300/40">
              + A1
            </span>
            <span className="pointer-events-none absolute top-2 right-2 font-mono text-[10px] text-sky-300/40">
              A2 +
            </span>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="mb-3 inline-flex items-center gap-2 border border-amber-400/45 bg-amber-400/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
                  <Compass className="h-3.5 w-3.5" />
                  SYSTEM SPECIFICATION · @{PROFILE.handle}
                </div>
                <h1
                  className="text-3xl leading-[1.08] font-bold tracking-tight text-white sm:text-5xl"
                  style={{ fontFamily: 'var(--font-display-swiss)' }}
                >
                  {PROFILE.name}
                  <span className="block text-xl font-medium text-sky-300/80 sm:text-2xl mt-2">
                    {PROFILE.role}
                  </span>
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sky-100/80 md:text-base">
                  {PROFILE.bio}
                </p>
              </div>

              {/* Dimension box / legend */}
              <div className="border border-sky-300/35 bg-[#081529]/90 p-4 font-mono text-xs lg:col-span-4">
                <div className="border-b border-sky-300/25 pb-2 text-[10px] uppercase tracking-[0.2em] text-amber-400">
                  GENERAL NOTES
                </div>
                <dl className="mt-3 space-y-2.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-sky-300/60">EXPERIENCE</dt>
                    <dd className="text-white">{PROFILE.yearsExperience}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-sky-300/60">COORDS</dt>
                    <dd className="text-white">{PROFILE.coordinates}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-sky-300/60">DISCIPLINES</dt>
                    <dd className="text-right text-sky-200">Platforms, Agents, Math, CAD</dd>
                  </div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-sky-300/25 pt-3">
                  {PROFILE.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 border border-sky-300/35 px-2.5 py-1 text-[10px] uppercase text-sky-100 hover:border-amber-400 hover:text-amber-300 transition-colors"
                    >
                      {l.label} <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/35 bg-[#081529]/75 px-4 py-3 md:px-8">
            <span className="font-mono text-[11px] uppercase tracking-wider text-sky-300/75">
              SHEET INDEX // PINNED ASSEMBLIES ({projects.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PROJECT_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                        : 'border-sky-300/25 text-sky-200/75 hover:border-sky-300/60'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schematic Project Plates Grid */}
          <div className="grid grid-cols-1 divide-y divide-sky-300/30 lg:grid-cols-2 lg:divide-y-0">
            {projects.map((project, idx) => (
              <article
                key={project.id}
                className={`flex flex-col justify-between p-5 md:p-7 ${
                  idx % 2 === 0 ? 'lg:border-r lg:border-sky-300/30' : ''
                } ${idx < projects.length - 2 ? 'lg:border-b lg:border-sky-300/30' : ''}`}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-amber-400">DETAIL A-{project.index}</span>
                    <span className="border border-sky-300/30 px-2 py-0.5 text-[10px] text-sky-200">
                      {project.category.toUpperCase()}
                    </span>
                  </div>

                  {/* Schematic frame */}
                  <div className="relative border border-sky-300/35 bg-[#081529] p-2">
                    <ProjectArtwork projectId={project.id} tone="blueprint" />
                    <div className="mt-1.5 flex items-center justify-between border-t border-sky-300/20 pt-1.5 font-mono text-[10px] text-sky-300/70">
                      <span>{project.repo}</span>
                      <span>LANG: {project.primaryLanguage.toUpperCase()}</span>
                    </div>
                  </div>

                  <h2
                    className="mt-4 text-xl font-bold tracking-tight text-white md:text-2xl"
                    style={{ fontFamily: 'var(--font-display-swiss)' }}
                  >
                    {project.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-sky-100/80">
                    {project.summary}
                  </p>

                  {/* Bill of Materials / Layers table */}
                  <div className="mt-4 border border-sky-300/25 bg-[#081529]/80">
                    <div className="border-b border-sky-300/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-400">
                      SUBSYSTEM SPEC
                    </div>
                    <div className="divide-y divide-sky-300/15">
                      {project.layers.map((layer) => (
                        <div
                          key={layer.name}
                          className="grid grid-cols-12 gap-2 px-3 py-2 font-mono text-[11px]"
                        >
                          <span className="col-span-4 text-sky-300">{layer.name}</span>
                          <span className="col-span-8 text-sky-100/80">{layer.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-sky-300/30 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="border border-sky-300/25 px-2 py-0.5 font-mono text-[10px] text-sky-200/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-400 hover:text-amber-300"
                  >
                    INSPECT REPO <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Drawing Title Block Footer */}
          <footer className="grid grid-cols-1 border-t border-sky-300/35 bg-[#081529] font-mono text-[11px] md:grid-cols-12">
            <div className="border-b border-sky-300/35 px-4 py-3 text-sky-300/75 md:col-span-8 md:border-r md:border-b-0 md:px-6">
              UNLESS OTHERWISE SPECIFIED: ALL SYSTEMS BUILT IN STRICT TYPESCRIPT, RUST, C#, OR PYTHON.
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-amber-300 md:col-span-4 md:px-6">
              <span>SHEET 1 OF 1</span>
              <span>© 2026 OCTADECIMAL</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
