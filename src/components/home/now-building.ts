import type { CollectionEntry } from 'astro:content';

type ProjectStatus = Pick<CollectionEntry<'projects'>['data'], 'status'>;

export const NOW_BUILDING = {
  reviewed: 'Dec 2026',
  picks: [
    { slug: 'emotiona' },
    { slug: 'upshot' },
    { slug: 'folkstead', description: 'A home for independent communities.' },
    { slug: 'medspread', description: 'Medication scheduling across web and Android.' },
    { slug: 'virtue-crew', description: 'An invite-only meetup planner.' },
  ],
} satisfies { reviewed: string; picks: readonly { slug: string; description?: string }[] };

const currentStatus = /^(?:active(?: · v\d+)?|pre-release)$/;

export function selectNowBuilding<T extends { id: string; data: ProjectStatus }>(
  projects: readonly T[],
  slugs: readonly string[],
): T[] {
  if (slugs.length !== 5) throw new Error('Now building requires five projects');
  const seen = new Set<string>();
  return slugs.map((slug) => {
    if (seen.has(slug)) throw new Error(`Duplicate Now building project: ${slug}`);
    seen.add(slug);
    const project = projects.find(({ id }) => id === slug);
    if (!project) throw new Error(`Missing Now building project: ${slug}`);
    if (!currentStatus.test(project.data.status)) {
      throw new Error(`Ineligible Now building project: ${slug} (${project.data.status})`);
    }
    return project;
  });
}
