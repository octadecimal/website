import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ProjectArtwork } from '../components/ProjectArtwork';
import { PINNED_PROJECTS, PROFILE, type Project } from '../data/profile';

export function WarmCraftGallery() {
  const [focused, setFocused] = useState<Project>(PINNED_PROJECTS[0]!);

  return (
    <div
      className="min-h-screen bg-[#FBF9F5] text-[#221F1B] selection:bg-[#234232]/20"
      style={{ fontFamily: 'var(--font-body-gallery)' }}
    >
      {/* Intimate top navigation */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 md:px-10">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#234232]" />
          <span
            className="text-lg font-medium tracking-tight"
            style={{ fontFamily: 'var(--font-serif-gallery)' }}
          >
            {PROFILE.name}
          </span>
        </div>

        <nav className="flex items-center gap-5 text-xs font-medium text-[#5C554B] md:text-sm">
          <a href="#gallery-projects" className="hover:text-[#234232] transition-colors">
            Projects
          </a>
          <a href="#gallery-ethos" className="hidden hover:text-[#234232] transition-colors sm:inline">
            Notes
          </a>
          <a
            href="https://github.com/octadecimal"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-[#234232] px-4 py-1.5 text-xs font-medium text-[#FBF9F5] hover:bg-[#193024] transition-colors"
          >
            @{PROFILE.handle} <ArrowUpRight className="h-3 w-3" />
          </a>
        </nav>
      </header>

      {/* Human-centered narrative hero */}
      <section className="mx-auto max-w-6xl px-5 pt-4 pb-12 md:px-10 md:pt-10 md:pb-16">
        <div className="rounded-[28px] border border-[#E6DFD3] bg-[#F4EFE6] p-6 sm:p-10 md:p-14">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-[#FBF9F5] px-3.5 py-1 text-xs font-medium text-[#8C5A3C] ring-1 ring-[#E6DFD3]">
              <Sparkles className="h-3.5 w-3.5" />
              {PROFILE.location} · {PROFILE.yearsExperience} building software
            </p>
            <h1
              className="mt-5 text-4xl leading-[1.1] font-normal tracking-[-0.02em] text-[#1D1A16] sm:text-5xl md:text-6xl"
              style={{ fontFamily: 'var(--font-serif-gallery)' }}
            >
              Thoughtful software for{' '}
              <span className="italic text-[#234232]">communities, developers,</span> and{' '}
              <span className="italic text-[#8C5A3C]">makers</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#524B42] md:text-lg">
              I’m Dylan Heyes—a software architect and hands-on engineer. I like building durable
              things end-to-end: independent community platforms, multi-agent coding workflows,
              deterministic Rust game math, and even Python-generated woodworking plans.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#gallery-projects"
                className="rounded-full bg-[#234232] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#1A3326] transition-colors"
              >
                Explore 6 Pinned Builds
              </a>
              <a
                href="https://www.linkedin.com/in/dylanheyes/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CFC5B4] bg-[#FBF9F5] px-5 py-2.5 text-sm font-medium text-[#221F1B] hover:border-[#8C5A3C]"
              >
                LinkedIn <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Spotlight strip (interactive switcher for quick preview) */}
      <section className="mx-auto max-w-6xl px-5 pb-12 md:px-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-[#8C5A3C]">
            In the Workshop
          </h2>
          <span className="text-xs text-[#6B6358]">Tap a project to spotlight</span>
        </div>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {PINNED_PROJECTS.map((p) => {
            const active = focused.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setFocused(p)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#234232] text-[#FBF9F5] shadow-xs'
                    : 'bg-[#F4EFE6] text-[#524B42] ring-1 ring-[#E6DFD3] hover:ring-[#8C5A3C]'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#E6DFD3] bg-white p-5 shadow-[0_8px_30px_rgba(34,31,27,0.04)] md:grid-cols-12 md:p-8">
          <div className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-[#F4EFE6] md:col-span-6">
            <ProjectArtwork projectId={focused.id} tone="warm" />
          </div>
          <div className="flex flex-col justify-between md:col-span-6">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#8C5A3C]">
                <span>{focused.category}</span>
                <span>·</span>
                <span>{focused.status}</span>
              </div>
              <h3
                className="mt-2 text-3xl font-normal text-[#1D1A16]"
                style={{ fontFamily: 'var(--font-serif-gallery)' }}
              >
                {focused.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#524B42] md:text-base">
                {focused.summary}
              </p>

              <div className="mt-5 space-y-2">
                {focused.highlights.map((h) => (
                  <div key={h} className="flex items-start gap-2 text-xs text-[#3F3A33] md:text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#234232]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE9DE] pt-4">
              <div className="flex flex-wrap gap-1.5">
                {focused.stack.slice(0, 3).map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-[#F4EFE6] px-2.5 py-1 font-mono text-[10px] text-[#5C554B]"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <a
                href={focused.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#234232] hover:underline"
              >
                Read on GitHub <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Staggered 2-column gallery of all 6 pinned projects */}
      <section id="gallery-projects" className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#8C5A3C]">
              Complete Collection
            </p>
            <h2
              className="mt-1 text-3xl font-normal text-[#1D1A16] md:text-4xl"
              style={{ fontFamily: 'var(--font-serif-gallery)' }}
            >
              Pinned GitHub Projects
            </h2>
          </div>
          <p className="text-sm text-[#6B6358]">All open & public at github.com/octadecimal</p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {PINNED_PROJECTS.map((project, idx) => (
            <article
              key={project.id}
              className={`group flex flex-col justify-between rounded-3xl border border-[#E6DFD3] bg-white p-5 transition-all hover:border-[#C5B8A3] hover:shadow-[0_12px_34px_rgba(34,31,27,0.06)] md:p-6 ${
                idx % 2 === 1 ? 'md:translate-y-6' : ''
              }`}
            >
              <div>
                <div className="overflow-hidden rounded-2xl border border-[#EAE3D6] bg-[#F4EFE6]">
                  <ProjectArtwork projectId={project.id} tone="warm" />
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-[#8C5A3C]">
                  <span className="font-medium">{project.category}</span>
                  <span className="font-mono text-[11px] text-[#7D7468]">{project.repo}</span>
                </div>
                <h3
                  className="mt-1.5 text-2xl font-normal text-[#1D1A16]"
                  style={{ fontFamily: 'var(--font-serif-gallery)' }}
                >
                  {project.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524B42]">{project.tagline}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#F0EAE0] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-[#F7F3EC] px-2 py-0.5 font-mono text-[10px] text-[#5C554B]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#234232] group-hover:underline"
                >
                  Source <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Craft ethos card */}
      <section id="gallery-ethos" className="mx-auto max-w-6xl px-5 pt-10 pb-14 md:px-10 md:pt-16">
        <div className="grid grid-cols-1 gap-6 rounded-3xl bg-[#234232] p-7 text-[#FBF9F5] md:grid-cols-12 md:p-10">
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A8C9B5]">
              <Layers className="h-3.5 w-3.5" />
              How I Build
            </div>
            <h2
              className="mt-3 text-2xl leading-snug font-normal md:text-3xl"
              style={{ fontFamily: 'var(--font-serif-gallery)' }}
            >
              Whether it’s a Rust slot-math runtime or a 2×4 bay-window daybed, clear boundaries and
              reproducible specs make the craft last.
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-2.5 md:col-span-5 md:items-end">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#FBF9F5]/20 px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-[#FBF9F5]/10 transition-colors"
              >
                <span>{link.label}</span>
                <span className="font-mono text-[#A8C9B5]">{link.handle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
