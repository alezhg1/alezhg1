import { useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface LiquidGlassBarItem<T extends string> {
  id: T;
  label: string;
  href?: string;
}

export interface LiquidGlassBarProps<T extends string> {
  items: Array<LiquidGlassBarItem<T>>;
  activeId?: T | null;
  onSelect: (id: T) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Clean minimal monochrome navigation capsule with a flat sliding highlight pill.
 */
export function LiquidGlassBar<T extends string>({
  items,
  activeId = null,
  onSelect,
  className = '',
  ariaLabel = 'Основная навигация',
}: LiquidGlassBarProps<T>) {
  const navRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const activeIdx = activeId ? items.findIndex((item) => item.id === activeId) : -1;
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;

  const measure = useCallback((idx: number) => {
    const nav = navRef.current;
    const el = idx >= 0 ? itemRefs.current[idx] : null;
    if (!nav || !el) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setPill({
      left: elRect.left - navRect.left,
      width: elRect.width,
      visible: true,
    });
  }, []);

  const labelsKey = items.map((item) => item.label).join('|');

  useLayoutEffect(() => {
    measure(targetIdx);
    const onResize = () => measure(targetIdx);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [targetIdx, labelsKey, measure]);

  return (
    <div
      ref={navRef}
      role="navigation"
      aria-label={ariaLabel}
      onMouseLeave={() => setHoveredIdx(null)}
      className={`minimal-nav-bar relative inline-flex items-center p-1 select-none ${className}`}
    >
      {/* Clean flat sliding pill indicator */}
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${pill.left}px, 0, 0)`,
          width: `${pill.width}px`,
          opacity: pill.visible ? 1 : 0,
        }}
        className="minimal-nav-pill pointer-events-none absolute left-0 top-1 bottom-1"
      />

      {items.map((item, idx) => {
        const isHighlighted = targetIdx === idx;
        const itemClass = `relative z-10 rounded-full px-3 py-1.5 text-[12px] sm:px-4 sm:py-1.5 sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none cursor-pointer ${
          isHighlighted ? 'text-[#F3F3F6]' : 'text-[#8F8F9E] hover:text-[#F3F3F6]'
        }`;

        if (item.href) {
          return (
            <a
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              href={item.href}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onSelect(item.id);
                }
              }}
              className={itemClass}
            >
              {item.label}
            </a>
          );
        }

        return (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            onMouseEnter={() => setHoveredIdx(idx)}
            onFocus={() => setHoveredIdx(idx)}
            onBlur={() => setHoveredIdx(null)}
            onClick={() => onSelect(item.id)}
            className={itemClass}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
