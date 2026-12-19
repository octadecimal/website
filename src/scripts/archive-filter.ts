function formatRepoCount(count: number): string {
  return `${count} ${count === 1 ? 'public repository' : 'public repositories'}`;
}

export function initArchiveFilter(): void {
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-filter-domain]'),
  );
  const items = Array.from(
    document.querySelectorAll<HTMLLIElement>('#archive-rows li[data-domain]'),
  );
  const countEl = document.getElementById('archive-count');
  const emptyEl = document.getElementById('archive-empty');

  if (buttons.length === 0 || items.length === 0) return;

  const applyFilter = (domain: string): void => {
    for (const button of buttons) {
      const isSelected = button.dataset['filterDomain'] === domain;
      button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    }

    let visibleCount = 0;
    for (const item of items) {
      const matches = domain === 'all' || item.dataset['domain'] === domain;
      item.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    }

    if (countEl) {
      countEl.textContent = formatRepoCount(visibleCount);
    }

    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const domain = button.dataset['filterDomain'] ?? 'all';
      applyFilter(domain);
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initArchiveFilter, { once: true });
} else {
  initArchiveFilter();
}
