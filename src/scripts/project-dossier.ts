async function copyCommand(input: HTMLInputElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(input.value);
    return true;
  } catch {
    // Some browsers still allow user-initiated selection copying.
    input.hidden = false;
    input.focus();
    input.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    }
  }
}

function initCloneButton() {
  const button = document.querySelector<HTMLButtonElement>('#copy-clone')!;
  const command = document.querySelector<HTMLInputElement>('#clone-command')!;
  const status = document.querySelector<HTMLElement>('#copy-clone-status')!;
  const label = button.textContent;
  let timer: number | undefined;
  let copying = false;

  button.addEventListener('click', async () => {
    if (copying) return;
    copying = true;
    window.clearTimeout(timer);
    button.textContent = label;
    status.textContent = '';
    const copied = await copyCommand(command);
    copying = false;
    if (!copied) {
      status.textContent = 'Copy manually';
      return;
    }

    if (document.activeElement === command) button.focus();
    command.hidden = true;
    button.textContent = '✓ copied';
    status.textContent = 'Clone command copied';
    timer = window.setTimeout(() => {
      button.textContent = label;
      status.textContent = '';
    }, 1400);
  });
}

function initMediaViewer() {
  const viewer = document.querySelector<HTMLElement>('[data-media-viewer]')!;
  const strip = viewer.querySelector<HTMLElement>('[role="tablist"]')!;
  const tabs = Array.from(strip.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(viewer.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
  const stage = viewer.querySelector<HTMLElement>('#media-stage')!;
  const zoomButtons = viewer.querySelectorAll<HTMLButtonElement>('.zoom');
  const screenshotCount = zoomButtons.length;
  const caption = viewer.querySelector<HTMLElement>('#media-caption')!;
  const count = viewer.querySelector<HTMLElement>('#media-count')!;
  const playback = viewer.querySelector<HTMLButtonElement>('.playback');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 6000;
  let index = 0;
  let playing = playback !== null;
  let inView = false;
  let hovered = false;
  const activeTouches = new Set<number>();
  let remaining = interval;
  let deadline = 0;
  let timer: number | undefined;
  let progress: Animation | undefined;
  let finishTransition: (() => void) | undefined;

  function select(next: number, direction = 0) {
    finishTransition?.();
    const previous = panels[index]!;
    const incoming = panels[next]!;
    const animate =
      direction !== 0 && !motion.matches && next !== index &&
      index < screenshotCount && next < screenshotCount;
    index = next;
    const active = tabs[index]!;
    for (const tab of tabs) {
      tab.setAttribute('aria-selected', String(tab === active));
      tab.tabIndex = tab === active ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel !== incoming && !(animate && panel === previous);
    }
    caption.textContent = active.dataset['caption']!;
    count.textContent = `${index + 1} / ${tabs.length}`;

    if (animate) {
      previous.dataset['outgoing'] = '';
      previous.inert = true;
      previous.setAttribute('aria-hidden', 'true');
      const options = { duration: 500, easing: 'ease-in-out' };
      const fade = previous.animate([
        { opacity: 1, transform: 'translateX(0)' },
        { opacity: 0, transform: `translateX(${-direction * 6}px)` },
      ], options);
      const drift = incoming.animate([
        { transform: `translateX(${direction * 6}px)` },
        { transform: 'translateX(0)' },
      ], options);
      finishTransition = () => {
        previous.hidden = true;
        previous.inert = false;
        previous.removeAttribute('aria-hidden');
        delete previous.dataset['outgoing'];
        fade.cancel();
        drift.cancel();
        finishTransition = undefined;
      };
      fade.onfinish = finishTransition;
    }

    const thumb = active.getBoundingClientRect();
    const bounds = strip.getBoundingClientRect();
    if (thumb.left < bounds.left) strip.scrollLeft += thumb.left - bounds.left;
    else if (thumb.right > bounds.right) strip.scrollLeft += thumb.right - bounds.right;
  }

  function syncPlayback() {
    if (!playback) return;
    playback.hidden = motion.matches;
    playback.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    playback.toggleAttribute('data-paused', !playing);
    caption.setAttribute('aria-live', playing && !motion.matches ? 'off' : 'polite');

    if (!playing || motion.matches || hovered || activeTouches.size > 0 || !inView || document.hidden) {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        remaining = Math.max(0, deadline - performance.now());
        progress?.pause();
      }
      return;
    }
    if (timer !== undefined) return;
    progress ??= tabs[index]!.querySelector('.progress')!.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: interval, fill: 'forwards' },
    );
    progress.currentTime = interval - remaining;
    progress.play();
    deadline = performance.now() + remaining;
    timer = window.setTimeout(() => {
      timer = undefined;
      progress?.cancel();
      progress = undefined;
      remaining = interval;
      select((index + 1) % screenshotCount, 1);
      syncPlayback();
    }, remaining);
  }

  function stopPlayback() {
    playing = false;
    syncPlayback();
    progress?.cancel();
    progress = undefined;
    remaining = interval;
  }

  viewer.dataset['enhanced'] = '';
  viewer.addEventListener('focusin', (event) => {
    if (event.target !== playback || playback?.matches(':focus-visible')) stopPlayback();
  });
  viewer.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' && event.target !== playback) stopPlayback();
  });
  playback?.addEventListener('click', () => {
    if (playing) {
      stopPlayback();
    } else {
      if (index >= screenshotCount) select(0);
      playing = true;
      hovered = false;
      syncPlayback();
    }
  });

  if (playback) {
    viewer.addEventListener('touchstart', (event) => {
      for (const touch of event.changedTouches) activeTouches.add(touch.identifier);
      syncPlayback();
    }, { passive: true });
    for (const eventName of ['touchend', 'touchcancel'] as const) {
      viewer.addEventListener(eventName, (event) => {
        for (const touch of event.changedTouches) activeTouches.delete(touch.identifier);
        syncPlayback();
      }, { passive: true });
    }
    for (const [eventName, hovering] of [['pointerenter', true], ['pointerleave', false]] as const) {
      viewer.addEventListener(eventName, (event) => {
        if (event.pointerType !== 'mouse') return;
        hovered = hovering;
        syncPlayback();
      });
    }
    new IntersectionObserver(([entry]) => {
      inView = (entry?.intersectionRatio ?? 0) >= 0.25;
      if (inView) {
        for (const button of zoomButtons) button.querySelector('img')!.loading = 'eager';
      }
      syncPlayback();
    }, { threshold: 0.25 }).observe(stage);
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        finishTransition?.();
        stopPlayback();
      } else {
        syncPlayback();
      }
    });
    syncPlayback();
  }

  function selectTab(destination: number) {
    stopPlayback();
    select(destination);
    tabs[destination]!.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', (event) => {
      const destinations: Record<string, number> = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      const destination = destinations[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      selectTab(destination);
    });
  });

  const dialog = viewer.querySelector<HTMLDialogElement>('#lightbox');
  if (!dialog) return;
  const media = dialog.querySelector<HTMLElement>('#lb-media')!;
  const size = dialog.querySelector<HTMLButtonElement>('#lb-size')!;
  function fitImage(fit: boolean) {
    media.classList.toggle('fit', fit);
    size.textContent = fit ? 'Zoom in' : 'Fit image';
    media.scrollTo(0, 0);
  }
  size.addEventListener('click', () => fitImage(!media.classList.contains('fit')));
  for (const trigger of zoomButtons) {
    const openZoom = () => {
      stopPlayback();
      const image = new Image();
      image.src = trigger.dataset['src']!;
      image.alt = caption.textContent ?? '';
      media.replaceChildren(image);
      dialog.querySelector('#lb-title')!.textContent = trigger.dataset['title']!;
      dialog.querySelector('#lb-cap')!.textContent = image.alt;
      trigger.focus();
      dialog.showModal();
      fitImage(false);
    };

    let touch: Touch | undefined;
    trigger.addEventListener('touchstart', (event) => {
      touch = event.touches.length === 1 ? event.touches[0] : undefined;
    }, { passive: true });
    trigger.addEventListener('touchcancel', () => { touch = undefined; });
    trigger.addEventListener('touchend', (event) => {
      const start = touch;
      touch = undefined;
      const end = Array.from(event.changedTouches).find((point) => point.identifier === start?.identifier);
      if (!start || !end || event.touches.length > 0) return;
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      if (Math.hypot(dx, dy) <= 8 && event.cancelable) {
        event.preventDefault();
        openZoom();
        return;
      }
      if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.5 || screenshotCount < 2) return;
      if (event.cancelable) event.preventDefault();
      const moveFocus = document.activeElement === trigger;
      const direction = dx < 0 ? 1 : -1;
      const next = (index + direction + screenshotCount) % screenshotCount;
      stopPlayback();
      select(next, direction);
      if (moveFocus) zoomButtons[next]!.focus({ preventScroll: true });
    });
    trigger.addEventListener('click', openZoom);
  }

  dialog.querySelector('#lb-close')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => media.replaceChildren());
  let backdropPress = false;
  dialog.addEventListener('pointerdown', (event) => {
    backdropPress = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (backdropPress && event.target === dialog) dialog.close();
  });
}

initCloneButton();
initMediaViewer();
