async function copyTextSafe(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback when clipboard API is unavailable or denied
    }
  }

  let textarea: HTMLTextAreaElement | null = null;
  try {
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    if (textarea && textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}

function initCloneButton(): void {
  const cloneBtn = document.getElementById('copy-clone');
  if (!(cloneBtn instanceof HTMLButtonElement)) return;

  const cloneCmd = cloneBtn.dataset['cloneCmd'];
  if (!cloneCmd) return;

  const statusEl = document.getElementById('copy-clone-status');
  const defaultLabel = cloneBtn.textContent?.trim() || '$ git clone';
  let resetTimer: number | undefined;

  cloneBtn.addEventListener('click', () => {
    cloneBtn.textContent = '✓ copied git clone';
    cloneBtn.dataset['copied'] = 'true';

    if (resetTimer !== undefined) {
      window.clearTimeout(resetTimer);
    }
    resetTimer = window.setTimeout(() => {
      cloneBtn.textContent = defaultLabel;
      delete cloneBtn.dataset['copied'];
      resetTimer = undefined;
    }, 1800);

    void copyTextSafe(cloneCmd).then((copied) => {
      if (statusEl) {
        statusEl.textContent = copied
          ? `Copied ${cloneCmd}`
          : `Clone command: ${cloneCmd}`;
      }
    });
  });
}

function initMediaViewer(): void {
  const viewer = document.querySelector<HTMLElement>('[data-media-viewer]');
  if (!viewer) return;

  const tabs = Array.from(viewer.querySelectorAll<HTMLButtonElement>('[data-media-tab]'));
  const panels = Array.from(viewer.querySelectorAll<HTMLElement>('[data-media-panel]'));
  const captionEl = viewer.querySelector<HTMLElement>('#media-caption');
  const tagEl = viewer.querySelector<HTMLElement>('#media-tag');
  const zoomBtn = viewer.querySelector<HTMLButtonElement>('#zoom-btn');

  const activateTab = (tab: HTMLButtonElement, moveFocus = false): void => {
    const targetId = tab.dataset['mediaTab'];
    if (!targetId) return;

    for (const candidate of tabs) {
      const isSelected = candidate === tab;
      candidate.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      candidate.tabIndex = isSelected ? 0 : -1;
    }

    for (const panel of panels) {
      panel.hidden = panel.dataset['mediaPanel'] !== targetId;
    }

    if (captionEl && tab.dataset['caption']) {
      captionEl.textContent = tab.dataset['caption'];
    }

    const kind = tab.dataset['kind'] ?? 'vector';
    if (tagEl) {
      tagEl.textContent = kind;
    }

    if (zoomBtn) {
      zoomBtn.hidden = kind !== 'screenshot';
    }

    if (moveFocus) {
      tab.focus();
    }
  };

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => activateTab(tab));

    tab.addEventListener('keydown', (event) => {
      if (tabs.length <= 1) return;

      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextTab = tabs[nextIndex];
        if (nextTab) {
          activateTab(nextTab, true);
        }
      }
    });
  }

  // Lightbox (present only on screenshot-backed projects)
  const lightbox = document.getElementById('lightbox');
  const lbTitle = document.getElementById('lb-title');
  const lbMedia = document.getElementById('lb-media');
  const lbCap = document.getElementById('lb-cap');
  const lbClose = document.getElementById('lb-close');

  if (
    !(lightbox instanceof HTMLElement) ||
    !(lbTitle instanceof HTMLElement) ||
    !(lbMedia instanceof HTMLElement) ||
    !(lbCap instanceof HTMLElement) ||
    !(lbClose instanceof HTMLButtonElement)
  ) {
    return;
  }

  let lastOpener: HTMLElement | null = null;

  const openLightbox = (trigger: HTMLButtonElement, opener: HTMLElement): void => {
    const src = trigger.dataset['lightboxSrc'];
    if (!src) return;

    const title = trigger.dataset['lightboxTitle'] ?? '';
    const caption = trigger.dataset['lightboxCaption'] ?? '';

    lastOpener = opener;
    lbTitle.textContent = title;
    const img = document.createElement('img');
    img.id = 'lb-img';
    img.src = src;
    img.alt = caption;
    img.decoding = 'async';
    lbMedia.replaceChildren(img);
    lbCap.textContent = caption;

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  const closeLightbox = (): void => {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lbMedia.replaceChildren();
    document.body.style.overflow = '';

    const opener = lastOpener;
    lastOpener = null;

    if (opener && opener.isConnected && !opener.hidden) {
      opener.focus();
    } else {
      const activeTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
      activeTab?.focus();
    }
  };

  const stageTriggers = viewer.querySelectorAll<HTMLButtonElement>('[data-open-lightbox]');
  for (const trigger of stageTriggers) {
    trigger.addEventListener('click', () => openLightbox(trigger, trigger));
  }

  zoomBtn?.addEventListener('click', () => {
    const activePanel = panels.find((panel) => !panel.hidden);
    const trigger = activePanel?.querySelector<HTMLButtonElement>('[data-open-lightbox]');
    if (trigger) {
      openLightbox(trigger, zoomBtn);
    }
  });

  lbClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  window.addEventListener(
    'keydown',
    (event) => {
      if (lightbox.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeLightbox();
        return;
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        lbClose.focus();
        return;
      }

      if (event.key === '/' || event.key === 't') {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );
}

function initProjectDossier(): void {
  initCloneButton();
  initMediaViewer();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProjectDossier, { once: true });
} else {
  initProjectDossier();
}
