import { z } from 'astro/zod';
import { DESIGN_STATUS, publicSite } from './projects';

const publicUrl = z.string().url().refine(
  (value) => Boolean(publicSite(value)),
  'Expected a public web address',
);

export const PROJECT_CATEGORIES = [
  'Platforms',
  'Developer Tools',
  'Games & Math',
  'Physical Craft',
] as const;

export const PROJECT_CATEGORY_SLUGS = [
  'platforms',
  'devtools',
  'games-math',
  'craft',
] as const;

export const projectCategorySchema = z.enum(PROJECT_CATEGORIES);
export const projectCategorySlugSchema = z.enum(PROJECT_CATEGORY_SLUGS);

export const languageShareSchema = z.object({
  name: z.string().min(1),
  percent: z.number().int().min(1).max(100),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export const projectLayerSchema = z.object({
  name: z.string().min(1),
  detail: z.string().min(1),
});

const storyText = z.string().trim().min(1);

export function createProjectSchema<TImage extends z.ZodTypeAny>(imageSchema: TImage) {
  return z
    .object({
      index: z.string().regex(/^\d{2}$/),
      name: z.string().min(1),
      repo: z.string().regex(/^[^/\s]+\/[^/\s]+$/),
      defaultBranch: z.string().min(1),
      category: projectCategorySchema,
      categorySlug: projectCategorySlugSchema,
      status: z.string().min(1),
      year: z.string().regex(/^\d{4}$/),
      license: z.string().min(1).optional(),
      tagline: z.string().min(1),
      homeTagline: z.string().min(1),
      summary: z.string().min(1),
      story: z.object({ why: storyText, work: storyText, now: storyText }),
      homeSummary: z.string().min(1),
      peekCaption: z.string().min(1),
      primaryLanguage: z.string().min(1),
      languageColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      languages: z.array(languageShareSchema),
      stack: z.array(z.string().min(1)),
      designFocus: z.array(z.string().min(1)).min(1).optional(),
      homeStack: z.array(z.string().min(1)).min(1),
      highlights: z.array(z.string().min(1)).min(1),
      layers: z.array(projectLayerSchema).length(3),
      media: z.array(
        z.object({
          label: z.string().min(1),
          src: imageSchema,
          caption: z.string().min(1),
          objectPosition: z.string().min(1).optional(),
        }),
      ),
      githubUrl: publicUrl,
      liveUrl: z.string().url().optional().transform((value) => publicSite(value)?.href),
      archiveUrl: publicUrl.optional(),
      demoUrl: publicUrl.optional(),
      accentHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    })
    .refine(
      ({ category, categorySlug }) => PROJECT_CATEGORY_SLUGS[PROJECT_CATEGORIES.indexOf(category)] === categorySlug,
      { message: 'Expected the slug assigned to this category', path: ['categorySlug'] },
    )
    .refine(
      (data) =>
        (data.status === DESIGN_STATUS && data.languages.length === 0) ||
        data.languages.reduce((sum, lang) => sum + lang.percent, 0) === 100,
      {
        message: 'languages percentages must sum to 100',
        path: ['languages'],
      },
    )
    .refine(
      (data) => data.status === DESIGN_STATUS ? data.designFocus !== undefined : data.stack.length > 0,
      { message: 'Expected design focus for an in-design project or a stack for other projects' },
    );
}

export const projectFrontmatterSchema = createProjectSchema(
  z
    .string()
    .min(1)
    .refine(
      (value) =>
        value.startsWith('../../assets/projects/') &&
        !/^[a-z][a-z0-9+.-]*:/i.test(value) &&
        !value.startsWith('//'),
      'media.src must be a relative local path under ../../assets/projects/',
    ),
);

export type ProjectCategory = z.infer<typeof projectCategorySchema>;
export type ProjectCategorySlug = z.infer<typeof projectCategorySlugSchema>;
export type LanguageShare = z.infer<typeof languageShareSchema>;
export type ProjectLayer = z.infer<typeof projectLayerSchema>;
export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;
