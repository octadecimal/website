import { ArrowUpRight, Check, Copy, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { Project } from '../data/profile';
import type { TerminalTheme } from '../types/theme';
import { MediaViewer } from './MediaViewer';

interface ProjectDossierProps {
  readonly project: Project;
  readonly theme: TerminalTheme;
}

export function ProjectDossier({ project, theme }: ProjectDossierProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const v = theme.vars;

  function handleCopyClone() {
    const text = `git clone ${project.githubUrl}.git`;
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <article className="space-y-5">
      {/* Command header */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs"
        style={{ borderColor: v.border }}
      >
        <div className="min-w-0 truncate">
          <span style={{ color: v.accent }}>$</span>{' '}
          <span style={{ color: v.primary }}>cat ~/pinned/{project.id}/README.md</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="rounded px-2 py-0.5 text-[10px]"
            style={{
              backgroundColor: v.surfaceAlt,
              color: v.muted,
              border: `1px solid ${v.border}`,
            }}
          >
            {project.category}
          </span>
          <span
            className="rounded px-2 py-0.5 text-[10px]"
            style={{
              backgroundColor: v.accentSoft,
              color: v.accent,
              border: `1px solid ${v.accent}44`,
            }}
          >
            {project.status}
          </span>
        </div>
      </div>

      {/* Title & summary */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl" style={{ color: v.textStrong }}>
            <span style={{ color: v.dim }} className="mr-1.5 font-normal">
              #
            </span>
            {project.name}
          </h2>
          <span className="text-[11px]" style={{ color: v.dim }}>
            {project.repo} · {project.defaultBranch}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed sm:text-sm" style={{ color: v.accent }}>
          {project.tagline}
        </p>
        <p
          className="mt-2.5 font-sans text-sm leading-relaxed"
          style={{ color: v.text }}
        >
          {project.summary}
        </p>
      </div>

      {/* Real repo screenshot / schematic viewer */}
      <MediaViewer project={project} theme={theme} />

      {/* Action buttons right below visual for quick access on mobile & desktop */}
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
          style={{ backgroundColor: v.primary, color: v.primaryFg }}
        >
          open {project.repo}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>

        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors"
            style={{
              borderColor: v.accent,
              backgroundColor: v.accentSoft,
              color: v.accent,
            }}
          >
            live site
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        <button
          type="button"
          onClick={handleCopyClone}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs transition-colors"
          style={{
            borderColor: v.borderStrong,
            backgroundColor: v.surfaceAlt,
            color: v.text,
          }}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" style={{ color: v.primary }} />
              copied git clone
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" style={{ color: v.accent }} />
              git clone
            </>
          )}
        </button>
      </div>

      {/* Architecture Layers */}
      <div
        className="rounded-lg border p-4"
        style={{ borderColor: v.border, backgroundColor: v.bg }}
      >
        <div
          className="mb-3 flex items-center gap-1.5 text-[10px] uppercase tracking-wider"
          style={{ color: v.dim }}
        >
          <Layers className="h-3.5 w-3.5" style={{ color: v.primary }} />
          <span>Architecture Layers</span>
        </div>
        <div className="space-y-2.5 text-xs">
          {project.layers.map((layer) => (
            <div
              key={layer.name}
              className="grid grid-cols-1 gap-0.5 sm:grid-cols-12 sm:gap-3"
            >
              <span className="font-medium sm:col-span-3" style={{ color: v.primary }}>
                {layer.name}
              </span>
              <span className="font-sans text-[13px] leading-snug sm:col-span-9" style={{ color: v.text }}>
                {layer.detail}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Highlights + Language Bar */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div
          className="rounded-lg border p-4 md:col-span-7"
          style={{ borderColor: v.border, backgroundColor: v.bg }}
        >
          <div
            className="mb-2.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider"
            style={{ color: v.dim }}
          >
            <Sparkles className="h-3.5 w-3.5" style={{ color: v.accent }} />
            <span>Highlights</span>
          </div>
          <ul className="space-y-2 font-sans text-[13px] leading-snug" style={{ color: v.text }}>
            {project.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: v.primary }} />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="flex flex-col justify-between rounded-lg border p-4 md:col-span-5"
          style={{ borderColor: v.border, backgroundColor: v.bg }}
        >
          <div>
            <div className="mb-2.5 text-[10px] uppercase tracking-wider" style={{ color: v.dim }}>
              Language Composition
            </div>
            {/* Segmented language bar */}
            <div className="flex h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: v.surfaceAlt }}>
              {project.languages.map((lang) => (
                <div
                  key={lang.name}
                  style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                  title={`${lang.name}: ${lang.percent}%`}
                />
              ))}
            </div>
            <div className="mt-3 space-y-1.5 text-[11px]">
              {project.languages.map((lang) => (
                <div key={lang.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5" style={{ color: v.text }}>
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    {lang.name}
                  </span>
                  <span style={{ color: v.muted }}>{lang.percent}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t pt-3" style={{ borderColor: v.border }}>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded px-2 py-0.5 text-[10px]"
                  style={{
                    backgroundColor: v.surfaceAlt,
                    color: v.muted,
                    border: `1px solid ${v.border}`,
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
            {project.license && (
              <div className="mt-2.5 text-[10px]" style={{ color: v.dim }}>
                license: {project.license}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
