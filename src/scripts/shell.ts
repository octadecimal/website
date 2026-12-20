import { THEME_STORAGE_KEY, type ThemeId } from '../data/site';
import { matchesQuery } from '../lib/search';

const root = document.documentElement;
const theme = document.querySelector<HTMLButtonElement>('#theme')!;
const trigger = document.querySelector<HTMLButtonElement>('#open-pal')!;
const dialog = document.querySelector<HTMLDialogElement>('#pal')!;
const input = dialog.querySelector('input')!;
const closeButton = dialog.querySelector('button')!;
const links = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('a[data-search]'));
const empty = dialog.querySelector<HTMLElement>('.empty')!;
const suggestions = Array.from(empty.querySelectorAll('button'));
const emptyMessage = empty.querySelector('p')!.textContent;
const announcement = dialog.querySelector<HTMLElement>('.announcement')!;
let matches = links;
let selected = 0;

function toggleTheme() {
  const next: ThemeId = root.dataset['theme'] === 'ink' ? 'paper' : 'ink';
  root.dataset['theme'] = next;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Switching still works for this page when writes are blocked.
  }
}

function select(index: number) {
  matches[selected]?.classList.remove('sel');
  selected = Math.max(0, Math.min(index, matches.length - 1));
  const link = matches[selected];
  link?.classList.add('sel');
  link?.scrollIntoView({ block: 'nearest' });
  announcement.textContent = link
    ? `${link.querySelector('b')?.textContent}, ${selected + 1} of ${matches.length}`
    : emptyMessage;
}

function filter() {
  matches[selected]?.classList.remove('sel');
  matches = links.filter((link) => {
    link.hidden = !matchesQuery(link.dataset['search']!, input.value);
    return !link.hidden;
  });
  empty.hidden = matches.length > 0;
  select(0);
}

function openSearch() {
  // Native modal dialogs restore focus synchronously to the previously focused control.
  if (document.activeElement === document.body) trigger.focus({ preventScroll: true });
  input.value = '';
  dialog.showModal();
  filter();
  input.focus();
}

theme.addEventListener('click', toggleTheme);
trigger.addEventListener('click', openSearch);
input.addEventListener('input', filter);
for (const button of suggestions) {
  button.addEventListener('click', () => {
    input.value = button.value;
    filter();
    input.focus();
  });
}
closeButton.addEventListener('click', () => dialog.close());
let backdropPress = false;
dialog.addEventListener('pointerdown', (event) => {
  backdropPress = event.target === dialog;
});
dialog.addEventListener('click', (event) => {
  if (backdropPress && event.target === dialog) dialog.close();
  if (event.target instanceof Element && event.target.closest('a')) dialog.close();
});

dialog.addEventListener('keydown', (event) => {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Tab') {
    const last = (empty.hidden ? matches.at(-1) : suggestions.at(-1)) ?? closeButton;
    if (event.shiftKey && event.target === input) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      input.focus();
    }
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const focused = event.target;
    const linkFocused = focused instanceof HTMLAnchorElement;
    const current = linkFocused ? matches.indexOf(focused) : selected;
    select(current + (event.key === 'ArrowDown' ? 1 : -1));
    if (linkFocused) matches[selected]?.focus();
  } else if (event.target === input && event.key === 'Enter') {
    event.preventDefault();
    matches[selected]?.click();
  }
});

window.addEventListener('keydown', (event) => {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.altKey ||
    (event.shiftKey && event.key !== '/') ||
    document.querySelector('dialog[open], [role="dialog"]:not([hidden])')
  )
    return;
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  )
    return;
  const modified = event.metaKey || event.ctrlKey;
  if (modified ? event.key.toLowerCase() === 'k' : event.key === '/') {
    event.preventDefault();
    openSearch();
  } else if (!modified && event.key === 't' && !event.repeat) {
    toggleTheme();
  }
});
