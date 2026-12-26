import type { ReactNode } from 'react';

interface ChromeBadgeProps {
  side: 'left' | 'right';
  topClass: string;
  sizeClass?: string;
  delay?: number;
  duration?: number;
  children: ReactNode;
}

function ChromeDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-main`} x1="12%" y1="6%" x2="88%" y2="94%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="22%" stopColor="#B4B8C4" />
        <stop offset="44%" stopColor="#262830" />
        <stop offset="62%" stopColor="#E9ECF2" />
        <stop offset="82%" stopColor="#565B68" />
        <stop offset="100%" stopColor="#C8CCD6" />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="50%" stopColor="#6D7280" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#E5E8EF" stopOpacity="0.9" />
      </linearGradient>
      <radialGradient id={`${id}-spec`} cx="32%" cy="26%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
        <stop offset="35%" stopColor="#9DA2B0" stopOpacity="0.72" />
        <stop offset="72%" stopColor="#1E2027" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#7C8190" stopOpacity="0.88" />
      </radialGradient>
    </defs>
  );
}

function ChromeFloating({
  side,
  topClass,
  sizeClass = 'w-20 h-20 xl:w-24 xl:h-24',
  delay = 0,
  duration = 9,
  children,
}: ChromeBadgeProps) {
  const posClass =
    side === 'left'
      ? 'left-4 2xl:left-[calc(50%-690px)]'
      : 'right-4 2xl:right-[calc(50%-690px)]';

  return (
    <div
      aria-hidden="true"
      style={{
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
      }}
      className={`chrome-float pointer-events-none absolute ${topClass} ${posClass} ${sizeClass} hidden min-[1340px]:flex items-center justify-center select-none opacity-80 drop-shadow-[0_14px_30px_rgba(0,0,0,0.6)]`}
    >
      {children}
    </div>
  );
}

export type ChromeSectionTheme = 'projects' | 'achievements' | 'stack' | 'contact';

export function SectionChromeIcons({ theme }: { theme: ChromeSectionTheme }) {
  if (theme === 'projects') {
    return (
      <>
        {/* Left: Chrome orbital ring (physics / Gargantua) */}
        <ChromeFloating side="left" topClass="top-24" delay={0} duration={10}>
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
            <ChromeDefs id="cp-ring" />
            <ellipse
              cx="60"
              cy="60"
              rx="48"
              ry="16"
              transform="rotate(-22 60 60)"
              stroke="url(#cp-ring-main)"
              strokeWidth="9"
            />
            <circle cx="60" cy="60" r="21" fill="url(#cp-ring-spec)" stroke="url(#cp-ring-edge)" strokeWidth="1.2" />
            <ellipse
              cx="60"
              cy="60"
              rx="48"
              ry="16"
              transform="rotate(-22 60 60)"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.1"
              strokeDasharray="36 160"
            />
          </svg>
        </ChromeFloating>

        {/* Right: Chrome geometric shield (Grail OS / security) */}
        <ChromeFloating side="right" topClass="bottom-28" delay={-3.2} duration={11}>
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
            <ChromeDefs id="cp-shield" />
            <path
              d="M60 12 L100 28 V58 C100 84 82 100 60 110 C38 100 20 84 20 58 V28 L60 12 Z"
              fill="url(#cp-shield-main)"
              stroke="url(#cp-shield-edge)"
              strokeWidth="1.6"
            />
            <path
              d="M60 22 L90 34 V57 C90 77 76 90 60 98 C44 90 30 77 30 57 V34 L60 22 Z"
              fill="#0B0B0F"
              fillOpacity="0.58"
              stroke="url(#cp-shield-edge)"
              strokeWidth="0.9"
            />
            <path d="M60 22 V98" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
          </svg>
        </ChromeFloating>
      </>
    );
  }

  if (theme === 'achievements') {
    return (
      <>
        {/* Left: Chrome 4-point faceted star */}
        <ChromeFloating side="left" topClass="top-20" sizeClass="w-18 h-18 xl:w-22 xl:h-22" delay={-1.4} duration={9.5}>
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
            <ChromeDefs id="ca-star" />
            <path
              d="M60 10 L72 48 L110 60 L72 72 L60 110 L48 72 L10 60 L48 48 Z"
              fill="url(#ca-star-main)"
              stroke="url(#ca-star-edge)"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <circle cx="60" cy="60" r="8" fill="#FFFFFF" fillOpacity="0.7" />
            <path d="M60 10 L60 110 M10 60 L110 60" stroke="#070709" strokeOpacity="0.32" strokeWidth="0.9" />
          </svg>
        </ChromeFloating>

        {/* Right: Chrome double-faceted prism / trophy diamond */}
        <ChromeFloating side="right" topClass="top-28" sizeClass="w-18 h-18 xl:w-20 xl:h-20" delay={-4.6} duration={10.5}>
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
            <ChromeDefs id="ca-prism" />
            <polygon
              points="60,12 102,52 60,108 18,52"
              fill="url(#ca-prism-main)"
              stroke="url(#ca-prism-edge)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <polygon
              points="60,12 78,52 60,108 42,52"
              fill="#FFFFFF"
              fillOpacity="0.16"
            />
            <line x1="18" y1="52" x2="102" y2="52" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
          </svg>
        </ChromeFloating>
      </>
    );
  }

  if (theme === 'stack') {
    return (
      <>
        {/* Left: Chrome isometric cube (systems & architecture) */}
        <ChromeFloating side="left" topClass="top-32" delay={-2.1} duration={11.5}>
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
            <ChromeDefs id="cs-cube" />
            <polygon points="60,16 100,39 60,62 20,39" fill="url(#cs-cube-spec)" stroke="url(#cs-cube-edge)" strokeWidth="1.3" />
            <polygon points="20,39 60,62 60,106 20,83" fill="#2A2D36" stroke="url(#cs-cube-edge)" strokeWidth="1.2" />
            <polygon points="100,39 60,62 60,106 100,83" fill="url(#cs-cube-main)" stroke="url(#cs-cube-edge)" strokeWidth="1.2" />
          </svg>
        </ChromeFloating>

        {/* Right: Chrome atom / neural lattice */}
        <ChromeFloating side="right" topClass="bottom-28" delay={-5.2} duration={10}>
          <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
            <ChromeDefs id="cs-atom" />
            <ellipse cx="60" cy="60" rx="46" ry="18" stroke="url(#cs-atom-main)" strokeWidth="4" />
            <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(60 60 60)" stroke="url(#cs-atom-main)" strokeWidth="4" />
            <ellipse cx="60" cy="60" rx="46" ry="18" transform="rotate(-60 60 60)" stroke="url(#cs-atom-main)" strokeWidth="4" />
            <circle cx="60" cy="60" r="10" fill="url(#cs-atom-spec)" />
          </svg>
        </ChromeFloating>
      </>
    );
  }

  return (
    <>
      {/* Left: Chrome concentric signal arcs */}
      <ChromeFloating side="left" topClass="top-24" sizeClass="w-18 h-18 xl:w-20 xl:h-20" delay={-0.9} duration={10}>
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
          <ChromeDefs id="cc-wave" />
          <circle cx="60" cy="60" r="42" stroke="url(#cc-wave-main)" strokeWidth="3.5" strokeDasharray="110 60" strokeLinecap="round" />
          <circle cx="60" cy="60" r="27" stroke="url(#cc-wave-main)" strokeWidth="3.2" strokeDasharray="80 46" strokeLinecap="round" />
          <circle cx="60" cy="60" r="9" fill="url(#cc-wave-spec)" />
        </svg>
      </ChromeFloating>

      {/* Right: Chrome sleek metallic send plane / chevron */}
      <ChromeFloating side="right" topClass="bottom-20" sizeClass="w-18 h-18 xl:w-20 xl:h-20" delay={-3.8} duration={9}>
        <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
          <ChromeDefs id="cc-plane" />
          <path
            d="M104 22 L18 58 L54 70 L66 104 L104 22 Z"
            fill="url(#cc-plane-main)"
            stroke="url(#cc-plane-edge)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M104 22 L54 70" stroke="#0B0B0F" strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
      </ChromeFloating>
    </>
  );
}
