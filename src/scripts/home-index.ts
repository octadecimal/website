const filters = document.querySelector<HTMLElement>('#index .filters');

if (filters) {
  const chips = [...filters.querySelectorAll<HTMLButtonElement>('button')];
  const groups = document.querySelectorAll<HTMLElement>('#index .yr');

  function applyFilter(slug: string) {
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset['filter'] === slug));
    for (const group of groups) {
      let hasVisibleRows = false;
      for (const row of group.querySelectorAll<HTMLElement>('.row')) {
        row.hidden = slug !== '' && row.dataset['category'] !== slug;
        hasVisibleRows ||= !row.hidden;
      }
      group.hidden = !hasVisibleRows;
    }
  }

  function restoreFilter() {
    const values = new URLSearchParams(location.search).getAll('domain');
    const slug = values.length === 1 && chips.some(chip => chip.dataset['filter'] === values[0])
      ? values[0]!
      : '';
    applyFilter(slug);
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const slug = chip.dataset['filter']!;
      const url = new URL(location.href);
      if (slug) url.searchParams.set('domain', slug);
      else url.searchParams.delete('domain');
      if (url.href !== location.href) history.pushState(null, '', url);
      applyFilter(slug);
    });
  }
  window.addEventListener('popstate', restoreFilter);
  restoreFilter();
  filters.hidden = false;
}
