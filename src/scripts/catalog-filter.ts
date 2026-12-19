function formatCatalogCount(count: number): string {
  return `${count} ${count === 1 ? 'repository' : 'repositories'}`;
}

export function initCatalogFilter(): void {
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-catalog-domain]'),
  );
  const items = Array.from(
    document.querySelectorAll<HTMLLIElement>('#catalog-rows li[data-domain]'),
  );
  const countEl = document.getElementById('catalog-count');
  const emptyEl = document.getElementById('catalog-empty');

  if (buttons.length === 0 || items.length === 0) return;

  const applyFilter = (domain: string): void => {
    for (const button of buttons) {
      const isSelected = button.dataset['catalogDomain'] === domain;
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
      countEl.textContent = formatCatalogCount(visibleCount);
    }

    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const domain = button.dataset['catalogDomain'] ?? 'all';
      applyFilter(domain);
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCatalogFilter, { once: true });
} else {
  initCatalogFilter();
}
