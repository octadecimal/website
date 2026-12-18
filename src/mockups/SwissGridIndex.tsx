import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import {
  PINNED_PROJECTS,
  PROFILE,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from '../data/profile';

export function SwissGridIndex() {
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [activeId, setActiveId] = useState<string>('folkstead');

  const projects =
    category === 'All'
      ? PINNED_PROJECTS
      : PINNED_PROJECTS.filter((p) => p.category === category);

  const featured = projects.find((p) => p.id === activeId) ?? projects[0] ?? PINNED_PROJECTS[0]!;

  return (
    <div className="min-h-screen bg-white text-[#111111] selection:bg-[#FF4D00] selection:text-white">
      {/* Stark Swiss header */}
      <header className="border-b-2 border-[#111111]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center px-4 py-4 md:grid-cols-12 md:px-8">
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] md:col-span-4">
            OCTADECIMAL / 2026
          </div>
          <div className="hidden font-mono text-xs uppercase tracking-wider text-neutral-500 md:col-span-5 md:block">
            {PROFILE.role}
          </div>
          <div className="flex justify-end gap-4 font-mono text-xs uppercase md:col-span-3">
            <a
              href="https://github.com/octadecimal"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold hover:text-[#FF4D00]"
            >
              GH <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://www.linkedin.com/in/dylanheyes/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold hover:text-[#FF4D00]"
            >
              IN <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Monumental typographic hero */}
      <section className="border-b-2 border-[#111111]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-12">
          <div className="border-b border-[#111111] px-4 py-8 md:col-span-8 md:border-r md:border-b-0 md:px-8 md:py-14">
            <h1
              className="text-5xl leading-[0.94] font-bold uppercase tracking-[-0.04em] sm:text-7xl lg:text-8xl"
              style={{ fontFamily: 'var(--font-display-swiss)' }}
            >
              DYLAN
              <br />
              HEYES<span className="text-[#FF4D00]">.</span>
            </h1>
          </div>

          <div className="flex flex-col justify-between px-4 py-6 md:col-span-4 md:px-8 md:py-10">
            <p className="text-sm leading-relaxed font-medium text-neutral-800 md:text-base">
              {PROFILE.bio}
            </p>
            <div className="mt-6 grid grid-cols-2 border-t border-[#111111] pt-4 font-mono text-[11px] uppercase">
              <div>
                <div className="text-neutral-400">Location</div>
                <div className="mt-0.5 font-semibold">{PROFILE.location}</div>
              </div>
              <div>
                <div className="text-neutral-400">Pinned</div>
                <div className="mt-0.5 font-semibold text-[#FF4D00]">06 Projects</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category rule strip */}
      <div className="border-b border-[#111111] bg-neutral-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex flex-wrap gap-1.5">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[#FF4D00] text-white'
                      : 'border border-[#111111]/25 bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-500">
            Grid Index · A—Z
          </span>
        </div>
      </div>

      {/* Main Swiss plate + strict table directory */}
      <section className="mx-auto max-w-7xl">
        {/* Featured visual plate on desktop */}
        <div className="hidden border-b-2 border-[#111111] md:grid md:grid-cols-12">
          <div className="border-r border-[#111111] p-8 md:col-span-6">
            <div className="mb-3 flex items-center justify-between font-mono text-xs uppercase">
              <span className="font-semibold text-[#FF4D00]">PLATE {featured.index}</span>
              <span className="text-neutral-500">{featured.repo}</span>
            </div>
            <div className="border border-[#111111] bg-neutral-100">
              <ProjectArtwork projectId={featured.id} tone="light" />
            </div>
          </div>
          <div className="flex flex-col justify-between p-8 md:col-span-6">
            <div>
              <div className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                {featured.category} · {featured.status}
              </div>
              <h2
                className="mt-2 text-4xl font-bold uppercase tracking-tight"
                style={{ fontFamily: 'var(--font-display-swiss)' }}
              >
                {featured.name}
              </h2>
              <p className="mt-3 text-base font-medium leading-relaxed text-neutral-700">
                {featured.summary}
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#111111]/20 pt-4">
                {featured.layers.map((layer) => (
                  <div key={layer.name}>
                    <div className="font-mono text-[10px] font-bold uppercase text-[#FF4D00]">
                      {layer.name}
                    </div>
                    <div className="mt-1 text-xs leading-snug text-neutral-600">{layer.detail}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <a
                href={featured.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#FF4D00] transition-colors"
              >
                Open Repository <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              {featured.liveUrl && (
                <a
                  href={featured.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 border border-[#111111] px-4 py-2.5 font-mono text-xs font-semibold uppercase hover:bg-neutral-100"
                >
                  Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Strict tabular project directory (responsive on both phone and desktop) */}
        <div className="divide-y divide-[#111111]">
          {projects.map((project) => {
            const active = featured.id === project.id;
            return (
              <div
                key={project.id}
                onClick={() => setActiveId(project.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(project.id);
                  }
                }}
                className={`cursor-pointer transition-colors ${
                  active ? 'bg-[#FFF7F2]' : 'bg-white hover:bg-neutral-50'
                }`}
              >
                <div className="grid grid-cols-12 items-center gap-2 px-4 py-4 md:px-8 md:py-5">
                  <div className="col-span-2 font-mono text-xs font-bold md:col-span-1">
                    <span className={active ? 'text-[#FF4D00]' : 'text-neutral-400'}>
                      {project.index}
                    </span>
                  </div>
                  <div className="col-span-7 md:col-span-3">
                    <h3
                      className="text-lg font-bold uppercase tracking-tight md:text-xl"
                      style={{ fontFamily: 'var(--font-display-swiss)' }}
                    >
                      {project.name}
                    </h3>
                    <div className="font-mono text-[10px] uppercase text-neutral-500 md:hidden">
                      {project.category} · {project.primaryLanguage}
                    </div>
                  </div>
                  <div className="hidden text-sm text-neutral-700 md:col-span-5 md:block">
                    {project.tagline}
                  </div>
                  <div className="hidden font-mono text-xs uppercase text-neutral-500 md:col-span-2 md:block">
                    {project.primaryLanguage}
                  </div>
                  <div className="col-span-3 flex justify-end md:col-span-1">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
                      aria-label={`Open ${project.name} on GitHub`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>

                {/* Mobile expandable plate */}
                {active && (
                  <div className="border-t border-[#111111]/20 px-4 pt-3 pb-5 md:hidden">
                    <div className="mb-3 border border-[#111111]">
                      <ProjectArtwork projectId={project.id} tone="light" />
                    </div>
                    <p className="text-sm font-medium text-neutral-800">{project.tagline}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                      {project.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="border border-[#111111]/30 bg-white px-2 py-0.5 font-mono text-[10px] uppercase"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer block */}
      <footer className="border-t-2 border-[#111111] bg-[#111111] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 md:grid-cols-12 md:px-8">
          <div className="md:col-span-6">
            <div
              className="text-2xl font-bold uppercase tracking-tight"
              style={{ fontFamily: 'var(--font-display-swiss)' }}
            >
              {PROFILE.name} — @{PROFILE.handle}
            </div>
            <p className="mt-2 font-mono text-xs text-neutral-400">
              {PROFILE.focusAreas.join(' · ')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 md:col-span-6 md:justify-end">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="border border-white/25 px-3.5 py-2 font-mono text-xs uppercase hover:border-[#FF4D00] hover:bg-[#FF4D00] transition-colors"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
