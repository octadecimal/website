import fs from 'node:fs';
import { expect, it } from 'vitest';

it('lists the permanent redirects for the retired archive and Scenerra paths', () => {
  const redirects = fs.readFileSync(new URL('../../public/_redirects', import.meta.url), 'utf8');

  expect(redirects.trim().split(/\r?\n/)).toEqual([
    '/archive / 301',
    '/archive/ / 301',
    '/projects/scenerra /projects/scenaria/ 301',
    '/projects/scenerra/ /projects/scenaria/ 301',
  ]);
});
