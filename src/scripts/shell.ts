import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  type ThemeId,
} from '../data/site';
import {
  DEFAULT_COMMAND_CATALOG,
  DEFAULT_COMMAND_PROJECTS,
  getNextTheme,
  isThemeId,
  parseCommand,
  type CommandProject,
} from '../lib/commands';

function getCurrentTheme(): ThemeId {
  const attr = document.documentElement.dataset['theme'];
  if (attr && isThemeId(attr)) {
    return attr;
  }
  return DEFAULT_THEME;
}

function syncThemeButton(theme: ThemeId): void {
  const btn = document.getElementById('site-theme');
  if (!btn) return;
  btn.setAttribute('aria-label', `Cycle theme (current: ${theme})`);
  const label = btn.querySelector('.t-lbl');
  if (label) {
    label.textContent = theme;
  }
}

function applyTheme(theme: ThemeId, persist = true): void {
  document.documentElement.dataset['theme'] = theme;
  syncThemeButton(theme);
  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

function readCommandEntries(
  raw: string | undefined,
  fallback: readonly CommandProject[],
): readonly CommandProject[] {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is CommandProject =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as Record<string, unknown>)['id'] === 'string' &&
          typeof (item as Record<string, unknown>)['name'] === 'string' &&
          typeof (item as Record<string, unknown>)['githubUrl'] === 'string',
      );
    }
  } catch {
    // Fall back to default list
  }
  return fallback;
}

function initShell(): void {
  const statusEl = document.getElementById('cmd-status');
  const setStatus = (message: string, kind: 'info' | 'error' = 'info'): void => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset['kind'] = kind;
  };

  // Sync theme button with whatever the inline no-FOUC script applied
  applyTheme(getCurrentTheme(), false);

  const cycleTheme = (): ThemeId => {
    const next = getNextTheme(getCurrentTheme());
    applyTheme(next, true);
    return next;
  };

  const themeBtn = document.getElementById('site-theme');
  themeBtn?.addEventListener('click', () => {
    const next = cycleTheme();
    setStatus(`theme switched to ${next}`, 'info');
  });

  // Shrinking sticky header watching #hero-name (degrades cleanly if absent)
  const hdrWrap = document.getElementById('hdr-wrap');
  const stuckName = document.getElementById('stuck-name');
  const heroName = document.getElementById('hero-name');

  let stuckState = false;
  const updateSticky = (): void => {
    if (!hdrWrap || !heroName) return;
    const isStuck = heroName.getBoundingClientRect().bottom < 56;
    if (isStuck === stuckState) return;
    stuckState = isStuck;
    hdrWrap.classList.toggle('stuck', isStuck);
    if (stuckName instanceof HTMLAnchorElement) {
      stuckName.tabIndex = isStuck ? 0 : -1;
    }
  };

  if (hdrWrap && heroName) {
    updateSticky();
    window.addEventListener('scroll', updateSticky, { passive: true });
    window.addEventListener('resize', updateSticky, { passive: true });
  }

  stuckName?.addEventListener('click', (event) => {
    event.preventDefault();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  // Command prompt form
  const form = document.getElementById('prompt-form');
  const input = document.getElementById('cmd');
  if (form instanceof HTMLFormElement && input instanceof HTMLInputElement) {
    const projects = readCommandEntries(form.dataset['projects'], DEFAULT_COMMAND_PROJECTS);
    const catalog = readCommandEntries(form.dataset['catalog'], DEFAULT_COMMAND_CATALOG);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const raw = input.value;
      input.value = '';

      const action = parseCommand(raw, getCurrentTheme(), projects, catalog);
      switch (action.type) {
        case 'noop':
          return;
        case 'theme':
          applyTheme(action.theme, true);
          setStatus(action.message, 'info');
          return;
        case 'status':
          setStatus(action.message, 'info');
          return;
        case 'error':
          setStatus(action.message, 'error');
          return;
        case 'open':
          window.open(action.url, '_blank', 'noopener,noreferrer');
          setStatus(action.message, 'info');
          return;
        case 'navigate':
          setStatus(action.message, 'info');
          window.location.assign(action.url);
          return;
      }
    });
  }

  // Global keyboard shortcuts: / focuses prompt, t cycles theme
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditableElement(event.target)) return;

    if (event.key === '/') {
      const cmdInput = document.getElementById('cmd');
      if (cmdInput instanceof HTMLInputElement) {
        event.preventDefault();
        cmdInput.focus();
      }
      return;
    }

    if (event.key === 't') {
      event.preventDefault();
      const next = cycleTheme();
      setStatus(`theme switched to ${next}`, 'info');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShell, { once: true });
} else {
  initShell();
}
