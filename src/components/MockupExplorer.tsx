import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  ExternalLink,
  Info,
  LayoutGrid,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getMockupById, MOCKUPS, type MockupId } from '../mockups/registry';
import { DeviceFrame } from './DeviceFrame';

type ViewMode = 'split' | 'desktop' | 'phone' | 'compare';

function getInitialMockup(): MockupId {
  const params = new URLSearchParams(window.location.search);
  return getMockupById(params.get('mockup')).id;
}

function getInitialView(): ViewMode {
  const params = new URLSearchParams(window.location.search);
  const v = params.get('view');
  if (v === 'desktop' || v === 'phone' || v === 'compare' || v === 'split') {
    return v;
  }
  return 'split';
}

export function MockupExplorer() {
  const [mockupId, setMockupId] = useState<MockupId>(getInitialMockup);
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialView);
  const [showNotes, setShowNotes] = useState<boolean>(true);

  const current = getMockupById(mockupId);
  const currentIndex = MOCKUPS.findIndex((m) => m.id === mockupId);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('mockup', mockupId);
    params.set('view', viewMode);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [mockupId, viewMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        const next = MOCKUPS[(currentIndex + 1) % MOCKUPS.length];
        if (next) setMockupId(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev = MOCKUPS[(currentIndex - 1 + MOCKUPS.length) % MOCKUPS.length];
        if (prev) setMockupId(prev.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex]);

  function step(delta: number) {
    const next = MOCKUPS[(currentIndex + delta + MOCKUPS.length) % MOCKUPS.length];
    if (next) setMockupId(next.id);
  }

  return (
    <div className="min-h-screen bg-[#090B10] text-slate-100">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#090B10]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-sky-500 font-mono text-xs font-bold text-slate-950">
              8x
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-white">octadecimal/website</h1>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  7 Mockups
                </span>
              </div>
              <p className="font-mono text-[10px] text-slate-400">
                Desktop + Phone Design Exploration · ← / → to browse
              </p>
            </div>
          </div>

          {/* Viewport controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
              {(
                [
                  { id: 'split', label: 'Split', icon: Columns2 },
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                  { id: 'phone', label: 'Phone', icon: Smartphone },
                  { id: 'compare', label: 'Compare All', icon: LayoutGrid },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-slate-800 text-white shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            {viewMode !== 'compare' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowNotes((v) => !v)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    showNotes
                      ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Info className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Notes</span>
                </button>
                <a
                  href={`?standalone=1&mockup=${mockupId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Open Live</span>
                </a>
              </>
            )}
          </div>
        </div>

        {/* Mockup switcher rail */}
        {viewMode !== 'compare' && (
          <div className="border-t border-slate-800/80 bg-[#0C0F16]">
            <div className="mx-auto flex max-w-[1600px] items-center gap-2 overflow-x-auto px-4 py-2 md:px-6">
              <button
                type="button"
                onClick={() => step(-1)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                aria-label="Previous mockup"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex flex-1 items-center gap-1.5 overflow-x-auto">
                {MOCKUPS.map((m) => {
                  const active = m.id === mockupId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMockupId(m.id)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'bg-slate-900/70 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] ${
                          active ? 'text-slate-500' : 'text-slate-500'
                        }`}
                      >
                        {m.number}
                      </span>
                      <span>{m.name}</span>
                      <span
                        className="h-2 w-2 rounded-full ring-1 ring-black/20"
                        style={{ backgroundColor: m.palette[2] }}
                      />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => step(1)}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600"
                aria-label="Next mockup"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Canvas */}
      <main className="mx-auto max-w-[1600px] px-4 py-6 md:px-6">
        {viewMode === 'compare' ? (
          <div>
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
                  Contact Sheet · 7 Concepts
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-white">
                  Compare Desktop & Phone Directions Side-by-Side
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Click any card to open full interactive Desktop + Phone inspection.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {MOCKUPS.map((m) => (
                <section
                  key={m.id}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0F131C] p-4 md:p-5"
                >
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400">{m.number}</span>
                        <h3 className="text-lg font-semibold text-white">{m.name}</h3>
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          {m.mood}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{m.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMockupId(m.id);
                        setViewMode('split');
                      }}
                      className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-slate-200 transition-colors"
                    >
                      Inspect →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-start">
                    <div className="sm:col-span-9">
                      <DeviceFrame mockupId={m.id} device="desktop" compact />
                    </div>
                    <div className="sm:col-span-3">
                      <DeviceFrame mockupId={m.id} device="phone" compact />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 pt-3">
                    <span className="font-mono text-[11px] text-slate-400">{m.typography}</span>
                    <div className="flex items-center gap-1.5">
                      {m.palette.map((hex) => (
                        <span
                          key={hex}
                          className="h-4 w-4 rounded-full ring-1 ring-white/20"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Design rationale strip */}
            {showNotes && (
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-[#0F131C] p-4 md:grid-cols-12 md:p-5">
                <div className="md:col-span-5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald-400">
                      CONCEPT {current.number}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {current.mood}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-semibold text-white">
                    {current.name}{' '}
                    <span className="text-sm font-normal text-slate-400">
                      — {current.subtitle}
                    </span>
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {current.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-5">
                  <div className="rounded-xl border border-slate-800 bg-[#090B10] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                      Desktop Strategy
                    </div>
                    <p className="mt-1 text-xs leading-snug text-slate-300">
                      {current.desktopHighlight}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#090B10] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                      Phone Strategy
                    </div>
                    <p className="mt-1 text-xs leading-snug text-slate-300">
                      {current.phoneHighlight}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090B10] p-3 md:col-span-2">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Type & Palette
                    </div>
                    <p className="mt-1 font-mono text-[10px] leading-snug text-slate-300">
                      {current.typography}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {current.palette.map((hex) => (
                      <span
                        key={hex}
                        className="h-5 w-5 rounded-md ring-1 ring-white/20"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Live Responsive Device Stage */}
            {viewMode === 'split' && (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
                <div className="xl:col-span-8">
                  <DeviceFrame mockupId={mockupId} device="desktop" label="Desktop" />
                </div>
                <div className="xl:col-span-4">
                  <DeviceFrame mockupId={mockupId} device="phone" label="Phone" />
                </div>
              </div>
            )}

            {viewMode === 'desktop' && (
              <DeviceFrame mockupId={mockupId} device="desktop" label="Desktop Full Preview" />
            )}

            {viewMode === 'phone' && (
              <div className="flex justify-center py-2">
                <DeviceFrame mockupId={mockupId} device="phone" label="Phone Interactive Preview" />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
