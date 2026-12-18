import type { ComponentType } from 'react';
import { BentoAtelier } from './BentoAtelier';
import { EditorialMonograph } from './EditorialMonograph';
import { StudioWorkbench } from './StudioWorkbench';
import { SwissGridIndex } from './SwissGridIndex';
import { TechnicalBlueprint } from './TechnicalBlueprint';
import { TerminalDossier } from './TerminalDossier';
import { WarmCraftGallery } from './WarmCraftGallery';

export type MockupId =
  | 'editorial'
  | 'workbench'
  | 'swiss'
  | 'bento'
  | 'blueprint'
  | 'terminal'
  | 'gallery';

export interface MockupDefinition {
  readonly id: MockupId;
  readonly number: string;
  readonly name: string;
  readonly subtitle: string;
  readonly mood: 'Light' | 'Dark';
  readonly typography: string;
  readonly palette: readonly string[];
  readonly summary: string;
  readonly desktopHighlight: string;
  readonly phoneHighlight: string;
  readonly component: ComponentType;
}

export const MOCKUPS: readonly MockupDefinition[] = [
  {
    id: 'editorial',
    number: '01',
    name: 'Editorial Monograph',
    subtitle: 'Warm Paper & Serif Craft',
    mood: 'Light',
    typography: 'Fraunces + Inter + JetBrains Mono',
    palette: ['#F6F3EC', '#171614', '#C84B2F', '#EFECE3'],
    summary:
      'Architectural magazine spread aesthetic with numbered project dossiers and expandable layer notes.',
    desktopHighlight: 'Sticky left index rail paired with wide asymmetric 2-column project spreads.',
    phoneHighlight: 'Uncluttered single-column monograph reading flow with compact sticky masthead.',
    component: EditorialMonograph,
  },
  {
    id: 'workbench',
    number: '02',
    name: 'Studio Workbench',
    subtitle: 'Dark Precision Engineering',
    mood: 'Dark',
    typography: 'Inter + JetBrains Mono',
    palette: ['#0B0D11', '#10131A', '#34D399', '#38BDF8'],
    summary:
      'Tool-grade dark UI echoing Upshot, Bloom, and Emotiona with a live master-detail project inspector.',
    desktopHighlight: 'Split master list + sticky architecture inspector panel with instant switching.',
    phoneHighlight: 'Tappable telemetry cards that expand inline with schematic diagrams & layer specs.',
    component: StudioWorkbench,
  },
  {
    id: 'swiss',
    number: '03',
    name: 'Swiss Grid Index',
    subtitle: 'International Typographic Style',
    mood: 'Light',
    typography: 'Space Grotesk + JetBrains Mono',
    palette: ['#FFFFFF', '#111111', '#FF4D00', '#F5F5F5'],
    summary:
      'Bold, zero-ornament typographic confidence with razor-sharp grid rules and an interactive plate preview.',
    desktopHighlight: 'Monumental display masthead, 2-up visual plate, and strict tabular index.',
    phoneHighlight: 'High-contrast stacked typographic rows with instant inline plate expansion.',
    component: SwissGridIndex,
  },
  {
    id: 'bento',
    number: '04',
    name: 'Bento Atelier',
    subtitle: 'Tactile Spatial Cards',
    mood: 'Light',
    typography: 'Plus Jakarta Sans + JetBrains Mono',
    palette: ['#F2F3F5', '#FFFFFF', '#0F172A', '#FEF3C7'],
    summary:
      'Modern Apple/Linear-inspired spatial card mosaic mixing bio, location, craft ethos, and visual project tiles.',
    desktopHighlight: 'Variable-span 12-column Bento grid with quick-inspect modal sheet.',
    phoneHighlight: 'Balanced 2-up meta tiles flowing into tactile single-column project cards & bottom sheet.',
    component: BentoAtelier,
  },
  {
    id: 'blueprint',
    number: '05',
    name: 'Technical Blueprint',
    subtitle: 'Drafting Sheet & Spec Plate',
    mood: 'Dark',
    typography: 'Space Grotesk + JetBrains Mono',
    palette: ['#0A192F', '#081529', '#E6F1FF', '#F59E0B'],
    summary:
      'Nods directly to both software architecture and parametric woodworking (ww-daybed) with title blocks and BOM specs.',
    desktopHighlight: 'Full engineering drawing border, corner title block, and 2-column detail plates.',
    phoneHighlight: 'Clean vertical spec sheet with schematic drawings and subsystem tables.',
    component: TechnicalBlueprint,
  },
  {
    id: 'terminal',
    number: '06',
    name: 'Terminal Dossier',
    subtitle: 'Interactive Phosphor Shell',
    mood: 'Dark',
    typography: 'JetBrains Mono',
    palette: ['#0B0E0C', '#0F1410', '#7EE787', '#F5A623'],
    summary:
      'Restrained, modern command-line portfolio with clickable filter commands, repo tree, README viewer, and clone copy.',
    desktopHighlight: 'Interactive directory tree on the left paired with live README/architecture pane.',
    phoneHighlight: 'Compact shell header with command chips and stacked README dossier.',
    component: TerminalDossier,
  },
  {
    id: 'gallery',
    number: '07',
    name: 'Warm Craft Gallery',
    subtitle: 'Human-Centered Maker Showcase',
    mood: 'Light',
    typography: 'Newsreader + DM Sans + JetBrains Mono',
    palette: ['#FBF9F5', '#F4EFE6', '#234232', '#8C5A3C'],
    summary:
      'Warm, approachable narrative site uniting community platforms (Folkstead, Virtue Crew) with physical craft.',
    desktopHighlight: 'Interactive workshop spotlight switcher above a staggered 2-column gallery.',
    phoneHighlight: 'Breathable personal intro, horizontal pill spotlight, and generous gallery cards.',
    component: WarmCraftGallery,
  },
] as const;

export function getMockupById(id: string | null): MockupDefinition {
  return MOCKUPS.find((m) => m.id === id) ?? MOCKUPS[0]!;
}
