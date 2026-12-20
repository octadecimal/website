function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

function initHomeIndex(): void {
  const rowsList = document.getElementById('rows');
  const peekContainer = document.getElementById('d-peek');
  if (!rowsList || !peekContainer) return;

  const rowLinks = Array.from(rowsList.querySelectorAll<HTMLAnchorElement>('a[data-project-index]'));
  const peekPanels = Array.from(
    peekContainer.querySelectorAll<HTMLElement>('[data-peek-index]'),
  );
  const count = Math.min(rowLinks.length, peekPanels.length);
  if (count === 0) return;

  let activeIndex = Math.max(
    0,
    rowLinks.findIndex((link) => link.classList.contains('on')),
  );

  const selectProject = (nextIndex: number): void => {
    const normalized = ((nextIndex % count) + count) % count;
    if (normalized === activeIndex) return;
    activeIndex = normalized;

    rowLinks.forEach((link, idx) => {
      link.classList.toggle('on', idx === activeIndex);
    });

    peekPanels.forEach((panel, idx) => {
      panel.hidden = idx !== activeIndex;
    });
  };

  const handleRowActivation = (event: Event): void => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-project-index]');
    if (!link) return;
    const parsed = Number(link.dataset['projectIndex']);
    if (Number.isInteger(parsed)) {
      selectProject(parsed);
    }
  };

  rowsList.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    handleRowActivation(event);
  });
  rowsList.addEventListener('focusin', handleRowActivation);

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isEditableElement(event.target) || document.querySelector('dialog[open]')) return;

    if (event.key === 'j' || event.key === 'ArrowDown') {
      event.preventDefault();
      selectProject(activeIndex + 1);
      return;
    }

    if (event.key === 'k' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectProject(activeIndex - 1);
      return;
    }

    if (event.key >= '1' && event.key <= '9') {
      const targetIndex = Number(event.key) - 1;
      if (targetIndex >= 0 && targetIndex < count) {
        selectProject(targetIndex);
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHomeIndex, { once: true });
} else {
  initHomeIndex();
}
