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
  const label = button.querySelector<HTMLElement>('[data-copy-label]')!;
  const initialLabel = label.textContent;
  let timer: number | undefined;
  let copying = false;
  button.hidden = false;

  button.addEventListener('click', async () => {
    if (copying) return;
    copying = true;
    window.clearTimeout(timer);
    label.textContent = initialLabel;
    delete label.dataset['copied'];
    status.textContent = '';
    const copied = await copyCommand(command);
    copying = false;
    if (!copied) {
      status.textContent = 'Copy manually';
      return;
    }

    if (document.activeElement === command) button.focus();
    command.hidden = true;
    label.textContent = '✓ copied';
    label.dataset['copied'] = '';
    status.textContent = 'Clone command copied';
    timer = window.setTimeout(() => {
      label.textContent = initialLabel;
      delete label.dataset['copied'];
      status.textContent = '';
    }, 1400);
  });
}

interface Press {
  id: number;
  x: number;
  y: number;
  moved: boolean;
}

function startPress(event: PointerEvent): Press {
  return { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
}

function trackMovement(press: Press, event: PointerEvent) {
  press.moved ||= Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8;
}

function swipeDirection(press: Press, event: PointerEvent) {
  const dx = event.clientX - press.x;
  const dy = event.clientY - press.y;
  return Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5 ? Math.sign(-dx) : 0;
}

function containsPoint(element: Element, x: number, y: number) {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return x >= left && x < right && y >= top && y < bottom;
}

function initMediaViewer() {
  const viewer = document.querySelector<HTMLElement>('[data-media-viewer]')!;
  const strip = viewer.querySelector<HTMLElement>('[role="tablist"]')!;
  const tabs = Array.from(strip.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(viewer.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
  const stage = viewer.querySelector<HTMLElement>('#media-stage')!;
  const stageArrows = viewer.querySelector<HTMLElement>('.stage-arrows');
  const zoomButtons = Array.from(viewer.querySelectorAll<HTMLButtonElement>('.zoom'));
  const screenshotCount = zoomButtons.length;
  const caption = viewer.querySelector<HTMLElement>('#media-caption')!;
  const count = viewer.querySelector<HTMLElement>('#media-count')!;
  const playback = viewer.querySelector<HTMLButtonElement>('.playback');
  const progressLine = viewer.querySelector<HTMLElement>('.progress')!;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 6000;
  let index = 0;
  let playing = playback !== null && !motion.matches;
  let pointerRestart = false;
  let inView = false;
  let hovered = false;
  const activeTouches = new Set<number>();
  let remaining = interval;
  let deadline = 0;
  let timer: number | undefined;
  let progress: Animation | undefined;
  let transition: { fade: Animation; from: number; finish: () => void } | undefined;
  let stagePress: (Press & { index: number }) | undefined;
  let releasedShot: number | undefined;

  function updateStripFade() {
    strip.toggleAttribute('data-more', strip.scrollWidth - strip.scrollLeft - strip.clientWidth > 1);
  }

  function select(next: number, direction = 0) {
    transition?.finish();
    const from = index;
    const previous = panels[from]!;
    const incoming = panels[next]!;
    const animate = direction !== 0 && !motion.matches && next !== from &&
      from < screenshotCount && next < screenshotCount;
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
    count.hidden = index >= screenshotCount;
    if (!count.hidden) count.textContent = `${index + 1} / ${screenshotCount}`;
    if (stageArrows) stageArrows.hidden = count.hidden;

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
      function finish() {
        previous.hidden = true;
        previous.inert = false;
        previous.removeAttribute('aria-hidden');
        delete previous.dataset['outgoing'];
        fade.cancel();
        drift.cancel();
        transition = undefined;
      }
      transition = { fade, from, finish };
      fade.onfinish = finish;
    }

    const thumb = active.getBoundingClientRect();
    const bounds = strip.getBoundingClientRect();
    if (thumb.left < bounds.left || thumb.right > bounds.right) {
      strip.scrollLeft += thumb.left - bounds.left - 2;
    }
    updateStripFade();
  }

  function syncPlayback() {
    if (!playback) return;
    playback.hidden = motion.matches;
    const label = playing ? 'Pause slideshow' : 'Play slideshow';
    if (playback.textContent !== label) playback.textContent = label;
    playback.toggleAttribute('data-paused', !playing);
    caption.setAttribute('aria-live', playing ? 'off' : 'polite');

    const focused = viewer.matches(':focus-within');
    const pointerPlayFocused = pointerRestart && document.activeElement === playback;
    if (!playing || hovered || (focused && !pointerPlayFocused) || activeTouches.size ||
        stagePress || !inView || document.hidden) {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
        remaining = Math.max(0, deadline - performance.now());
        progress!.currentTime = interval - remaining;
        progress!.pause();
      }
      return;
    }
    if (timer !== undefined) return;
    progress ??= progressLine.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: interval, fill: 'forwards' },
    );
    progress.currentTime = interval - remaining;
    progress.play();
    deadline = performance.now() + remaining;
    timer = window.setTimeout(() => {
      timer = undefined;
      resetProgress();
      select(stepFrom(index, 1), 1);
      syncPlayback();
    }, remaining);
  }

  function resetProgress() {
    progress?.cancel();
    progress = undefined;
    remaining = interval;
  }

  function stopPlayback() {
    playing = false;
    syncPlayback();
  }

  function stepFrom(current: number, direction: number) {
    return (current + direction + screenshotCount) % screenshotCount;
  }

  function stepStage(direction: number, from = index) {
    if (screenshotCount < 2 || from >= screenshotCount) return;
    const refocus = zoomButtons.includes(document.activeElement as HTMLButtonElement);
    stopPlayback();
    resetProgress();
    const next = stepFrom(from, direction);
    select(next, direction);
    if (refocus) zoomButtons[next]!.focus({ preventScroll: true });
  }

  viewer.dataset['enhanced'] = '';
  if (stageArrows) stageArrows.hidden = false;
  strip.addEventListener('scroll', updateStripFade, { passive: true });
  new ResizeObserver(updateStripFade).observe(strip);
  viewer.addEventListener('focusin', syncPlayback);
  viewer.addEventListener('focusout', (event) => {
    if (event.target === playback) pointerRestart = false;
    queueMicrotask(syncPlayback);
  });
  playback?.addEventListener('click', (event) => {
    if (playing) {
      stopPlayback();
    } else {
      if (index >= screenshotCount) select(0);
      resetProgress();
      pointerRestart = event.detail > 0;
      playing = true;
      syncPlayback();
    }
  });

  new IntersectionObserver(([entry]) => {
    inView = (entry?.intersectionRatio ?? 0) >= 0.25;
    if (inView) {
      for (const button of zoomButtons) button.querySelector('img')!.loading = 'eager';
    }
    syncPlayback();
  }, { threshold: 0.25 }).observe(stage);
  if (playback) {
    playback.disabled = false;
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
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        hovered = hovering;
        syncPlayback();
      });
    }
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        transition?.finish();
        stopPlayback();
      } else {
        syncPlayback();
      }
    });
    syncPlayback();
  }

  for (const button of stage.querySelectorAll<HTMLButtonElement>('[data-stage-step]')) {
    button.addEventListener('click', () => stepStage(Number(button.dataset['stageStep'])));
  }

  function selectTab(destination: number) {
    stopPlayback();
    resetProgress();
    select(destination);
    tabs[destination]!.focus();
  }

  tabs.forEach((tab, position) => {
    tab.addEventListener('click', () => selectTab(position));
    tab.addEventListener('keydown', (event) => {
      const destinations: Record<string, number> = {
        ArrowRight: (position + 1) % tabs.length,
        ArrowLeft: (position + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      const destination = destinations[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      selectTab(destination);
    });
  });

  viewer.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || dialog?.open || index >= screenshotCount) return;
    const direction = arrowDirection(event.key);
    if (!direction) return;
    event.preventDefault();
    stepStage(direction);
  });

  const dialog = viewer.querySelector<HTMLDialogElement>('#lightbox');
  if (!dialog) return;
  const media = dialog.querySelector<HTMLElement>('#lb-media')!;
  const image = new Image();
  image.id = 'lb-image';
  image.draggable = false;
  const size = dialog.querySelector<HTMLButtonElement>('#lb-size')!;
  const title = dialog.querySelector<HTMLElement>('#lb-title')!;
  const zoomCount = dialog.querySelector<HTMLElement>('#lb-count')!;
  const zoomCaption = dialog.querySelector<HTMLElement>('#lb-cap')!;
  const zoomStatus = dialog.querySelector<HTMLElement>('#lb-status')!;
  const preloaded = new Set<string>();
  let zoomIndex = 0;
  let fit = true;
  let modalPress: (Press & { backdrop: boolean; image: boolean }) | undefined;
  let backdropClick = false;
  let mouseAnchor: { x: number; y: number } | undefined;
  let suppressOpeningTapClick = false;
  let pendingTap: { timer: number; x: number; y: number } | undefined;

  function arrowDirection(key: string) {
    return key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
  }

  function setFit(next: boolean, anchor?: { x: number; y: number }) {
    const before = image.getBoundingClientRect();
    const x = anchor?.x ?? before.left + before.width / 2;
    const y = anchor?.y ?? before.top + before.height / 2;
    const fractionX = (x - before.left) / before.width;
    const fractionY = (y - before.top) / before.height;
    fit = next;
    media.classList.toggle('fit', fit);
    size.textContent = fit ? 'Actual size' : 'Fit to screen';
    media.scrollTo(0, 0);
    if (!fit) {
      const after = image.getBoundingClientRect();
      media.scrollTo(after.left + after.width * fractionX - x, after.top + after.height * fractionY - y);
    }
  }

  function cancelTap() {
    window.clearTimeout(pendingTap?.timer);
    pendingTap = undefined;
  }

  function showZoom(next: number) {
    cancelTap();
    zoomIndex = next;
    const trigger = zoomButtons[next]!;
    title.textContent = trigger.dataset['title']!;
    zoomCaption.textContent = tabs[next]!.dataset['caption']!;
    zoomCount.textContent = `${next + 1} / ${screenshotCount}`;
    if (dialog!.open) zoomStatus.textContent = `${title.textContent}, ${zoomCount.textContent}`;
    image.alt = zoomCaption.textContent;
    setFit(true);
    image.src = trigger.dataset['src']!;
    if (!image.isConnected) media.append(image);
    if (screenshotCount > 1) {
      for (const direction of [-1, 1]) {
        const src = zoomButtons[stepFrom(next, direction)]!.dataset['src']!;
        if (preloaded.has(src)) continue;
        preloaded.add(src);
        new Image().src = src;
      }
    }
  }

  function positionDialog() {
    const bounds = viewer.getBoundingClientRect();
    dialog!.style.setProperty('--viewer-top', `${bounds.top}px`);
    dialog!.style.setProperty('--viewer-width', `${strip.getBoundingClientRect().width}px`);
    dialog!.style.setProperty('--viewer-height', `${bounds.height}px`);
  }

  new ResizeObserver(() => { if (dialog.open) positionDialog(); }).observe(viewer);

  function openZoom(shot: number) {
    stopPlayback();
    if (shot !== index) {
      resetProgress();
      select(shot);
    } else {
      transition?.finish();
    }
    positionDialog();
    showZoom(shot);
    zoomButtons[shot]!.focus({ preventScroll: true });
    dialog!.showModal();
  }

  for (const [shot, trigger] of zoomButtons.entries()) {
    trigger.addEventListener('click', (event) => {
      // Keyboard and assistive technology activate the button without a pointer press.
      if (event.detail === 0) openZoom(shot);
    });
  }

  stage.addEventListener('pointerdown', (event) => {
    releasedShot = undefined;
    if (!event.isPrimary) {
      stagePress = undefined;
      syncPlayback();
      return;
    }
    if (event.button !== 0 || !(event.target as Element).closest('.zoom')) return;
    const blended = transition?.fade.effect?.getComputedTiming().progress ?? 1;
    const pressed = blended < 0.5 ? transition!.from : index;
    stagePress = { ...startPress(event), index: pressed };
    stage.setPointerCapture(event.pointerId);
    syncPlayback();
  });
  stage.addEventListener('pointermove', (event) => {
    if (stagePress?.id === event.pointerId) trackMovement(stagePress, event);
  });
  function cancelStagePress(event: PointerEvent) {
    if (stagePress?.id !== event.pointerId) return;
    stagePress = undefined;
    syncPlayback();
  }
  stage.addEventListener('pointercancel', cancelStagePress);
  stage.addEventListener('lostpointercapture', cancelStagePress);
  stage.addEventListener('pointerup', (event) => {
    const press = stagePress;
    if (press?.id !== event.pointerId) return;
    stagePress = undefined;
    trackMovement(press, event);
    const direction = event.pointerType === 'touch' ? swipeDirection(press, event) : 0;
    if (direction) {
      stepStage(direction, press.index);
    } else if (!press.moved && containsPoint(zoomButtons[index]!, event.clientX, event.clientY)) {
      if (event.pointerType === 'touch') {
        // Touch recognition can omit the click after a swipe. Open on release and
        // discard any compatibility click before it reaches a modal control.
        suppressOpeningTapClick = true;
        openZoom(press.index);
      } else {
        releasedShot = press.index;
      }
    }
    syncPlayback();
  });
  stage.addEventListener('click', (event) => {
    const shot = releasedShot;
    releasedShot = undefined;
    // Consume the completed click before the dialog can receive pointer input.
    if (event.detail > 0 && shot !== undefined) openZoom(shot);
  });

  size.addEventListener('click', () => {
    cancelTap();
    setFit(!fit);
  });
  dialog.querySelector('#lb-close')!.addEventListener('click', () => dialog.close());
  for (const button of dialog.querySelectorAll<HTMLButtonElement>('[data-zoom-step]')) {
    button.addEventListener('click', () => showZoom(stepFrom(zoomIndex, Number(button.dataset['zoomStep']))));
  }
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      const last = dialog.querySelector<HTMLElement>('[data-zoom-step="1"]') ?? media;
      const from = event.shiftKey ? size : last;
      if (document.activeElement === from) {
        event.preventDefault();
        (event.shiftKey ? last : size).focus();
      }
      return;
    }
    const direction = arrowDirection(event.key);
    // At actual size the focused scroll region reserves the arrows for panning.
    if (!direction || (!fit && event.target === media) || screenshotCount < 2) return;
    event.preventDefault();
    showZoom(stepFrom(zoomIndex, direction));
  });
  dialog.addEventListener('close', () => {
    cancelTap();
    modalPress = undefined;
    backdropClick = false;
    mouseAnchor = undefined;
    suppressOpeningTapClick = false;
    zoomStatus.textContent = '';
    image.remove();
    image.removeAttribute('src');
    select(zoomIndex);
    zoomButtons[zoomIndex]!.focus({ preventScroll: true });
  });

  dialog.addEventListener('pointerdown', (event) => {
    suppressOpeningTapClick = false;
    backdropClick = false;
    mouseAnchor = undefined;
    if (!event.isPrimary) {
      cancelTap();
      modalPress = undefined;
      return;
    }
    if (event.button !== 0) return;
    const target = event.target as Element;
    const backdrop = target === dialog && !containsPoint(dialog, event.clientX, event.clientY);
    if (!backdrop && !media.contains(target)) return;
    modalPress = { ...startPress(event), backdrop, image: target === image };
    // Mouse releases outside the modal are still needed to reject a drag.
    if (event.pointerType !== 'touch') target.setPointerCapture(event.pointerId);
  });
  dialog.addEventListener('pointermove', (event) => {
    if (modalPress?.id !== event.pointerId) return;
    trackMovement(modalPress, event);
    if (modalPress.moved) cancelTap();
  });
  dialog.addEventListener('pointercancel', (event) => {
    if (modalPress?.id === event.pointerId) modalPress = undefined;
    cancelTap();
  });
  dialog.addEventListener('pointerup', (event) => {
    const press = modalPress;
    if (press?.id !== event.pointerId) return;
    modalPress = undefined;
    trackMovement(press, event);
    const { clientX: x, clientY: y, pointerType } = event;
    if (press.backdrop) {
      backdropClick = !press.moved && !containsPoint(dialog, x, y);
      return;
    }
    const direction = fit && pointerType === 'touch' ? swipeDirection(press, event) : 0;
    if (direction && screenshotCount > 1) {
      showZoom(stepFrom(zoomIndex, direction));
      return;
    }
    if (press.moved || !press.image || !containsPoint(image, x, y)) return;
    if (pointerType !== 'touch') {
      mouseAnchor = { x, y };
      return;
    }
    if (pendingTap) {
      cancelTap();
      setFit(!fit, { x, y });
      return;
    }
    pendingTap = {
      x, y,
      timer: window.setTimeout(() => {
        const anchor = pendingTap;
        pendingTap = undefined;
        if (anchor) setFit(!fit, anchor);
      }, 300),
    };
  });
  dialog.addEventListener('click', (event) => {
    if (!suppressOpeningTapClick || event.detail === 0) return;
    suppressOpeningTapClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
  dialog.addEventListener('click', (event) => {
    if (backdropClick && event.target === dialog) dialog.close();
    backdropClick = false;
    if (mouseAnchor && event.target === image && event.detail === 1) {
      setFit(!fit, mouseAnchor);
    }
    mouseAnchor = undefined;
  });
}

initCloneButton();
initMediaViewer();
