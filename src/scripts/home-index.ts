const filters = document.querySelector<HTMLElement>('#index .filters');

if (filters) {
  const chips = filters.querySelectorAll<HTMLButtonElement>('button');
  const groups = document.querySelectorAll<HTMLElement>('#index .yr');
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const { filter } = chip.dataset;
      for (const button of chips) button.setAttribute('aria-pressed', String(button === chip));
      for (const group of groups) {
        let count = 0;
        for (const row of group.querySelectorAll<HTMLElement>('.row')) {
          row.hidden = filter !== 'All' && row.dataset.category !== filter;
          if (!row.hidden) count++;
        }
        group.hidden = count === 0;
      }
    });
  }
  filters.hidden = false;
}
