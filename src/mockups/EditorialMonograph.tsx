import { ArrowUpRight, MapPin } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import {
  PINNED_PROJECTS,
  PROFILE,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from '../data/profile';

export function EditorialMonograph() {
  const [category, setCategory] = useState<'All' | ProjectCategory>('All');
  const [expandedId, setExpandedId] = useState<string>('folkstead');

  const projects =
    category === 'All'
      ? PINNED_PROJECTS
      : PINNED_PROJECTS.filter((p) => p.category === category);

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#171614] paper-grain selection:bg-[#C84B2F]/20">
      {/* Top editorial masthead */}
      <header className="sticky top-0 z-20 border-b border-[#171614]/15 bg-[#F6F3EC]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 md:px-10">
          <div className="flex items-baseline gap-3">
            <span
              className="text-lg font-semibold tracking-tight md:text-xl"
              style={{ fontFamily: 'var(--font-serif-editorial)' }}
            >
              {PROFILE.name}
            </span>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-[#171614]/55 sm:inline">
              / {PROFILE.handle}
            </span>
          </div>
          <nav className="flex items-center gap-4 text-xs font-medium md:gap-7 md:text-sm">
            <a href="#works" className="hover:text-[#C84B2F] transition-colors">
              Works
            </a>
            <a href="#practice" className="hidden hover:text-[#C84B2F] transition-colors sm:inline">
              Practice
            </a>
            <a
              href="https://github.com/octadecimal"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[#171614]/25 px-3 py-1 font-mono text-[11px] uppercase tracking-wider hover:border-[#C84B2F] hover:text-[#C84B2F] transition-colors"
            >
              GitHub
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </nav>
        </div>
      </header>

      {/* Hero spread */}
      <section className="mx-auto max-w-6xl border-b border-[#171614]/15 px-5 py-10 md:px-10 md:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C84B2F]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C84B2F]" />
              Monograph No. 01 · Selected Works
            </p>
            <h1
              className="text-4xl leading-[1.06] font-medium tracking-[-0.025em] text-[#171614] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: 'var(--font-serif-editorial)' }}
            >
              Software architecture, <em className="italic font-normal text-[#C84B2F]">developer tools</em>, and physical craft.
            </h1>
          </div>

          <div className="space-y-4 border-t border-[#171614]/15 pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
            <p className="text-sm leading-relaxed text-[#171614]/80 md:text-[15px]">
              {PROFILE.bio}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-wider text-[#171614]/60">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#C84B2F]" />
                {PROFILE.location}
              </span>
              <span>{PROFILE.yearsExperience} shipping systems</span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter bar + Main editorial layout */}
      <section id="works" className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">
        <div className="mb-8 flex flex-col gap-4 border-b border-[#171614]/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#171614]/60">
            Pinned Archive ({projects.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[#171614] text-[#F6F3EC]'
                      : 'border border-[#171614]/20 text-[#171614]/75 hover:border-[#171614]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Desktop sticky index rail */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 space-y-6">
              <div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#171614]/50">
                  Index
                </p>
                <ol className="space-y-2.5 border-l border-[#171614]/15 pl-4">
                  {projects.map((p) => (
                    <li key={p.id}>
                      <a
                        href={`#editorial-${p.id}`}
                        className="group flex items-baseline justify-between gap-2 text-sm text-[#171614]/70 hover:text-[#C84B2F] transition-colors"
                      >
                        <span className="truncate font-medium group-hover:translate-x-0.5 transition-transform">
                          {p.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#171614]/40">{p.index}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-[#171614]/15 bg-[#EFECE3] p-4">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#171614]/55">
                  Core Instruments
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PROFILE.coreStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#171614]/15 bg-[#F6F3EC] px-2 py-0.5 font-mono text-[11px] text-[#171614]/80"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Numbered editorial spreads */}
          <div className="space-y-10 lg:col-span-9">
            {projects.map((project) => {
              const isOpen = expandedId === project.id;
              return (
                <article
                  key={project.id}
                  id={`editorial-${project.id}`}
                  className="group border-b border-[#171614]/15 pb-10 last:border-b-0"
                >
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <div className="overflow-hidden rounded-xl border border-[#171614]/15 bg-[#EFECE3] shadow-[0_6px_24px_rgba(23,22,20,0.05)]">
                        <ProjectArtwork projectId={project.id} tone="warm" />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[#171614]/55">
                        <span>FIG. {project.index}</span>
                        <span>{project.repo}</span>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between md:col-span-7">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                          <span className="text-[#C84B2F]">{project.index}</span>
                          <span className="text-[#171614]/35">/</span>
                          <span className="text-[#171614]/65">{project.category}</span>
                          <span className="ml-auto rounded-full bg-[#171614]/8 px-2.5 py-0.5 text-[10px] text-[#171614]/75">
                            {project.status}
                          </span>
                        </div>

                        <h2
                          className="text-2xl font-medium tracking-tight text-[#171614] md:text-3xl"
                          style={{ fontFamily: 'var(--font-serif-editorial)' }}
                        >
                          {project.name}
                        </h2>
                        <p className="mt-2 text-sm font-medium text-[#171614]/85 md:text-base">
                          {project.tagline}
                        </p>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#171614]/70">
                          {project.summary}
                        </p>
                      </div>

                      <div className="mt-5 space-y-4">
                        <div className="flex flex-wrap gap-1.5">
                          {project.stack.map((item) => (
                            <span
                              key={item}
                              className="rounded-md border border-[#171614]/15 bg-[#FBF9F4] px-2.5 py-1 font-mono text-[11px] text-[#171614]/75"
                            >
                              {item}
                            </span>
                          ))}
                        </div>

                        {isOpen && (
                          <div className="grid grid-cols-1 gap-2 rounded-lg border border-[#171614]/12 bg-[#EFECE3]/80 p-3.5 sm:grid-cols-3">
                            {project.layers.map((layer) => (
                              <div key={layer.name}>
                                <p className="font-mono text-[10px] uppercase tracking-wider text-[#C84B2F]">
                                  {layer.name}
                                </p>
                                <p className="mt-0.5 text-xs leading-snug text-[#171614]/75">
                                  {layer.detail}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 pt-1">
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#171614] underline decoration-[#C84B2F] decoration-2 underline-offset-4 hover:text-[#C84B2F]"
                          >
                            Source Repository
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-xs text-[#C84B2F] hover:underline"
                            >
                              Live Site
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? '' : project.id)}
                            className="ml-auto cursor-pointer font-mono text-[11px] uppercase tracking-wider text-[#171614]/60 hover:text-[#171614]"
                          >
                            {isOpen ? 'Hide notes −' : 'Architecture +'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Practice footer */}
      <footer id="practice" className="border-t border-[#171614]/15 bg-[#EFECE3]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-12 md:grid-cols-12 md:px-10">
          <div className="md:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C84B2F]">
              Colophon
            </p>
            <p
              className="mt-3 text-2xl leading-snug text-[#171614]"
              style={{ fontFamily: 'var(--font-serif-editorial)' }}
            >
              Interested in resilient platforms, agent tooling, or deterministic game systems? Let’s talk.
            </p>
          </div>
          <div className="flex flex-col justify-end gap-2 md:col-span-5 md:items-end">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs text-[#171614]/80 hover:text-[#C84B2F]"
              >
                <span className="text-[#171614]/45">{link.label}</span>
                <span>{link.handle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
