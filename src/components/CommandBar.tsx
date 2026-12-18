import { CornerDownLeft, X } from 'lucide-react';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { TerminalTheme } from '../types/theme';

export interface CommandEntry {
  readonly id: number;
  readonly command: string;
  readonly output: readonly string[];
  readonly kind: 'ok' | 'info' | 'err';
}

interface CommandBarProps {
  readonly theme: TerminalTheme;
  readonly inputRef: React.RefObject<HTMLInputElement | null>;
  readonly entries: readonly CommandEntry[];
  readonly onRunCommand: (raw: string) => void;
  readonly onClearEntries: () => void;
}

const SUGGESTIONS = ['help', 'ls', 'cat bloom', 'cat ww-daybed', 'archive', 'about', 'theme'] as const;

export function CommandBar({
  theme,
  inputRef,
  entries,
  onRunCommand,
  onClearEntries,
}: CommandBarProps) {
  const [value, setValue] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const v = theme.vars;

  function submit(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    historyIdxRef.current = -1;
    onRunCommand(trimmed);
    setValue('');
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submit(value);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = Math.min(history.length - 1, historyIdxRef.current + 1);
      if (nextIdx >= 0 && history[nextIdx] !== undefined) {
        historyIdxRef.current = nextIdx;
        setValue(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = historyIdxRef.current - 1;
      if (nextIdx < 0) {
        historyIdxRef.current = -1;
        setValue('');
      } else if (history[nextIdx] !== undefined) {
        historyIdxRef.current = nextIdx;
        setValue(history[nextIdx]);
      }
    } else if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  }

  return (
    <div
      className="border-t"
      style={{ borderColor: v.border, backgroundColor: v.bg }}
    >
      {/* Inline command output log (only visible when commands have produced output) */}
      {entries.length > 0 && (
        <div
          className="border-b px-4 py-3 text-xs sm:px-6"
          style={{ borderColor: v.border, backgroundColor: v.surface }}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider" style={{ color: v.dim }}>
              stdout ({entries.length})
            </span>
            <button
              type="button"
              onClick={onClearEntries}
              className="inline-flex cursor-pointer items-center gap-1 text-[10px] hover:underline"
              style={{ color: v.muted }}
            >
              <X className="h-3 w-3" />
              clear
            </button>
          </div>
          <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-0.5">
                <div>
                  <span style={{ color: v.accent }}>$</span>{' '}
                  <span style={{ color: v.textStrong }}>{entry.command}</span>
                </div>
                {entry.output.map((line, i) => (
                  <div
                    key={`${entry.id}-${i}`}
                    className="pl-3.5 text-[11px] leading-relaxed"
                    style={{
                      color:
                        entry.kind === 'err'
                          ? '#f87171'
                          : entry.kind === 'ok'
                            ? v.primary
                            : v.muted,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive prompt input */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-center gap-2 px-4 py-2.5 sm:flex-nowrap sm:px-6"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="shrink-0 text-xs font-semibold" style={{ color: v.accent }}>
            $
          </span>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type a command (help, cat bloom, archive, theme) — press / to focus"
            spellCheck={false}
            autoComplete="off"
            aria-label="Interactive terminal command input"
            className="w-full bg-transparent text-xs outline-none placeholder:opacity-55"
            style={{ color: v.textStrong }}
          />
          <button
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border px-2 py-1 text-[10px] transition-colors"
            style={{
              borderColor: v.borderStrong,
              backgroundColor: v.surfaceAlt,
              color: v.primary,
            }}
          >
            run
            <CornerDownLeft className="h-3 w-3" />
          </button>
        </div>

        <div className="hidden items-center gap-1.5 lg:flex">
          {SUGGESTIONS.slice(0, 4).map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => submit(cmd)}
              className="cursor-pointer rounded px-2 py-1 text-[10px] transition-colors"
              style={{
                backgroundColor: v.surfaceAlt,
                color: v.muted,
                border: `1px solid ${v.border}`,
              }}
            >
              {cmd}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}
