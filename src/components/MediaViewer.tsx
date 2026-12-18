import { Maximize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Project } from '../data/profile';
import type { TerminalTheme } from '../types/theme';
import { ProjectArtwork } from './ProjectArtwork';

interface MediaViewerProps {
  readonly project: Project;
  readonly theme: TerminalTheme;
}

export function MediaViewer({ project, theme }: MediaViewerProps) {
  const hasRealMedia = project.media.length > 0;
  const [activeIndex, setActiveIndex] = useState<number>(hasRealMedia ? 0 : -1);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [loadedUrls, setLoadedUrls] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  useEffect(() => {
    setActiveIndex(project.media.length > 0 ? 0 : -1);
    setLightboxOpen(false);
  }, [project.id, project.media.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const activeMedia = activeIndex >= 0 ? project.media[activeIndex] : undefined;
  const imageBroken = activeMedia ? Boolean(failedUrls[activeMedia.url]) : false;
  const showImage = Boolean(activeMedia && !imageBroken);

  const v = theme.vars;

  return (
    <div
      className="overflow-hidden rounded-lg border"
      style={{ borderColor: v.border, backgroundColor: v.bg }}
    >
      {/* Media tabs bar */}
      <div
        className="flex items-center justify-between gap-2 border-b px-3 py-2 text-[11px]"
        style={{ borderColor: v.border, backgroundColor: v.surfaceAlt }}
      >
        <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
          {project.media.map((item, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="shrink-0 cursor-pointer rounded px-2 py-0.5 text-[11px] transition-colors"
                style={{
                  backgroundColor: isSelected ? v.primarySoft : 'transparent',
                  color: isSelected ? v.primary : v.muted,
                  border: `1px solid ${isSelected ? v.primary : 'transparent'}`,
                }}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveIndex(-1)}
            className="shrink-0 cursor-pointer rounded px-2 py-0.5 text-[11px] transition-colors"
            style={{
              backgroundColor: activeIndex === -1 ? v.accentSoft : 'transparent',
              color: activeIndex === -1 ? v.accent : v.muted,
              border: `1px solid ${activeIndex === -1 ? v.accent : 'transparent'}`,
            }}
          >
            schematic.svg
          </button>
        </div>

        {showImage && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[10px] transition-opacity hover:opacity-100"
            style={{ color: v.muted }}
            aria-label="Zoom screenshot"
          >
            <Maximize2 className="h-3 w-3" />
            <span className="hidden sm:inline">zoom</span>
          </button>
        )}
      </div>

      {/* Visual Stage */}
      <div className="relative">
        {showImage && activeMedia ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="group relative block aspect-[16/9] max-h-[340px] w-full cursor-zoom-in overflow-hidden text-left"
            style={{ backgroundColor: v.surfaceAlt }}
          >
            {!loadedUrls[activeMedia.url] && (
              <div className="absolute inset-0">
                <ProjectArtwork projectId={project.id} tone={theme.artworkTone} />
              </div>
            )}
            <img
              src={activeMedia.url}
              alt={`${project.name} — ${activeMedia.caption}`}
              onLoad={() =>
                setLoadedUrls((prev) => ({ ...prev, [activeMedia.url]: true }))
              }
              onError={() =>
                setFailedUrls((prev) => ({ ...prev, [activeMedia.url]: true }))
              }
              className={`relative h-full w-full object-cover object-top transition-all duration-300 group-hover:scale-[1.01] ${
                loadedUrls[activeMedia.url] ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </button>
        ) : (
          <div className="aspect-[16/9] max-h-[320px] w-full">
            <ProjectArtwork projectId={project.id} tone={theme.artworkTone} />
          </div>
        )}
      </div>

      {/* Caption footer */}
      <div
        className="flex items-center justify-between gap-2 border-t px-3 py-2 text-[11px]"
        style={{ borderColor: v.border, color: v.muted, backgroundColor: v.surface }}
      >
        <span className="truncate">
          {showImage && activeMedia
            ? activeMedia.caption
            : `Architecture schematic · ${project.layers.map((l) => l.name).join(' → ')}`}
        </span>
        <span className="shrink-0 text-[10px]" style={{ color: v.dim }}>
          {showImage ? 'repo asset' : 'vector'}
        </span>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && activeMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[92vh] max-w-5xl overflow-hidden rounded-xl border"
            style={{ borderColor: v.borderStrong, backgroundColor: v.surface }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-2.5 text-xs"
              style={{ borderColor: v.border, backgroundColor: v.surfaceAlt }}
            >
              <span style={{ color: v.primary }}>
                {project.repo} / {activeMedia.label}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="cursor-pointer rounded p-1"
                style={{ color: v.muted }}
                aria-label="Close lightbox"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={activeMedia.url}
              alt={activeMedia.caption}
              className="max-h-[78vh] w-full object-contain bg-black/40"
            />
            <div
              className="border-t px-4 py-2.5 text-xs"
              style={{ borderColor: v.border, color: v.muted }}
            >
              {activeMedia.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
