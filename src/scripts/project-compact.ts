const header = document.querySelector<HTMLElement>('.hdr')!;
const heading = document.querySelector<HTMLElement>('#project-title')!;
const compact = document.querySelector<HTMLElement>('#project-compact')!;
let observer: IntersectionObserver | undefined;

function setActive(active: boolean) {
  if (!active && compact.contains(document.activeElement)) {
    heading.focus({ preventScroll: true });
  }
  compact.inert = !active;
  compact.setAttribute('aria-hidden', String(!active));
  compact.toggleAttribute('data-active', active);
  heading.toggleAttribute('data-past-header', active);
}

function observeHeading() {
  const edge = header.getBoundingClientRect().bottom;
  heading.closest('main')!.style.setProperty('--project-header-edge', `${edge}px`);
  observer?.disconnect();
  setActive(heading.getBoundingClientRect().bottom < edge);
  observer = new IntersectionObserver(([entry]) => {
    if (entry) setActive(entry.boundingClientRect.bottom < edge);
  }, { rootMargin: `-${edge}px 0px 0px 0px` });
  observer.observe(heading);
}

observeHeading();
new ResizeObserver(observeHeading).observe(header);
