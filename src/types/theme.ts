import type { ArtworkTone } from '../components/ProjectArtwork';

export type TerminalThemeId = 'phosphor' | 'slate' | 'paper';

export interface TerminalTheme {
  readonly id: TerminalThemeId;
  readonly label: string;
  readonly artworkTone: ArtworkTone;
  readonly vars: {
    readonly bg: string;
    readonly surface: string;
    readonly surfaceAlt: string;
    readonly surfaceHover: string;
    readonly border: string;
    readonly borderStrong: string;
    readonly text: string;
    readonly textStrong: string;
    readonly muted: string;
    readonly dim: string;
    readonly primary: string;
    readonly primaryFg: string;
    readonly accent: string;
    readonly accentSoft: string;
    readonly primarySoft: string;
  };
}

export const TERMINAL_THEMES: Record<TerminalThemeId, TerminalTheme> = {
  phosphor: {
    id: 'phosphor',
    label: 'phosphor',
    artworkTone: 'terminal',
    vars: {
      bg: '#090C0A',
      surface: '#0E1310',
      surfaceAlt: '#131A15',
      surfaceHover: '#17201A',
      border: '#223025',
      borderStrong: '#334838',
      text: '#D4E6D6',
      textStrong: '#F3FAF4',
      muted: '#9AB39E',
      dim: '#627A67',
      primary: '#7EE787',
      primaryFg: '#08100A',
      accent: '#F5A623',
      accentSoft: 'rgba(245, 166, 35, 0.14)',
      primarySoft: 'rgba(126, 231, 135, 0.13)',
    },
  },
  slate: {
    id: 'slate',
    label: 'slate',
    artworkTone: 'dark',
    vars: {
      bg: '#080B10',
      surface: '#0E131B',
      surfaceAlt: '#141B26',
      surfaceHover: '#1A2332',
      border: '#1F2A3B',
      borderStrong: '#33445E',
      text: '#D7E2F0',
      textStrong: '#F8FAFC',
      muted: '#94A6BE',
      dim: '#60738D',
      primary: '#38BDF8',
      primaryFg: '#06111B',
      accent: '#C084FC',
      accentSoft: 'rgba(192, 132, 252, 0.14)',
      primarySoft: 'rgba(56, 189, 248, 0.14)',
    },
  },
  paper: {
    id: 'paper',
    label: 'paper',
    artworkTone: 'warm',
    vars: {
      bg: '#F2EFE8',
      surface: '#FAF8F3',
      surfaceAlt: '#EFEBE1',
      surfaceHover: '#E7E2D5',
      border: '#D8D1C3',
      borderStrong: '#B9B09E',
      text: '#2B2823',
      textStrong: '#14120F',
      muted: '#615A50',
      dim: '#877E71',
      primary: '#1E5B3A',
      primaryFg: '#FAF8F3',
      accent: '#B45309',
      accentSoft: 'rgba(180, 83, 9, 0.11)',
      primarySoft: 'rgba(30, 91, 58, 0.1)',
    },
  },
};

export const THEME_ORDER: readonly TerminalThemeId[] = ['phosphor', 'slate', 'paper'];
