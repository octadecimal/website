import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { ARCHIVE_PROJECTS, type ArchiveRepo } from '../data/profile';
import type { TerminalTheme } from '../types/theme';

interface ArchiveViewProps {
  readonly theme: TerminalTheme;
}

type DomainFilter = 'All' | ArchiveRepo['domain'];
const DOMAINS: readonly DomainFilter[] = ['All', 'Games', 'Frameworks', 'Libraries'];

export function ArchiveView({ theme }: ArchiveViewProps) {
  const [domain, setDomain] = useState<DomainFilter>('All');
  const v = theme.vars;

  const items =
    domain === 'All'
      ? ARCHIVE_PROJECTS
      : ARCHIVE_PROJECTS.filter((r) => r.domain === domain);

  return (
    <section className="space-y-5">
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs"
        style={{ borderColor: v.border }}
      >
        <div>
          <span style={{ color: v.accent }}>$</span>{' '}
          <span style={{ color: v.primary }}>ls -la ~/archive</span>
        </div>
        <span className="text-[11px]" style={{ color: v.dim }}>
          {items.length} public repositories
        </span>
      </div>

      <p className="font-sans text-sm leading-relaxed" style={{ color: v.muted }}>
        Earlier public game prototypes, C# libraries, and Haxe/Unity frameworks from{' '}
        <span className="font-mono" style={{ color: v.text }}>
          github.com/octadecimal
        </span>
        .
      </p>

      {/* Domain filters */}
      <div className="flex flex-wrap gap-1.5">
        {DOMAINS.map((d) => {
          const active = domain === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setDomain(d)}
              className="cursor-pointer rounded px-2.5 py-1 text-xs transition-colors"
              style={{
                backgroundColor: active ? v.primarySoft : v.surfaceAlt,
                color: active ? v.primary : v.muted,
                border: `1px solid ${active ? v.primary : v.border}`,
              }}
            >
              {d.toLowerCase()}
            </button>
          );
        })}
      </div>

      {/* Archive listing */}
      <div
        className="divide-y overflow-hidden rounded-lg border"
        style={{ borderColor: v.border, backgroundColor: v.bg }}
      >
        {items.map((repo) => (
          <a
            key={repo.name}
            href={repo.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="group block p-4 transition-colors"
            style={{ borderColor: v.border }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold group-hover:underline" style={{ color: v.primary }}>
                    {repo.name}
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px]"
                    style={{
                      backgroundColor: v.surfaceAlt,
                      color: v.accent,
                      border: `1px solid ${v.border}`,
                    }}
                  >
                    {repo.domain.toLowerCase()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: v.muted }}>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: repo.languageColor }}
                    />
                    {repo.language}
                  </span>
                </div>
                <p
                  className="mt-1.5 font-sans text-xs leading-relaxed sm:text-[13px]"
                  style={{ color: v.text }}
                >
                  {repo.description}
                </p>
              </div>
              <ArrowUpRight
                className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: v.dim }}
              />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
