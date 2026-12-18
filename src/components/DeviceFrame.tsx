import { useEffect, useRef, useState } from 'react';
import type { MockupId } from '../mockups/registry';

interface DeviceFrameProps {
  readonly mockupId: MockupId;
  readonly device: 'desktop' | 'phone';
  readonly label?: string;
  readonly compact?: boolean;
}

export function DeviceFrame({
  mockupId,
  device,
  label,
  compact = false,
}: DeviceFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  const logicalWidth = device === 'desktop' ? 1440 : 390;
  const logicalHeight = device === 'desktop' ? (compact ? 920 : 1020) : 844;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const availableWidth = el.clientWidth;
      if (availableWidth > 0) {
        setScale(Math.min(1, availableWidth / logicalWidth));
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [logicalWidth]);

  const iframeSrc = `${window.location.pathname}?standalone=1&mockup=${mockupId}`;
  const scaledHeight = Math.round(logicalHeight * scale);

  if (device === 'phone') {
    return (
      <div className="flex flex-col items-center">
        {label && (
          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <span>{label}</span>
            <span className="text-slate-600">390×844</span>
          </div>
        )}
        <div
          className={`w-full ${compact ? 'max-w-[180px]' : 'max-w-[390px]'} rounded-[34px] border-[6px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] ring-1 ring-slate-700/70`}
        >
          {/* Phone notch indicator */}
          <div className="mx-auto mb-1.5 h-1.5 w-16 rounded-full bg-slate-800" />
          <div
            ref={containerRef}
            className="relative w-full overflow-hidden rounded-[24px] bg-black"
            style={{ height: `${scaledHeight}px` }}
          >
            <iframe
              key={`${mockupId}-phone`}
              src={iframeSrc}
              title={`${mockupId} phone preview`}
              className="origin-top-left border-0 bg-white"
              style={{
                width: `${logicalWidth}px`,
                height: `${logicalHeight}px`,
                transform: `scale(${scale})`,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col">
      {label && (
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
          <span>{label}</span>
          <span className="text-slate-600">1440px viewport</span>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-[0_20px_50px_rgba(0,0,0,0.45)] ring-1 ring-slate-700/50">
        {/* Minimal browser chrome */}
        <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
          <div className="ml-2 flex-1 truncate rounded-md bg-slate-950/90 px-3 py-1 font-mono text-[10px] text-slate-400">
            https://octadecimal.github.io/website/?mockup={mockupId}
          </div>
        </div>
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden bg-white"
          style={{ height: `${scaledHeight}px` }}
        >
          <iframe
            key={`${mockupId}-desktop`}
            src={iframeSrc}
            title={`${mockupId} desktop preview`}
            className="origin-top-left border-0 bg-white"
            style={{
              width: `${logicalWidth}px`,
              height: `${logicalHeight}px`,
              transform: `scale(${scale})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
