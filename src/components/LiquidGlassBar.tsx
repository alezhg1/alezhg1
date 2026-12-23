import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';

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

let cachedDisplacementUrl: string | null = null;

/**
 * Generates a rounded-capsule convex meniscus displacement map (Snell's law profile)
 * once on the client. Flat crystal-clear center keeps the active label razor-sharp,
 * while curved outer edges bend and subtly refract text and background behind the bubble.
 */
function getCapsuleDisplacementMap(): string {
  if (cachedDisplacementUrl) return cachedDisplacementUrl;
  if (typeof document === 'undefined') return '';

  const w = 192;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(w, h);
  const data = img.data;
  const r = h * 0.5;
  const innerHalfW = w * 0.5 - r;
  const rimWidth = r * 0.62;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      // Centered coords relative to capsule spine segment
      const lx = x + 0.5 - w * 0.5;
      const ly = y + 0.5 - h * 0.5;
      const qx = Math.max(-innerHalfW, Math.min(innerHalfW, lx));
      const dx = lx - qx;
      const dy = ly;
      const distFromSpine = Math.hypot(dx, dy);
      const distToEdge = r - distFromSpine;

      let nx = 0;
      let ny = 0;
      let mag = 0;

      if (distToEdge < rimWidth && distFromSpine > 0.001) {
        // Normalized 0 (flat inner rim) -> 1 (outer glass edge)
        const t = Math.max(0, Math.min(1, 1 - distToEdge / rimWidth));
        // Smooth convex curved lens slope (steepest right at the glass meniscus)
        mag = Math.pow(t, 2.15);
        nx = dx / distFromSpine;
        ny = dy / distFromSpine;
      } else if (distToEdge >= rimWidth && distFromSpine > 0.001) {
        // Very gentle optical dome magnification across the interior lens
        const radial = Math.min(1, Math.abs(ly) / r);
        mag = radial * 0.08;
        nx = (lx / (w * 0.5)) * 0.3;
        ny = (ly / r) * 0.8;
      }

      // Encode inward convex magnification offset into R (X) and G (Y) channels
      const rVal = Math.max(0, Math.min(255, Math.round(128 - nx * mag * 124)));
      const gVal = Math.max(0, Math.min(255, Math.round(128 - ny * mag * 124)));

      data[idx] = rVal;
      data[idx + 1] = gVal;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedDisplacementUrl = canvas.toDataURL('image/png');
  return cachedDisplacementUrl;
}

/**
 * Unified top navigation strip with a physical iOS-style Liquid Glass bubble:
 * - Tracks pointer continuously with fluid inertia & subtle magnetic item pull
 * - Volume-preserving squash/stretch + swell on press
 * - Real optical convex-lens refraction & subtle chromatic edge dispersion
 * - Sleeps completely when idle for zero background CPU/GPU cost
 */
export function LiquidGlassBar<T extends string>({
  items,
  activeId = null,
  onSelect,
  className = '',
  ariaLabel = 'Основная навигация',
}: LiquidGlassBarProps<T>) {
  const reactId = useId();
  const filterId = `lg-refract-${reactId.replace(/:/g, '')}`;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const dropletRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const refractRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const rafRef = useRef<number>(0);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mapUrl, setMapUrl] = useState<string>('');
  const [filterSize, setFilterSize] = useState({ w: 120, h: 36 });
  const [supportsSvgBackdrop, setSupportsSvgBackdrop] = useState(false);
  const activeIndex = activeId ? items.findIndex((item) => item.id === activeId) : -1;
  const targetItemIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;

  useEffect(() => {
    setMapUrl(getCapsuleDisplacementMap());
    const ua = navigator.userAgent;
    const isChromium = /Chrome|Chromium|Edg|OPR/i.test(ua) && !/CriOS|FxiOS/i.test(ua);
    setSupportsSvgBackdrop(isChromium);
  }, []);

  const physRef = useRef({
    cx: 0,
    w: 0,
    vcx: 0,
    vw: 0,
    tcx: 0,
    tw: 0,
    scale: 1,
    vScale: 0,
    tScale: 1,
    opacity: 0,
    vOpacity: 0,
    tOpacity: 0,
    pointerRatio: 0.5,
    isHovering: false,
    isPressed: false,
    initialized: false,
  });

  const applyStyles = () => {
    const droplet = dropletRef.current;
    if (!droplet) return;
    const s = physRef.current;

    const width = Math.max(24, s.w);
    const railPad = 4;
    const trackW = trackRef.current?.clientWidth || 0;

    // Volume-preserving liquid squash/stretch driven by horizontal inertia
    const speedNorm = Math.min(1, Math.abs(s.vcx) / 980);
    const maxW = trackW > railPad * 2 ? trackW - railPad * 2 : width;
    const baseW = Math.min(width, maxW);
    const rawStretchX = 1 + speedNorm * 0.12;
    const stretchY = 1 / Math.sqrt(rawStretchX);
    const sx = Math.min(rawStretchX * s.scale, maxW / baseW);
    const sy = stretchY * s.scale;

    // Strictly clamp horizontal rendered edges inside [railPad, trackW - railPad]
    // even during spring overshoot, rapid flicks, or press swell.
    const halfRenderedW = (baseW * sx) * 0.5;
    let clampedCx = s.cx;
    if (trackW > railPad * 2) {
      const minCx = railPad + halfRenderedW;
      const maxCx = trackW - railPad - halfRenderedW;
      clampedCx = minCx <= maxCx ? Math.max(minCx, Math.min(maxCx, clampedCx)) : trackW * 0.5;
    }
    const left = clampedCx - baseW * 0.5;

    droplet.style.width = `${baseW.toFixed(2)}px`;
    droplet.style.opacity = Math.max(0, Math.min(1, s.opacity)).toFixed(3);
    droplet.style.transform = `translate3d(${left.toFixed(2)}px, -50%, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

    if (sheenRef.current) {
      // Subtle broad ambient light glide tracking cursor & inertia (no glossy 2000s hotspot)
      const velShift = Math.max(-18, Math.min(18, s.vcx * 0.022));
      const ptrShift = (s.pointerRatio - 0.5) * 28;
      const glintX = 50 + ptrShift * 0.6 - velShift * 0.4;
      const sheenAlpha = 0.095 + speedNorm * 0.075 + (s.isPressed ? 0.045 : 0);
      sheenRef.current.style.background = `radial-gradient(ellipse 92% 110% at ${glintX.toFixed(1)}% -8%, rgba(255,255,255,${sheenAlpha.toFixed(3)}) 0%, rgba(255,255,255,0.02) 48%, rgba(255,255,255,0) 78%)`;
    }

    if (refractRef.current) {
      const bright = 1.04 + (s.isPressed ? 0.04 : 0) + speedNorm * 0.03;
      refractRef.current.style.filter = `brightness(${bright.toFixed(3)})`;
    }
  };

  const ensureLoop = () => {
    if (rafRef.current) return;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = physRef.current;

      // Damped harmonic springs tuned for lively liquid inertia & gentle cushion overshoot
      s.vcx += ((s.tcx - s.cx) * 280 - s.vcx * 19) * dt;
      s.cx += s.vcx * dt;

      s.vw += ((s.tw - s.w) * 260 - s.vw * 20) * dt;
      s.w += s.vw * dt;

      s.vScale += ((s.tScale - s.scale) * 300 - s.vScale * 21) * dt;
      s.scale += s.vScale * dt;

      s.vOpacity += ((s.tOpacity - s.opacity) * 220 - s.vOpacity * 22) * dt;
      s.opacity += s.vOpacity * dt;

      applyStyles();

      const settled =
        Math.abs(s.tcx - s.cx) < 0.12 &&
        Math.abs(s.tw - s.w) < 0.12 &&
        Math.abs(s.tScale - s.scale) < 0.002 &&
        Math.abs(s.vcx) < 0.35 &&
        Math.abs(s.vw) < 0.35 &&
        Math.abs(s.vScale) < 0.005 &&
        Math.abs(s.tOpacity - s.opacity) < 0.004 &&
        Math.abs(s.vOpacity) < 0.008;

      if (settled) {
        s.cx = s.tcx;
        s.w = s.tw;
        s.scale = s.tScale;
        s.opacity = s.tOpacity;
        s.vcx = 0;
        s.vw = 0;
        s.vScale = 0;
        s.vOpacity = 0;
        applyStyles();
        rafRef.current = 0;
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const syncToItem = (idx: number, instant = false) => {
    const track = trackRef.current;
    const s = physRef.current;
    if (!track) return;

    if (idx < 0) {
      s.tOpacity = 0;
      s.tScale = 0.94;
      ensureLoop();
      return;
    }

    const btn = itemRefs.current[idx];
    if (!btn) return;

    const trackRect = track.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const railPad = 4;
    const innerW = track.clientWidth;
    const maxW = Math.max(24, innerW - railPad * 2);
    const width = Math.min(btnRect.width, maxW);
    const rawCenter = btnRect.left - trackRect.left - track.clientLeft + btnRect.width * 0.5;
    const minCx = railPad + width * 0.5;
    const maxCx = Math.max(minCx, innerW - railPad - width * 0.5);
    const center = Math.max(minCx, Math.min(maxCx, rawCenter));
    const height = Math.max(24, track.clientHeight - 6);

    setFilterSize((prev) =>
      Math.abs(prev.w - width) > 2 || Math.abs(prev.h - height) > 1
        ? { w: Math.round(width), h: Math.round(height) }
        : prev,
    );

    s.tcx = center;
    s.tw = width;
    s.tOpacity = 1;
    s.tScale = s.isPressed ? 1.07 : s.isHovering ? 1.04 : 1.0;

    if (instant || !s.initialized) {
      s.cx = center;
      s.w = width;
      s.scale = s.tScale;
      s.vcx = 0;
      s.vw = 0;
      s.vScale = 0;
      s.initialized = true;
      s.opacity = activeIndex >= 0 ? 1 : 0;
      applyStyles();
      if (activeIndex < 0) ensureLoop();
    } else {
      ensureLoop();
    }
  };

  const labelsKey = items.map((item) => item.label).join('|');

  useLayoutEffect(() => {
    if (!physRef.current.isHovering) {
      syncToItem(activeIndex, !physRef.current.initialized && activeIndex >= 0);
    }
  }, [activeIndex, labelsKey]);

  useEffect(() => {
    const onResize = () => {
      if (!physRef.current.isHovering) {
        syncToItem(activeIndex, true);
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
    };
  }, [activeIndex, labelsKey]);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  const updatePointerTarget = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const innerW = track.clientWidth;
    const relX = Math.max(0, Math.min(innerW, clientX - trackRect.left - track.clientLeft));

    let nearestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;
    let nearestCenter = relX;
    let nearestWidth = 88;

    for (let i = 0; i < items.length; i++) {
      const btn = itemRefs.current[i];
      if (!btn) continue;
      const bRect = btn.getBoundingClientRect();
      const center = bRect.left - trackRect.left - track.clientLeft + bRect.width * 0.5;
      const dist = Math.abs(relX - center);
      if (dist < bestDist) {
        bestDist = dist;
        nearestIdx = i;
        nearestCenter = center;
        nearestWidth = bRect.width;
      }
    }

    const s = physRef.current;
    s.isHovering = true;

    const railPad = 4;
    const maxW = Math.max(24, innerW - railPad * 2);
    nearestWidth = Math.min(nearestWidth, maxW);

    // Continuous cursor tracking blended with gentle magnetic pull, clamped strictly inside the bar
    const minCx = railPad + nearestWidth * 0.5;
    const maxCx = Math.max(minCx, innerW - railPad - nearestWidth * 0.5);
    const blendedCx = Math.max(minCx, Math.min(maxCx, relX * 0.68 + nearestCenter * 0.32));

    if (!s.initialized) {
      s.cx = blendedCx;
      s.w = nearestWidth;
      s.initialized = true;
    }

    s.tcx = blendedCx;
    s.tw = nearestWidth;
    s.tOpacity = 1;
    s.tScale = s.isPressed ? 1.07 : 1.04;
    s.pointerRatio = innerW > 0 ? relX / innerW : 0.5;

    if (hoveredIndex !== nearestIdx) {
      setHoveredIndex(nearestIdx);
      const height = Math.max(24, trackRect.height - 6);
      setFilterSize((prev) =>
        Math.abs(prev.w - nearestWidth) > 2 || Math.abs(prev.h - height) > 1
          ? { w: Math.round(nearestWidth), h: Math.round(height) }
          : prev,
      );
    }
    ensureLoop();
  };

  const handlePointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    physRef.current.isHovering = true;
    updatePointerTarget(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    updatePointerTarget(e.clientX);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    physRef.current.isPressed = true;
    updatePointerTarget(e.clientX);
  };

  const handlePointerUp = () => {
    physRef.current.isPressed = false;
    physRef.current.tScale = physRef.current.isHovering ? 1.04 : 1.0;
    ensureLoop();
  };

  const handlePointerLeave = () => {
    const s = physRef.current;
    s.isHovering = false;
    s.isPressed = false;
    s.pointerRatio = 0.5;
    setHoveredIndex(null);
    if (activeIndex >= 0) {
      syncToItem(activeIndex, false);
    } else {
      s.tOpacity = 0;
      s.tScale = 0.94;
      ensureLoop();
    }
  };

  const lensBackdrop =
    supportsSvgBackdrop && mapUrl
      ? `url(#${filterId}) blur(0.35px) saturate(1.12) brightness(1.06)`
      : undefined;

  return (
    <div
      ref={trackRef}
      role="navigation"
      aria-label={ariaLabel}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={`liquid-glass-bar p-1 select-none ${className}`}
    >
      {/* Zero-size inline SVG convex-lens displacement + whisper-thin edge chromatic dispersion */}
      {supportsSvgBackdrop && mapUrl && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={mapUrl}
                x="0"
                y="0"
                width={filterSize.w}
                height={filterSize.h}
                preserveAspectRatio="none"
                result="lensMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="12"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="14"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="10"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanR"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanG"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="chanB"
              />
              <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
              <feBlend in="rg" in2="chanB" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Menu items sit inside the rail underneath the refracting glass bubble */}
      <div className="relative z-10 flex items-center">
        {items.map((item, idx) => {
          const isHighlighted = targetItemIndex === idx;
          const itemClass = `relative rounded-full px-2.5 py-2 font-display text-[9.5px] font-medium tracking-[0.07em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none sm:px-5 sm:text-[10px] sm:tracking-[0.1em] ${
            isHighlighted ? 'text-white' : 'text-white/50 hover:text-white/90'
          }`;
          const handleFocus = () => {
            physRef.current.isHovering = false;
            setHoveredIndex(idx);
            syncToItem(idx, false);
          };
          const handleBlur = () => {
            setHoveredIndex(null);
            syncToItem(activeIndex, false);
          };

          if (item.href) {
            return (
              <a
                key={item.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.href}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    onSelect(item.id);
                  }
                }}
                onFocus={handleFocus}
                onBlur={handleBlur}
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
              onClick={() => onSelect(item.id)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className={itemClass}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Physical Liquid Glass bubble floating over labels: genuinely bends pixels underneath */}
      <div
        ref={dropletRef}
        aria-hidden="true"
        className="liquid-glass-droplet z-20 h-[calc(100%-6px)]"
      >
        {/* Optical refraction lens layer */}
        <div
          ref={refractRef}
          className="liquid-glass-refract"
          style={
            lensBackdrop
              ? {
                  backdropFilter: lensBackdrop,
                  WebkitBackdropFilter: lensBackdrop,
                }
              : undefined
          }
        />
        {/* Moving curved dome specular sheen */}
        <div ref={sheenRef} className="liquid-glass-sheen" />
        {/* Crisp Fresnel rim + subtle bottom caustic bounce */}
        <div className="liquid-glass-rim" />
      </div>
    </div>
  );
}
