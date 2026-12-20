import type { CollectionEntry } from 'astro:content';

type SearchFields = Pick<
  CollectionEntry<'projects'>['data'],
  'name' | 'homeTagline' | 'primaryLanguage' | 'category' | 'year' | 'stack' | 'languages'
>;

export function searchText(id: string, data: SearchFields): string {
  return [
    data.name,
    id,
    data.homeTagline,
    data.primaryLanguage,
    data.category,
    data.year,
    ...data.stack,
    ...data.languages.map(({ name }) => name),
  ]
    .join('\n')
    .toLowerCase();
}

export function matchesQuery(text: string, query: string): boolean {
  return text.includes(query.trim().toLowerCase());
}
