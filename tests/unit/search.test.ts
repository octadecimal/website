import { expect, it } from 'vitest';
import { matchesQuery, searchText } from '../../src/lib/search';

const project = {
  name: 'Bay Window Daybed',
  homeTagline: 'Parametric furniture',
  primaryLanguage: 'Python',
  category: 'Physical Craft' as const,
  year: '2026',
  stack: ['Blender 5.2', 'React', 'C++'],
  languages: [{ name: 'Shell / JS', percent: 1, color: '#ffffff' }],
  summary: 'excluded overview',
  homeSummary: 'demo login: demo / demodemo',
};

it('searches public fields, the full stack and language names with literal substrings', () => {
  const text = searchText('ww-daybed', project);
  const matches = [
    '  ', ' WINDOW ', 'ww-d', 'metriC', 'yTh', 'craft', '026', 'React', 'Blender 5.2', 'c++', 'shell / js',
  ];
  for (const query of matches) {
    expect(matchesQuery(text, query), query).toBe(true);
  }
  for (const query of ['excluded', 'demodemo', '#ffffff', '.*', '<script>', 'Python Physical', 'React C++']) {
    expect(matchesQuery(text, query)).toBe(false);
  }
});

it('keeps primary language and domain searchable when the stack and languages are empty', () => {
  const text = searchText('ww-daybed', { ...project, stack: [], languages: [] });
  expect(matchesQuery(text, 'Python')).toBe(true);
  expect(matchesQuery(text, 'Physical Craft')).toBe(true);
  expect(matchesQuery(text, 'Blender')).toBe(false);
});
