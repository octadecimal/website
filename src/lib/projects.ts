import type { CollectionEntry } from 'astro:content';

type Project = CollectionEntry<'projects'>;
export const DESIGN_STATUS = 'in design';

export function centeredArtworkStyle(objectPosition?: string) {
  // Legacy positions retain the default crop of each surface.
  return objectPosition === '50% 50%' ? 'object-position: 50% 50%' : undefined;
}

type IndexEntry = { data: Pick<Project['data'], 'index' | 'year'> };

export function inIndexOrder<T extends IndexEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => a.data.index.localeCompare(b.data.index));
}

export function inFullIndexOrder<T extends IndexEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) =>
    b.data.year.localeCompare(a.data.year) || a.data.index.localeCompare(b.data.index),
  );
}

export function selectedProjects<T extends IndexEntry>(entries: readonly T[]): T[] {
  return inIndexOrder(entries).slice(0, 8);
}

export function projectNeighbors<T extends IndexEntry>(entries: readonly T[]) {
  const selected = selectedProjects(entries);
  const full = inFullIndexOrder(entries);
  const selectedSet = new Set(selected);
  return new Map(entries.map(project => {
    const order = selectedSet.has(project) ? selected : full;
    const index = order.indexOf(project);
    return [project, {
      prev: order[(index - 1 + order.length) % order.length]!,
      next: order[(index + 1) % order.length]!,
    }];
  }));
}

export function projectStats(entries: readonly { data: Pick<Project['data'], 'year' | 'primaryLanguage' | 'languages'> }[]) {
  if (entries.length === 0) throw new Error('The project collection is empty');
  const years = entries.map(({ data }) => Number(data.year));
  return {
    count: entries.length,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    languages: new Set(
      entries.filter(({ data }) => data.languages.length > 0).map(({ data }) => data.primaryLanguage),
    ).size,
  };
}

export function statusKind(status: string) {
  if (/^active/i.test(status)) return 'live';
  return /archive/i.test(status) ? 'arch' : 'wip';
}

export function publicSite(raw?: string) {
  if (!raw || !/^https?:\/\//i.test(raw)) return;
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return;
    // URL canonicalizes abbreviated and encoded IPv4. IPv6 hosts include brackets.
    const host = url.hostname.replace(/\.$/, '');
    if (!/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*$/i.test(host)) return;
    return { href: raw, label: host.replace(/^www\./, '') };
  } catch {
    return;
  }
}

export function frameLabel(data: Pick<Project['data'], 'repo' | 'liveUrl'>) {
  return publicSite(data.liveUrl)?.label ?? `github.com/${data.repo}`;
}
