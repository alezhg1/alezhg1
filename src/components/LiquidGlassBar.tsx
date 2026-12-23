import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';

export interface LiquidGlassBarItem<T extends string> {
  id: T;
  label: string;
}

export interface LiquidGlassBarProps<T extends string> {
  items: Array<LiquidGlassBarItem<T>>;
  activeId?: T | null;
  onSelect: (id: T) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Clean unified top navigation bar with a subtle damped-spring sliding droplet
 * indicator that follows the cursor smoothly and rests on the active section.
 * Sleeps completely when idle for zero background CPU/GPU cost.
 */
export function LiquidGlassBar<T extends string>({
  items,
  activeId = null,
  onSelect,
  className = '',
  ariaLabel = 'Основная навигация',
}: LiquidGlassBarProps<T>) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dropletRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafRef = useRef<number>(0);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const activeIndex = activeId ? items.findIndex((item) => item.id === activeId) : -1;

  const physRef = useRef({
    x: 0,
    w: 0,
    vx: 0,
    vw: 0,
    tx: 0,
    tw: 0,
    opacity: 0,
    tOpacity: 0,
    vOpacity: 0,
    initialized: false,
  });

  const applyStyles = () => {
    const droplet = dropletRef.current;
    if (!droplet) return;
    const s = physRef.current;
    const stretchX = Math.min(0.12, Math.abs(s.vx) * 0.00014);
    const stretchY = Math.min(0.06, Math.abs(s.vx) * 0.00007);
    droplet.style.width = `${Math.max(0, s.w).toFixed(2)}px`;
    droplet.style.opacity = Math.max(0, Math.min(1, s.opacity)).toFixed(3);
    droplet.style.transform = `translate3d(${s.x.toFixed(2)}px, -50%, 0) scale(${(1 + stretchX).toFixed(4)}, ${(1 - stretchY).toFixed(4)})`;
  };

  const ensureLoop = () => {
    if (rafRef.current) return;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = physRef.current;

      s.vx += ((s.tx - s.x) * 230 - s.vx * 22) * dt;
      s.x += s.vx * dt;

      s.vw += ((s.tw - s.w) * 250 - s.vw * 23) * dt;
      s.w += s.vw * dt;

      s.vOpacity += ((s.tOpacity - s.opacity) * 220 - s.vOpacity * 22) * dt;
      s.opacity += s.vOpacity * dt;

      applyStyles();

      const settled =
        Math.abs(s.tx - s.x) < 0.15 &&
        Math.abs(s.tw - s.w) < 0.15 &&
        Math.abs(s.vx) < 0.4 &&
        Math.abs(s.vw) < 0.4 &&
        Math.abs(s.tOpacity - s.opacity) < 0.005 &&
        Math.abs(s.vOpacity) < 0.01;

      if (settled) {
        s.x = s.tx;
        s.w = s.tw;
        s.vx = 0;
        s.vw = 0;
        s.opacity = s.tOpacity;
        s.vOpacity = 0;
        applyStyles();
        rafRef.current = 0;
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const targetItemIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;

  const syncTarget = (instant = false) => {
    const track = trackRef.current;
    const s = physRef.current;
    if (!track) return;

    if (targetItemIndex < 0) {
      s.tOpacity = 0;
      ensureLoop();
      return;
    }

    const btn = itemRefs.current[targetItemIndex];
    if (!btn) return;

    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const relX = btnRect.left - trackRect.left;
    const relW = btnRect.width;

    s.tx = relX;
    s.tw = relW;
    s.tOpacity = 1;

    if (instant || !s.initialized) {
      s.x = relX;
      s.w = relW;
      s.vx = 0;
      s.vw = 0;
      s.initialized = true;
      s.opacity = activeIndex >= 0 ? 1 : 0;
      applyStyles();
      if (activeIndex < 0) ensureLoop();
    } else {
      ensureLoop();
    }
  };

  useLayoutEffect(() => {
    syncTarget(!physRef.current.initialized && activeIndex >= 0);
  }, [targetItemIndex, activeIndex, items.length]);

  useEffect(() => {
    const onResize = () => syncTarget(true);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetItemIndex, activeIndex]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    let nearestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < items.length; i++) {
      const btn = itemRefs.current[i];
      if (!btn) continue;
      const bRect = btn.getBoundingClientRect();
      const center = bRect.left + bRect.width / 2;
      const dist = Math.abs(e.clientX - center);
      if (dist < bestDist) {
        bestDist = dist;
        nearestIdx = i;
      }
    }
    if (hoveredIndex !== nearestIdx) {
      setHoveredIndex(nearestIdx);
    }
  };

  return (
    <div
      ref={trackRef}
      role="navigation"
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setHoveredIndex(null);
        if (activeIndex < 0) {
          physRef.current.tOpacity = 0;
          ensureLoop();
        }
      }}
      className={`liquid-glass-bar p-1 ${className}`}
    >
      <div
        ref={dropletRef}
        aria-hidden="true"
        className="liquid-glass-droplet h-[calc(100%-8px)]"
      />

      <div className="relative z-10 flex items-center">
        {items.map((item, idx) => {
          const isHighlighted = targetItemIndex === idx;
          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelect(item.id)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className={`relative z-10 rounded-full px-3.5 py-2 font-display text-[10px] font-medium tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none sm:px-5 sm:py-2 ${
                isHighlighted ? 'text-white' : 'text-[#9e9eaa] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
