import { expect, it } from 'vitest';
import { matchesQuery, searchText } from '../../src/lib/search';

const project = {
  name: 'Bay Window Daybed',
  homeTagline: 'Parametric furniture',
  primaryLanguage: 'Python',
  category: 'Physical Craft',
  year: '2026',
  summary: 'excluded overview',
} as const;

it('searches just the six public fields with literal, normalized substrings', () => {
  const text = searchText('ww-daybed', project);
  for (const query of ['  ', ' WINDOW ', 'ww-d', 'metriC', 'yTh', 'craft', '026']) {
    expect(matchesQuery(text, query)).toBe(true);
  }
  for (const query of ['excluded', '.*', '<script>', 'Python Physical']) {
    expect(matchesQuery(text, query)).toBe(false);
  }
});
