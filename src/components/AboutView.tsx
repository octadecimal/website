import { ArrowUpRight, Compass, Cpu } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { TerminalTheme } from '../types/theme';

interface AboutViewProps {
  readonly theme: TerminalTheme;
}

export function AboutView({ theme }: AboutViewProps) {
  const v = theme.vars;

  return (
    <section className="space-y-6">
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs"
        style={{ borderColor: v.border }}
      >
        <div>
          <span style={{ color: v.accent }}>$</span>{' '}
          <span style={{ color: v.primary }}>man dylan-heyes</span>
        </div>
        <span className="text-[11px]" style={{ color: v.dim }}>
          OCTADECIMAL(1) · LAS VEGAS, NV
        </span>
      </div>

      {/* Synopsis */}
      <div className="space-y-3">
        <div className="text-[10px] uppercase tracking-wider" style={{ color: v.dim }}>
          NAME
        </div>
        <h2 className="text-xl font-semibold sm:text-2xl" style={{ color: v.textStrong }}>
          {PROFILE.name} —{' '}
          <span className="font-normal" style={{ color: v.accent }}>
            {PROFILE.role}
          </span>
        </h2>
        <div className="space-y-3 font-sans text-sm leading-relaxed" style={{ color: v.text }}>
          {PROFILE.extendedBio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>

      {/* Focus areas */}
      <div>
        <div
          className="mb-3 flex items-center gap-1.5 text-[10px] uppercase tracking-wider"
          style={{ color: v.dim }}
        >
          <Compass className="h-3.5 w-3.5" style={{ color: v.primary }} />
          <span>Focus Areas</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PROFILE.focusAreas.map((area) => (
            <div
              key={area.title}
              className="rounded-lg border p-3.5"
              style={{ borderColor: v.border, backgroundColor: v.bg }}
            >
              <div className="text-xs font-semibold" style={{ color: v.primary }}>
                {area.title}
              </div>
              <p className="mt-1 font-sans text-xs leading-relaxed" style={{ color: v.muted }}>
                {area.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Toolchain & Links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          className="rounded-lg border p-4"
          style={{ borderColor: v.border, backgroundColor: v.bg }}
        >
          <div
            className="mb-2.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider"
            style={{ color: v.dim }}
          >
            <Cpu className="h-3.5 w-3.5" style={{ color: v.accent }} />
            <span>Core Stack</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PROFILE.coreStack.map((tech) => (
              <span
                key={tech}
                className="rounded px-2.5 py-1 text-[11px]"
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

        <div
          className="rounded-lg border p-4"
          style={{ borderColor: v.border, backgroundColor: v.bg }}
        >
          <div className="mb-2.5 text-[10px] uppercase tracking-wider" style={{ color: v.dim }}>
            Elsewhere
          </div>
          <div className="space-y-2 text-xs">
            {PROFILE.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded px-2 py-1.5 transition-colors hover:underline"
                style={{ backgroundColor: v.surfaceAlt, color: v.primary }}
              >
                <span>{link.label}</span>
                <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: v.muted }}>
                  {link.handle}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
