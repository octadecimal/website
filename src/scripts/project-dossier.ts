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
  const tabs = Array.from(viewer.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = viewer.querySelectorAll<HTMLElement>('[role="tabpanel"]');
  const caption = viewer.querySelector<HTMLElement>('#media-caption')!;
  const count = viewer.querySelector<HTMLElement>('#media-count')!;

  function select(index: number) {
    const active = tabs[index]!;
    for (const tab of tabs) {
      tab.setAttribute('aria-selected', String(tab === active));
      tab.tabIndex = tab === active ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.id !== active.getAttribute('aria-controls');
    }
    caption.textContent = active.dataset['caption']!;
    count.textContent = `${index + 1} / ${tabs.length}`;
    active.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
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
      select(destination);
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
  for (const trigger of viewer.querySelectorAll<HTMLButtonElement>('.zoom')) {
    trigger.addEventListener('click', () => {
      const image = new Image();
      image.src = trigger.dataset['src']!;
      image.alt = caption.textContent ?? '';
      media.replaceChildren(image);
      dialog.querySelector('#lb-title')!.textContent = trigger.dataset['title']!;
      dialog.querySelector('#lb-cap')!.textContent = image.alt;
      trigger.focus();
      dialog.showModal();
      fitImage(false);
    });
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
