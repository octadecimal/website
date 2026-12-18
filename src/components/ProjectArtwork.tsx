import type { ProjectId } from '../data/profile';

export type ArtworkTone = 'light' | 'dark' | 'blueprint' | 'warm' | 'terminal';

interface ProjectArtworkProps {
  readonly projectId: ProjectId;
  readonly tone?: ArtworkTone;
  readonly className?: string;
}

interface Palette {
  bg: string;
  surface: string;
  stroke: string;
  muted: string;
  ink: string;
  accent: string;
  accentSoft: string;
}

function getPalette(tone: ArtworkTone, projectId: ProjectId): Palette {
  const accentByProject: Record<ProjectId, string> = {
    folkstead: '#2f6f4e',
    upshot: '#d97706',
    emotiona: '#8b5cf6',
    bloom: '#e11d48',
    'virtue-crew': '#0284c7',
    'ww-daybed': '#b45309',
  };

  if (tone === 'blueprint') {
    return {
      bg: '#081529',
      surface: '#0e2240',
      stroke: 'rgba(147, 197, 253, 0.35)',
      muted: 'rgba(191, 219, 254, 0.55)',
      ink: '#e6f1ff',
      accent: '#f59e0b',
      accentSoft: 'rgba(245, 158, 11, 0.18)',
    };
  }
  if (tone === 'terminal') {
    return {
      bg: '#0b0f0c',
      surface: '#121814',
      stroke: 'rgba(126, 231, 135, 0.25)',
      muted: 'rgba(167, 243, 208, 0.55)',
      ink: '#d9f99d',
      accent: '#f5a623',
      accentSoft: 'rgba(245, 166, 35, 0.16)',
    };
  }
  if (tone === 'dark') {
    const accent = accentByProject[projectId];
    return {
      bg: '#0e1117',
      surface: '#161b24',
      stroke: 'rgba(148, 163, 184, 0.22)',
      muted: '#94a3b8',
      ink: '#f1f5f9',
      accent,
      accentSoft: `${accent}26`,
    };
  }
  if (tone === 'warm') {
    const accent = accentByProject[projectId];
    return {
      bg: '#f2ece1',
      surface: '#fbf9f5',
      stroke: 'rgba(41, 37, 36, 0.16)',
      muted: '#78716c',
      ink: '#1c1917',
      accent,
      accentSoft: `${accent}1f`,
    };
  }
  const accent = accentByProject[projectId];
  return {
    bg: '#f8fafc',
    surface: '#ffffff',
    stroke: 'rgba(15, 23, 42, 0.14)',
    muted: '#64748b',
    ink: '#0f172a',
    accent,
    accentSoft: `${accent}1c`,
  };
}

export function ProjectArtwork({
  projectId,
  tone = 'light',
  className = 'w-full h-full',
}: ProjectArtworkProps) {
  const p = getPalette(tone, projectId);

  switch (projectId) {
    case 'folkstead':
      return (
        <svg viewBox="0 0 360 200" fill="none" className={className} aria-hidden="true">
          <rect width="360" height="200" fill={p.bg} />
          {/* Left community rail */}
          <rect x="16" y="16" width="54" height="168" rx="10" fill={p.surface} stroke={p.stroke} />
          <circle cx="43" cy="44" r="12" fill={p.accent} />
          <circle cx="43" cy="80" r="12" fill={p.accentSoft} stroke={p.accent} strokeWidth="1.5" />
          <circle cx="43" cy="116" r="12" fill={p.bg} stroke={p.stroke} />
          <circle cx="43" cy="152" r="12" fill={p.bg} stroke={p.stroke} />
          {/* Main community meetup card */}
          <rect x="82" y="16" width="166" height="104" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="94" y="28" width="58" height="14" rx="7" fill={p.accentSoft} />
          <rect x="102" y="33" width="42" height="4" rx="2" fill={p.accent} />
          <rect x="94" y="52" width="128" height="9" rx="4" fill={p.ink} fillOpacity="0.85" />
          <rect x="94" y="68" width="98" height="6" rx="3" fill={p.muted} fillOpacity="0.55" />
          {/* Avatar cluster */}
          <circle cx="104" cy="98" r="9" fill={p.accent} />
          <circle cx="118" cy="98" r="9" fill={p.ink} fillOpacity="0.7" stroke={p.surface} strokeWidth="2" />
          <circle cx="132" cy="98" r="9" fill={p.muted} stroke={p.surface} strokeWidth="2" />
          <rect x="150" y="93" width="46" height="10" rx="5" fill={p.bg} stroke={p.stroke} />
          {/* Conversation thread */}
          <rect x="82" y="130" width="166" height="54" rx="10" fill={p.surface} stroke={p.stroke} />
          <circle cx="102" cy="157" r="10" fill={p.accentSoft} stroke={p.accent} />
          <rect x="120" y="147" width="104" height="7" rx="3.5" fill={p.ink} fillOpacity="0.75" />
          <rect x="120" y="160" width="76" height="6" rx="3" fill={p.muted} fillOpacity="0.5" />
          {/* Right location & RSVP column */}
          <rect x="260" y="16" width="84" height="168" rx="10" fill={p.surface} stroke={p.stroke} />
          <path d="M276 56 L302 36 L328 56 V84 H276 Z" fill={p.accentSoft} stroke={p.accent} strokeWidth="1.5" />
          <circle cx="302" cy="64" r="5" fill={p.accent} />
          <rect x="274" y="102" width="56" height="7" rx="3.5" fill={p.ink} fillOpacity="0.8" />
          <rect x="274" y="116" width="42" height="5" rx="2.5" fill={p.muted} fillOpacity="0.55" />
          <rect x="274" y="148" width="56" height="22" rx="6" fill={p.accent} />
        </svg>
      );

    case 'upshot':
      return (
        <svg viewBox="0 0 360 200" fill="none" className={className} aria-hidden="true">
          <rect width="360" height="200" fill={p.bg} />
          {/* Top telemetry strip */}
          <rect x="16" y="16" width="328" height="32" rx="8" fill={p.surface} stroke={p.stroke} />
          <circle cx="32" cy="32" r="4" fill={p.accent} />
          <rect x="44" y="29" width="58" height="6" rx="3" fill={p.ink} fillOpacity="0.8" />
          {/* Three capacity gauges */}
          <rect x="148" y="26" width="54" height="12" rx="4" fill={p.bg} stroke={p.stroke} />
          <rect x="150" y="28" width="38" height="8" rx="2.5" fill={p.accent} />
          <rect x="210" y="26" width="54" height="12" rx="4" fill={p.bg} stroke={p.stroke} />
          <rect x="212" y="28" width="44" height="8" rx="2.5" fill="#10b981" />
          <rect x="272" y="26" width="58" height="12" rx="4" fill={p.bg} stroke={p.stroke} />
          <rect x="274" y="28" width="30" height="8" rx="2.5" fill="#38bdf8" />
          {/* Parallel timeline lanes */}
          <rect x="16" y="60" width="218" height="124" rx="10" fill={p.surface} stroke={p.stroke} />
          <line x1="28" y1="88" x2="222" y2="88" stroke={p.stroke} strokeDasharray="3 3" />
          <line x1="28" y1="122" x2="222" y2="122" stroke={p.stroke} strokeDasharray="3 3" />
          <line x1="28" y1="156" x2="222" y2="156" stroke={p.stroke} strokeDasharray="3 3" />
          <rect x="34" y="76" width="84" height="22" rx="6" fill={p.accentSoft} stroke={p.accent} strokeWidth="1.5" />
          <rect x="128" y="76" width="76" height="22" rx="6" fill={p.bg} stroke={p.stroke} />
          <rect x="64" y="110" width="112" height="22" rx="6" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="1.5" />
          <rect x="44" y="144" width="66" height="22" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="122" y="144" width="86" height="22" rx="6" fill={p.accentSoft} stroke={p.accent} strokeWidth="1.5" />
          {/* Sticky Routing Inspector */}
          <rect x="246" y="60" width="98" height="124" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="258" y="74" width="52" height="7" rx="3.5" fill={p.ink} fillOpacity="0.85" />
          <rect x="258" y="92" width="74" height="24" rx="6" fill={p.bg} stroke={p.stroke} />
          <rect x="266" y="101" width="44" height="6" rx="3" fill={p.accent} />
          <rect x="258" y="124" width="74" height="24" rx="6" fill={p.bg} stroke={p.stroke} />
          <rect x="266" y="133" width="54" height="6" rx="3" fill="#10b981" />
          <rect x="258" y="158" width="74" height="14" rx="4" fill={p.accent} />
        </svg>
      );

    case 'emotiona':
      return (
        <svg viewBox="0 0 360 200" fill="none" className={className} aria-hidden="true">
          <rect width="360" height="200" fill={p.bg} />
          {/* Distribution curve card */}
          <rect x="16" y="16" width="212" height="114" rx="10" fill={p.surface} stroke={p.stroke} />
          {/* Axes */}
          <line x1="34" y1="110" x2="212" y2="110" stroke={p.stroke} />
          <line x1="34" y1="34" x2="34" y2="110" stroke={p.stroke} />
          {/* Histogram bars */}
          <rect x="44" y="92" width="12" height="18" rx="2" fill={p.accentSoft} />
          <rect x="62" y="74" width="12" height="36" rx="2" fill={p.accentSoft} />
          <rect x="80" y="54" width="12" height="56" rx="2" fill={p.accent} fillOpacity="0.7" />
          <rect x="98" y="42" width="12" height="68" rx="2" fill={p.accent} />
          <rect x="116" y="58" width="12" height="52" rx="2" fill={p.accent} fillOpacity="0.75" />
          <rect x="134" y="72" width="12" height="38" rx="2" fill={p.accentSoft} />
          <rect x="152" y="84" width="12" height="26" rx="2" fill={p.accentSoft} />
          <rect x="170" y="94" width="12" height="16" rx="2" fill={p.accentSoft} />
          <rect x="188" y="100" width="12" height="10" rx="2" fill={p.accentSoft} />
          {/* Smooth density curve */}
          <path
            d="M36 106 C64 102, 82 38, 104 38 C126 38, 146 86, 206 104"
            stroke={p.ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Bottom metrics strip */}
          <rect x="16" y="140" width="212" height="44" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="30" y="152" width="44" height="6" rx="3" fill={p.muted} fillOpacity="0.6" />
          <rect x="30" y="164" width="52" height="9" rx="3" fill={p.ink} />
          <rect x="102" y="152" width="44" height="6" rx="3" fill={p.muted} fillOpacity="0.6" />
          <rect x="102" y="164" width="44" height="9" rx="3" fill={p.accent} />
          <rect x="168" y="152" width="42" height="6" rx="3" fill={p.muted} fillOpacity="0.6" />
          <rect x="168" y="164" width="38" height="9" rx="3" fill={p.ink} />
          {/* 5x3 Reel matrix */}
          <rect x="240" y="16" width="104" height="168" rx="10" fill={p.surface} stroke={p.stroke} />
          {[0, 1, 2].map((col) =>
            [0, 1, 2, 3].map((row) => {
              const highlight = (col === 1 && row === 1) || (col === 0 && row === 2) || (col === 2 && row === 1);
              return (
                <rect
                  key={`${col}-${row}`}
                  x={252 + col * 28}
                  y={32 + row * 34}
                  width="22"
                  height="26"
                  rx="5"
                  fill={highlight ? p.accentSoft : p.bg}
                  stroke={highlight ? p.accent : p.stroke}
                  strokeWidth={highlight ? 1.5 : 1}
                />
              );
            }),
          )}
        </svg>
      );

    case 'bloom':
      return (
        <svg viewBox="0 0 360 200" fill="none" className={className} aria-hidden="true">
          <rect width="360" height="200" fill={p.bg} />
          {/* Three architectural pillars: Studio -> Trusted -> Runtime */}
          {/* Pillar 1: Studio */}
          <rect x="18" y="26" width="96" height="148" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="30" y="40" width="44" height="12" rx="6" fill={p.accentSoft} />
          <rect x="38" y="44" width="28" height="4" rx="2" fill={p.accent} />
          <rect x="30" y="64" width="72" height="50" rx="6" fill={p.bg} stroke={p.stroke} />
          <circle cx="52" cy="89" r="10" fill={p.accent} fillOpacity="0.75" />
          <rect x="68" y="80" width="24" height="18" rx="3" stroke={p.ink} strokeOpacity="0.7" />
          <rect x="30" y="126" width="72" height="8" rx="4" fill={p.ink} fillOpacity="0.75" />
          <rect x="30" y="142" width="54" height="6" rx="3" fill={p.muted} fillOpacity="0.6" />
          {/* Connector 1 */}
          <path d="M114 100 H132" stroke={p.accent} strokeWidth="2" strokeDasharray="3 3" />
          <polygon points="132,96 138,100 132,104" fill={p.accent} />
          {/* Pillar 2: Trusted Rust Core */}
          <rect x="140" y="26" width="84" height="148" rx="10" fill={p.surface} stroke={p.accent} strokeWidth="1.5" />
          <polygon
            points="182,56 206,70 206,98 182,112 158,98 158,70"
            fill={p.accentSoft}
            stroke={p.accent}
            strokeWidth="1.75"
          />
          <circle cx="182" cy="84" r="7" fill={p.accent} />
          <rect x="154" y="126" width="56" height="8" rx="4" fill={p.ink} fillOpacity="0.85" />
          <rect x="160" y="142" width="44" height="6" rx="3" fill={p.muted} fillOpacity="0.6" />
          {/* Connector 2 */}
          <path d="M224 100 H242" stroke={p.ink} strokeOpacity="0.6" strokeWidth="2" />
          <polygon points="242,96 248,100 242,104" fill={p.ink} fillOpacity="0.6" />
          {/* Pillar 3: Authoritative Runtime */}
          <rect x="250" y="26" width="92" height="148" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="262" y="42" width="68" height="20" rx="5" fill={p.bg} stroke={p.stroke} />
          <circle cx="272" cy="52" r="3" fill="#10b981" />
          <rect x="281" y="49" width="38" height="6" rx="3" fill={p.ink} fillOpacity="0.7" />
          <rect x="262" y="72" width="68" height="20" rx="5" fill={p.bg} stroke={p.stroke} />
          <circle cx="272" cy="82" r="3" fill="#10b981" />
          <rect x="281" y="79" width="32" height="6" rx="3" fill={p.ink} fillOpacity="0.7" />
          <rect x="262" y="102" width="68" height="20" rx="5" fill={p.bg} stroke={p.stroke} />
          <circle cx="272" cy="112" r="3" fill="#10b981" />
          <rect x="281" y="109" width="40" height="6" rx="3" fill={p.ink} fillOpacity="0.7" />
          <rect x="262" y="140" width="68" height="18" rx="5" fill={p.accentSoft} />
        </svg>
      );

    case 'virtue-crew':
      return (
        <svg viewBox="0 0 360 200" fill="none" className={className} aria-hidden="true">
          <rect width="360" height="200" fill={p.bg} />
          {/* Availability grid */}
          <rect x="16" y="16" width="204" height="168" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="30" y="30" width="76" height="8" rx="4" fill={p.ink} fillOpacity="0.85" />
          <rect x="156" y="28" width="50" height="14" rx="7" fill={p.accentSoft} />
          {[0, 1, 2, 3, 4].map((col) =>
            [0, 1, 2, 3].map((row) => {
              const overlap = (col === 2 && (row === 1 || row === 2)) || (col === 3 && row === 2);
              const partial = (col === 1 && row === 1) || (col === 4 && row === 0) || (col === 2 && row === 0);
              return (
                <rect
                  key={`${col}-${row}`}
                  x={30 + col * 36}
                  y={54 + row * 30}
                  width="30"
                  height="22"
                  rx="5"
                  fill={overlap ? p.accent : partial ? p.accentSoft : p.bg}
                  stroke={overlap ? p.accent : p.stroke}
                />
              );
            }),
          )}
          {/* Crew chat panel */}
          <rect x="232" y="16" width="112" height="168" rx="10" fill={p.surface} stroke={p.stroke} />
          <rect x="244" y="30" width="56" height="7" rx="3.5" fill={p.ink} fillOpacity="0.8" />
          <rect x="244" y="50" width="82" height="26" rx="8" fill={p.bg} stroke={p.stroke} />
          <rect x="252" y="59" width="58" height="5" rx="2.5" fill={p.muted} />
          <rect x="256" y="86" width="76" height="28" rx="8" fill={p.accent} />
          <rect x="266" y="96" width="54" height="5" rx="2.5" fill="#ffffff" fillOpacity="0.9" />
          <rect x="244" y="124" width="84" height="26" rx="8" fill={p.bg} stroke={p.stroke} />
          <rect x="252" y="133" width="60" height="5" rx="2.5" fill={p.muted} />
          <rect x="244" y="160" width="88" height="14" rx="7" fill={p.bg} stroke={p.stroke} />
        </svg>
      );

    case 'ww-daybed':
      return (
        <svg viewBox="0 0 360 200" fill="none" className={className} aria-hidden="true">
          <rect width="360" height="200" fill={p.bg} />
          {/* Dimension guidelines */}
          <line x1="28" y1="168" x2="224" y2="168" stroke={p.accent} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="28" y1="163" x2="28" y2="173" stroke={p.accent} strokeWidth="1.2" />
          <line x1="224" y1="163" x2="224" y2="173" stroke={p.accent} strokeWidth="1.2" />
          {/* Isometric 3-module daybed framing + deck */}
          {/* Left raised landing */}
          <polygon
            points="36,112 84,88 118,104 70,128"
            fill={p.accentSoft}
            stroke={p.accent}
            strokeWidth="1.6"
          />
          <polygon
            points="36,112 70,128 70,152 36,136"
            fill={p.surface}
            stroke={p.ink}
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          {/* Central cushioned deck */}
          <polygon
            points="70,128 156,84 198,104 112,148"
            fill={p.surface}
            stroke={p.ink}
            strokeWidth="1.6"
          />
          <polygon
            points="70,128 112,148 112,160 70,140"
            fill={p.bg}
            stroke={p.ink}
            strokeOpacity="0.7"
            strokeWidth="1.4"
          />
          <polygon
            points="112,148 198,104 198,118 112,160"
            fill={p.accentSoft}
            stroke={p.ink}
            strokeOpacity="0.7"
            strokeWidth="1.4"
          />
          {/* Right lower wing */}
          <polygon
            points="160,124 206,100 230,112 184,136"
            fill={p.accentSoft}
            stroke={p.accent}
            strokeWidth="1.6"
          />
          <polygon
            points="184,136 230,112 230,126 184,150"
            fill={p.surface}
            stroke={p.ink}
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          {/* Cut list table on right */}
          <rect x="246" y="20" width="98" height="160" rx="8" fill={p.surface} stroke={p.stroke} />
          <rect x="258" y="34" width="56" height="7" rx="3" fill={p.ink} fillOpacity="0.85" />
          {[0, 1, 2, 3, 4].map((row) => (
            <g key={row}>
              <rect x="258" y={54 + row * 22} width="46" height="6" rx="2.5" fill={p.muted} fillOpacity="0.65" />
              <rect x="312" y={54 + row * 22} width="20" height="6" rx="2.5" fill={p.accent} fillOpacity="0.85" />
              <line x1="258" y1={68 + row * 22} x2="332" y2={68 + row * 22} stroke={p.stroke} />
            </g>
          ))}
        </svg>
      );
  }
}
