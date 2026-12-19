import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COMMAND_PROJECTS,
  getNextTheme,
  parseCommand,
} from '../../src/lib/commands';
import { GITHUB_PROFILE_URL, RESUME_URL } from '../../src/data/site';

describe('parseCommand', () => {
  it('returns noop for empty or whitespace input', () => {
    expect(parseCommand('', 'phosphor')).toEqual({ type: 'noop' });
    expect(parseCommand('   \t  ', 'slate')).toEqual({ type: 'noop' });
  });

  it('navigates to /projects/<slug>/ for direct project slugs and cat <project>', () => {
    expect(parseCommand('upshot', 'phosphor')).toEqual({
      type: 'navigate',
      url: '/projects/upshot/',
      external: false,
      message: 'navigating to /projects/upshot/',
    });

    expect(parseCommand('cat folkstead', 'phosphor')).toEqual({
      type: 'navigate',
      url: '/projects/folkstead/',
      external: false,
      message: 'navigating to /projects/folkstead/',
    });

    expect(parseCommand('cat ~/pinned/ww-daybed/README.md', 'phosphor')).toEqual({
      type: 'navigate',
      url: '/projects/ww-daybed/',
      external: false,
      message: 'navigating to /projects/ww-daybed/',
    });

    expect(parseCommand('MLE Platform', 'phosphor')).toEqual({
      type: 'navigate',
      url: '/projects/mle/',
      external: false,
      message: 'navigating to /projects/mle/',
    });

    expect(parseCommand('cat homespace', 'phosphor')).toEqual({
      type: 'navigate',
      url: '/projects/homespace/',
      external: false,
      message: 'navigating to /projects/homespace/',
    });

    expect(parseCommand('medspread', 'phosphor')).toEqual({
      type: 'navigate',
      url: '/projects/medspread/',
      external: false,
      message: 'navigating to /projects/medspread/',
    });
  });

  it('returns an error when cat targets an unknown project', () => {
    const res = parseCommand('cat missing-repo', 'phosphor');
    expect(res.type).toBe('error');
    if (res.type === 'error') {
      expect(res.message).toContain('missing-repo');
      expect(res.message).toContain('upshot');
    }
  });

  it('opens project githubUrl and github profile in a new tab via open', () => {
    expect(parseCommand('open upshot', 'phosphor')).toEqual({
      type: 'open',
      url: 'https://github.com/octadecimal/upshot',
      message: 'opening https://github.com/octadecimal/upshot in a new tab',
    });

    expect(parseCommand('open folkstead', 'phosphor')).toEqual({
      type: 'open',
      url: 'https://github.com/folkstead/folkstead',
      message: 'opening https://github.com/folkstead/folkstead in a new tab',
    });

    expect(parseCommand('open chisel', 'phosphor')).toEqual({
      type: 'open',
      url: 'https://github.com/octadecimal/chisel',
      message: 'opening https://github.com/octadecimal/chisel in a new tab',
    });

    expect(parseCommand('open mesh', 'phosphor')).toEqual({
      type: 'open',
      url: 'https://github.com/octadecimal/mesh',
      message: 'opening https://github.com/octadecimal/mesh in a new tab',
    });

    expect(parseCommand('open breeze', 'phosphor')).toEqual({
      type: 'open',
      url: 'https://github.com/octadecimal/breeze',
      message: 'opening https://github.com/octadecimal/breeze in a new tab',
    });

    expect(parseCommand('open github', 'phosphor')).toEqual({
      type: 'open',
      url: GITHUB_PROFILE_URL,
      message: `opening ${GITHUB_PROFILE_URL} in a new tab`,
    });

    const bad = parseCommand('open unknown', 'phosphor');
    expect(bad.type).toBe('error');
  });

  it('prints all 8 project slugs and catalog summary inline for ls and projects', () => {
    for (const cmd of ['ls', 'projects']) {
      const res = parseCommand(cmd, 'phosphor');
      expect(res.type).toBe('status');
      if (res.type === 'status') {
        expect(res.message).toContain('+14 in catalog');
        for (const proj of DEFAULT_COMMAND_PROJECTS) {
          expect(res.message).toContain(proj.id);
        }
      }
    }
  });

  it('handles home, cd, catalog, legacy archive -> /#catalog, about, whoami, man dylan-heyes, and resume', () => {
    for (const cmd of ['home', 'cd', 'cd ~', '..']) {
      expect(parseCommand(cmd, 'phosphor')).toEqual({
        type: 'navigate',
        url: '/',
        external: false,
        message: 'navigating to /',
      });
    }

    for (const cmd of ['catalog', 'cd catalog', 'cd ~/catalog']) {
      expect(parseCommand(cmd, 'phosphor')).toEqual({
        type: 'navigate',
        url: '/#catalog',
        external: false,
        message: 'navigating to /#catalog',
      });
    }

    for (const cmd of ['archive', 'cd archive', 'cd ~/archive']) {
      expect(parseCommand(cmd, 'phosphor')).toEqual({
        type: 'navigate',
        url: '/#catalog',
        external: false,
        message: 'archive merged into unified catalog — navigating to /#catalog',
      });
    }

    for (const cmd of ['about', 'whoami', 'man dylan-heyes']) {
      expect(parseCommand(cmd, 'phosphor')).toEqual({
        type: 'navigate',
        url: '/about/',
        external: false,
        message: 'navigating to /about/',
      });
    }

    expect(parseCommand('resume', 'phosphor')).toEqual({
      type: 'navigate',
      url: RESUME_URL,
      external: true,
      message: `navigating to ${RESUME_URL}`,
    });
  });

  it('cycles, sets, and rejects themes cleanly', () => {
    expect(getNextTheme('phosphor')).toBe('slate');
    expect(getNextTheme('slate')).toBe('paper');
    expect(getNextTheme('paper')).toBe('phosphor');

    expect(parseCommand('theme', 'phosphor')).toEqual({
      type: 'theme',
      theme: 'slate',
      message: 'theme switched to slate',
    });
    expect(parseCommand('theme', 'slate')).toEqual({
      type: 'theme',
      theme: 'paper',
      message: 'theme switched to paper',
    });
    expect(parseCommand('theme', 'paper')).toEqual({
      type: 'theme',
      theme: 'phosphor',
      message: 'theme switched to phosphor',
    });

    expect(parseCommand('theme paper', 'phosphor')).toEqual({
      type: 'theme',
      theme: 'paper',
      message: 'theme set to paper',
    });

    const invalid = parseCommand('theme neon', 'phosphor');
    expect(invalid.type).toBe('error');
    if (invalid.type === 'error') {
      expect(invalid.message).toContain('phosphor');
      expect(invalid.message).toContain('slate');
      expect(invalid.message).toContain('paper');
    }
  });

  it('prints help for help/? and returns an error for unknown commands', () => {
    for (const cmd of ['help', '?']) {
      const res = parseCommand(cmd, 'phosphor');
      expect(res.type).toBe('status');
      if (res.type === 'status') {
        expect(res.message).toContain('commands:');
        expect(res.message).toContain('catalog');
        expect(res.message).not.toContain('archive');
        expect(res.message).toContain('theme');
      }
    }

    const unknown = parseCommand('sudo rm -rf /', 'phosphor');
    expect(unknown.type).toBe('error');
    if (unknown.type === 'error') {
      expect(unknown.message).toContain('command not found');
      expect(unknown.message).toContain('help');
    }
  });
});
