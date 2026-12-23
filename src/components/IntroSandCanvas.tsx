import { useEffect, useRef, useState } from 'react';
import {
  buildBlackHoleOrbits,
  buildNeuroGraphData,
  createRng,
  sampleAlezTextPoints,
  sampleCurlNoise,
  sampleGrailShieldPoints,
  type BlackHoleOrbit,
  type NeuroGraphData,
  type SampledPoint,
} from '../utils/sandShapes';

export interface IntroSandCanvasProps {
  /** Fired once the sand assembly locks onto "ALEZ" (~9.85s) or when skipped. */
  onComplete: () => void;
  /** Optional callback to sync the crisp HTML "ALEZ" overlay opacity (0..1). */
  onWordmarkOpacity?: (opacity: number) => void;
  /** When true, immediately rests in subtle ambient pixel-dust mode without replaying. */
  initialCompleted?: boolean;
  /** Responsive font size in px used to align sampled particles with the HTML "ALEZ" wordmark. */
  wordmarkFontSize?: number;
  /** Increment to replay the intro from the beginning. */
  replayToken?: number;
}

const PARTICLE_COUNT = 5600;

// Slower, cinematic timeline milestones (seconds)
const T_BH_END = 2.85;
const T_SHIELD_END = 5.65;
const T_NEURO_END = 8.3;
const T_ALEZ_END = 9.85;

const PALETTE = ['#4A4A55', '#8E8E9A', '#D0D0D8', '#FFFFFF'] as const;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseShade: number;
  ambientX: number;
  ambientY: number;
  ambientVx: number;
  ambientVy: number;
  phase: number;
  orbit: BlackHoleOrbit;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Draw the atmospheric wide-framed orbital neurograph web underneath the sand particles
 * matching the user's attached reference image with balanced dark margins.
 */
function drawNeuroGraphBackdrop(
  ctx: CanvasRenderingContext2D,
  neuro: NeuroGraphData,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  alpha: number,
  elapsed: number,
  nodeFlash: Float32Array,
) {
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';

  // 1. Subtle atmospheric monochrome nebula clouds matching the reference depth
  const fogSpots = [
    { x: cx + halfW * 0.42, y: cy - halfH * 0.46, r: Math.max(halfW, halfH) * 0.62, a: 0.12 },
    { x: cx, y: cy + halfH * 0.05, r: Math.min(halfW, halfH) * 0.64, a: 0.14 },
    { x: cx - halfW * 0.46, y: cy + halfH * 0.28, r: Math.min(halfW, halfH) * 0.46, a: 0.05 },
  ];
  for (const fog of fogSpots) {
    const fg = ctx.createRadialGradient(fog.x, fog.y, 0, fog.x, fog.y, fog.r);
    fg.addColorStop(0, `rgba(175,175,195,${fog.a})`);
    fg.addColorStop(0.5, `rgba(95,95,112,${fog.a * 0.38})`);
    fg.addColorStop(1, 'rgba(5,5,7,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fog.x, fog.y, fog.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Wide sweeping tilted orbital ellipses across the whole frame
  const neuroTime = elapsed - 5.65;
  for (const el of neuro.ellipses) {
    ctx.save();
    ctx.translate(cx + el.cx * halfW, cy + el.cy * halfH);
    ctx.rotate(el.angle + Math.sin(neuroTime * el.speed) * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, el.rx * halfW, el.ry * halfH, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(218,218,232,${el.alpha})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
  }

  // 3. Hair-thin constellation rays & core web chords
  const nodes = neuro.nodes;
  for (let i = 0; i < neuro.edges.length; i++) {
    const [aIdx, bIdx, edgeAlpha] = neuro.edges[i];
    const a = nodes[aIdx];
    const b = nodes[bIdx];
    const x1 = cx + a.x * halfW;
    const y1 = cy + a.y * halfH;
    const x2 = cx + b.x * halfW;
    const y2 = cy + b.y * halfH;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = `rgba(220,220,235,${edgeAlpha * 0.72})`;
    ctx.lineWidth = a.core && b.core ? 0.8 : 0.7;
    ctx.stroke();
  }

  // 4. Blazing luminous ringed core orbs & glowing outer satellite tips
  const minScale = Math.min(halfW, halfH);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const nx = cx + n.x * halfW;
    const ny = cy + n.y * halfH;
    const baseR = Math.max(2.5, n.r * minScale * 1.15);
    const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2.6 + neuro.nodePhases[i]);
    const flash = nodeFlash[i];
    const glowR = baseR * (n.mega ? 3.8 : n.core ? 3.2 : 2.6) * (1 + flash * 0.35);

    // Outer luminous bloom halo
    const ng = ctx.createRadialGradient(nx, ny, baseR * 0.15, nx, ny, glowR);
    ng.addColorStop(0, `rgba(255,255,255,${Math.min(1, (n.core ? 0.96 : 0.72) * pulse + flash * 0.3)})`);
    ng.addColorStop(0.28, `rgba(235,235,248,${(n.core ? 0.56 : 0.32) * pulse})`);
    ng.addColorStop(0.6, `rgba(180,180,200,${(n.core ? 0.16 : 0.08)})`);
    ng.addColorStop(1, 'rgba(5,5,7,0)');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(nx, ny, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp Obsidian-style concentric ring halo around core orbs
    if (n.core) {
      ctx.beginPath();
      ctx.arc(nx, ny, baseR * (n.mega ? 1.48 : 1.28), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.55 + flash * 0.35})`;
      ctx.lineWidth = n.mega ? 1.1 : 0.85;
      ctx.stroke();

      if (n.mega) {
        ctx.beginPath();
        ctx.arc(nx, ny, baseR * 1.98, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(215,215,230,0.28)';
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
    }

    // Crisp hot white core dot
    ctx.beginPath();
    ctx.arc(nx, ny, baseR * (n.core ? 0.62 : 0.48), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  ctx.restore();
}

export function IntroSandCanvas({
  onComplete,
  onWordmarkOpacity,
  initialCompleted = false,
  wordmarkFontSize,
  replayToken = 0,
}: IntroSandCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onWordmarkOpacityRef = useRef(onWordmarkOpacity);
  const wordmarkFontSizeRef = useRef(wordmarkFontSize);
  const skipTriggeredRef = useRef(false);
  const [showSkip, setShowSkip] = useState(!initialCompleted);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    onWordmarkOpacityRef.current = onWordmarkOpacity;
  }, [onWordmarkOpacity]);

  useEffect(() => {
    wordmarkFontSizeRef.current = wordmarkFontSize;
  }, [wordmarkFontSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    skipTriggeredRef.current = false;

    const getEffectiveFontSize = () =>
      wordmarkFontSizeRef.current ?? Math.max(40, Math.min(112, width * 0.082));

    const computeSizeAndDpr = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    computeSizeAndDpr();

    const rng = createRng(7717 + replayToken * 131);
    const orbits = buildBlackHoleOrbits(PARTICLE_COUNT);
    const neuroData: NeuroGraphData = buildNeuroGraphData(PARTICLE_COUNT);
    const nodeFlash = new Float32Array(neuroData.nodeCount);
    let shieldPoints: SampledPoint[] = [];
    let alezPoints: SampledPoint[] = sampleAlezTextPoints(
      PARTICLE_COUNT,
      width,
      height,
      getEffectiveFontSize(),
      height / 2,
    );

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const angle = rng() * Math.PI * 2;
      const dist = Math.max(width, height) * (0.42 + rng() * 0.44);
      const sizePick = rng();
      const size = sizePick < 0.58 ? 1.5 : sizePick < 0.9 ? 2 : 2.3;
      return {
        x: width / 2 + Math.cos(angle) * dist,
        y: height / 2 + Math.sin(angle) * dist,
        vx: -Math.sin(angle) * (60 + rng() * 90),
        vy: Math.cos(angle) * (60 + rng() * 90),
        size,
        baseShade: 0.25 + rng() * 0.75,
        ambientX: rng(),
        ambientY: rng(),
        ambientVx: (rng() - 0.5) * 0.006,
        ambientVy: (rng() - 0.5) * 0.006,
        phase: rng() * Math.PI * 2,
        orbit: orbits[i],
      };
    });

    let mode: 'intro' | 'ambient' =
      initialCompleted || prefersReducedMotion ? 'ambient' : 'intro';
    let elapsed = mode === 'ambient' ? T_ALEZ_END : 0;
    let completionFired = mode === 'ambient';
    let shieldDissolveInit = false;
    let lastOverlayOpacity = -1;

    const emitOverlayOpacity = (val: number) => {
      const clamped = Math.max(0, Math.min(1, val));
      if (Math.abs(clamped - lastOverlayOpacity) > 0.004 || clamped === 0 || clamped === 1) {
        lastOverlayOpacity = clamped;
        onWordmarkOpacityRef.current?.(clamped);
      }
    };

    if (mode === 'ambient') {
      emitOverlayOpacity(1);
      setShowSkip(false);
    } else {
      emitOverlayOpacity(0);
      setShowSkip(true);
    }

    void sampleGrailShieldPoints(PARTICLE_COUNT).then((pts) => {
      if (!cancelled) shieldPoints = pts;
    });

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          alezPoints = sampleAlezTextPoints(
            PARTICLE_COUNT,
            width,
            height,
            getEffectiveFontSize(),
            height / 2,
          );
        }
      });
    }

    const handleResize = () => {
      computeSizeAndDpr();
      alezPoints = sampleAlezTextPoints(
        PARTICLE_COUNT,
        width,
        height,
        getEffectiveFontSize(),
        height / 2,
      );
    };

    window.addEventListener('resize', handleResize);

    const finishImmediately = () => {
      mode = 'ambient';
      elapsed = T_ALEZ_END;
      emitOverlayOpacity(1);
      setShowSkip(false);
      if (!completionFired) {
        completionFired = true;
        onCompleteRef.current();
      }
    };
    (canvas as HTMLCanvasElement & { __skipIntro?: () => void }).__skipIntro = finishImmediately;

    let lastTime = performance.now();

    const bucketX: Float32Array[] = [
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
    ];
    const bucketY: Float32Array[] = [
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
    ];
    const bucketSize: Float32Array[] = [
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
      new Float32Array(PARTICLE_COUNT),
    ];
    const glowX = new Float32Array(PARTICLE_COUNT);
    const glowY = new Float32Array(PARTICLE_COUNT);
    const glowAlpha = new Float32Array(PARTICLE_COUNT);

    const renderFrame = (now: number) => {
      if (cancelled) return;
      rafId = requestAnimationFrame(renderFrame);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);

      if (skipTriggeredRef.current && mode !== 'ambient') {
        finishImmediately();
      }

      if (mode === 'ambient') {
        for (let i = 0; i < 240; i++) {
          const p = particles[i];
          p.ambientX += p.ambientVx * dt;
          p.ambientY += p.ambientVy * dt;
          if (p.ambientX < -0.02) p.ambientX = 1.02;
          if (p.ambientX > 1.02) p.ambientX = -0.02;
          if (p.ambientY < -0.02) p.ambientY = 1.02;
          if (p.ambientY > 1.02) p.ambientY = -0.02;

          const px = Math.round(p.ambientX * width);
          const py = Math.round(p.ambientY * height);
          const twinkle = 0.07 + 0.09 * (0.5 + 0.5 * Math.sin(now * 0.00065 + p.phase));
          ctx.fillStyle =
            p.baseShade > 0.7 ? `rgba(208,208,216,${twinkle})` : `rgba(110,110,126,${twinkle})`;
          ctx.fillRect(px, py, 1.5, 1.5);
        }
        return;
      }

      elapsed += dt;
      const cx = width / 2;
      const cy = height / 2;
      const minDim = Math.min(width, height);
      const bhScale = Math.min(340, minDim * 0.42);
      const shieldScale = Math.min(285, minDim * 0.37);
      // Balanced wide floating proportions (not edge-to-edge full width) matching the reference frame
      const neuroHalfW = Math.min(width * 0.36, Math.max(280, minDim * 0.62));
      const neuroHalfH = Math.min(height * 0.36, Math.max(210, minDim * 0.43));

      const tiltRad = -0.192; // -11 deg cinematic tilt
      const tiltCos = Math.cos(tiltRad);
      const tiltSin = Math.sin(tiltRad);
      const ehRadius = bhScale * 0.295;

      const inShield = elapsed >= T_BH_END && elapsed < T_SHIELD_END;
      const inNeuro = elapsed >= T_SHIELD_END && elapsed < T_NEURO_END;
      const inAlez = elapsed >= T_NEURO_END;
      // Continuous silky morph from neurograph directly into ALEZ (no burst, scatter, or bounce)
      const neuroToAlezT = smoothstep(7.72, 8.85, elapsed);
      const inNeuroToAlez = elapsed >= 7.72;

      // Stage 1 -> Stage 2: Pure silky continuous morph (no explosion kick, no bounce or snap-back)
      const bhFadeIn = Math.pow(smoothstep(0.0, 1.05, elapsed), 1.45);
      const bhToShieldT = smoothstep(2.25, 3.25, elapsed);
      const inBhOrMorph = elapsed < 3.25;

      // Stage 2: Shield timing
      const shieldGlint1 = inShield ? (elapsed - 3.72) / 0.8 : -1;
      const shieldGlint1Y = -1.08 + shieldGlint1 * 2.16;
      const shieldGlint1Active = shieldGlint1 >= 0 && shieldGlint1 <= 1;

      const shieldGlint2 = inShield ? (elapsed - 4.55) / 0.52 : -1;
      const shieldGlint2Y = 1.05 - shieldGlint2 * 2.1;
      const shieldGlint2Active = shieldGlint2 >= 0 && shieldGlint2 <= 1;

      const shieldDissolveT = inShield ? smoothstep(5.1, 5.65, elapsed) : 0;
      if (elapsed >= 5.1 && !shieldDissolveInit) {
        shieldDissolveInit = true;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const p = particles[i];
          const dx = p.x - cx;
          const dy = p.y - cy;
          p.vx += dx * 0.25 - 65 + Math.sin(i * 1.9) * 85;
          p.vy += dy * 0.2 + 45 + Math.cos(i * 2.3) * 85;
        }
      }

      // Stage 3: Wide Orbital Neurograph timing & node flashes
      const neuroBackdropAlpha = elapsed >= T_SHIELD_END && elapsed < 8.45
        ? smoothstep(5.85, 6.55, elapsed) * (1 - smoothstep(7.62, 8.32, elapsed))
        : 0;
      const neuroActive = inNeuro ? smoothstep(6.2, 6.58, elapsed) * (1 - neuroToAlezT) : 0;

      if (inNeuro) {
        const flashDecay = Math.exp(-3.4 * dt);
        for (let n = 0; n < neuroData.nodeCount; n++) {
          nodeFlash[n] *= flashDecay;
        }
        const neuroClock = elapsed - 5.65;
        for (let e = 0; e < neuroData.edgeCount; e++) {
          const head = ((neuroClock * neuroData.edgeSpeeds[e] + neuroData.edgePhases[e]) % 1.35) - 0.15;
          if (head > 0.84 && head < 0.98) {
            const target = neuroData.edgeTargetNodes[e];
            nodeFlash[target] = Math.max(
              nodeFlash[target],
              neuroActive * (1 - Math.abs(head - 0.91) / 0.08),
            );
          }
        }
      }

      // Stage 4 -> HTML ALEZ handoff (single smooth monotonic cross-fade)
      const alezFadeIn = inAlez ? smoothstep(9.2, 9.8, elapsed) : 0;
      const canvasFadeOut = inAlez ? 1 - smoothstep(9.28, 9.98, elapsed) : 1;
      emitOverlayOpacity(alezFadeIn);

      if (elapsed >= T_ALEZ_END && !completionFired) {
        completionFired = true;
        setShowSkip(false);
        onCompleteRef.current();
      }
      if (elapsed >= T_ALEZ_END + 0.35) {
        mode = 'ambient';
        return;
      }

      // Render Neurograph atmospheric backdrop strictly behind sand particles during Stage 3
      if (neuroBackdropAlpha > 0.01) {
        drawNeuroGraphBackdrop(
          ctx,
          neuroData,
          cx,
          cy,
          neuroHalfW,
          neuroHalfH,
          neuroBackdropAlpha,
          elapsed,
          nodeFlash,
        );
      }

      const spring = inBhOrMorph
        ? 11 + smoothstep(0.0, 0.9, elapsed) * 14
        : inShield
          ? shieldDissolveT > 0.05
            ? 1.8
            : 24
          : inNeuroToAlez
            ? 12 + smoothstep(7.72, 9.15, elapsed) * 8
            : 10 + smoothstep(5.65, 6.45, elapsed) * 16;

      // Critically/over-damped during neuro->ALEZ morph (c >= 2*sqrt(k)) so particles settle strictly monotonically with zero bounce
      const alezDampRate = 2.08 * Math.sqrt(spring);
      const damping = inBhOrMorph
        ? Math.exp(-7.4 * dt) // Critically damped: settles smoothly onto orbit with zero bounce
        : inShield && shieldDissolveT > 0.05
          ? Math.exp(-2.4 * dt)
          : inNeuroToAlez
            ? Math.exp(-alezDampRate * dt)
            : Math.exp(-6.6 * dt);

      const curlStrength = inBhOrMorph
        ? 14 + Math.sin(bhToShieldT * Math.PI) * 52
        : inShield
          ? shieldDissolveT > 0.01
            ? 145 * shieldDissolveT
            : 7
          : inNeuroToAlez
            ? Math.sin(neuroToAlezT * Math.PI) * 26
            : elapsed < 6.35
              ? 100 * (1 - smoothstep(5.72, 6.35, elapsed))
              : 6;

      const counts = [0, 0, 0, 0];
      let glowCount = 0;

      const shieldReady = shieldPoints.length > 0;
      const neuroPoints = neuroData.points;
      const neuroEdges = neuroData.edgeCount;
      const neuroClock = elapsed - 5.65;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        let tx = cx;
        let ty = cy;
        let lum = p.baseShade;
        let hiddenBehindHorizon = false;
        let sizeBoost = 0;
        let extraGlow = 0;

        if (inBhOrMorph) {
          const orb = p.orbit;
          orb.angle += orb.speed * dt;

          let lx = 0;
          let ly = 0;
          let bhLum = orb.lum;
          let bhGlow = 0;

          if (orb.kind === 0) {
            const ca = Math.cos(orb.angle);
            const sa = Math.sin(orb.angle);
            lx = ca * orb.radius * bhScale;
            ly = sa * orb.radius * bhScale;
            bhLum = Math.min(1, orb.lum * (0.85 + Math.max(0, -ca) * 0.25));
            bhGlow = 0.2;
          } else if (orb.kind === 2) {
            const arcAngle = orb.angle % Math.PI;
            const cosA = Math.cos(arcAngle);
            const sinA = Math.sin(arcAngle);
            const rx = cosA * orb.radius * bhScale;
            const ry = orb.verticalSign * sinA * orb.radius * orb.yTilt * bhScale;
            lx = rx * tiltCos - ry * tiltSin;
            ly = rx * tiltSin + ry * tiltCos;
            const edgeFade = Math.pow(sinA, 0.38);
            bhLum = orb.lum * edgeFade * (0.82 + Math.max(0, -cosA) * 0.3);
            bhGlow = 0.14 * edgeFade;
          } else {
            const ca = Math.cos(orb.angle);
            const sa = Math.sin(orb.angle);
            const flatX = ca * orb.radius * bhScale;
            const flatY = (sa * orb.yTilt + orb.arcSpread) * orb.radius * bhScale;
            lx = flatX * tiltCos - flatY * tiltSin;
            ly = flatX * tiltSin + flatY * tiltCos;
            bhLum = Math.min(1, orb.lum * (0.76 + Math.max(0, -ca) * 0.42 + (sa > 0 ? 0.15 : -0.15)));
            if (bhToShieldT < 0.2 && sa < 0 && Math.hypot(lx, ly) < ehRadius * 1.02) {
              hiddenBehindHorizon = true;
            }
          }

          const bhX = cx + lx;
          const bhY = cy + ly;

          if (bhToShieldT > 0 && shieldReady) {
            const sp = shieldPoints[i];
            const shX = cx + sp.x * shieldScale;
            const shY = cy + sp.y * shieldScale;
            tx = bhX + (shX - bhX) * bhToShieldT;
            ty = bhY + (shY - bhY) * bhToShieldT;
            lum = (bhLum * bhFadeIn) * (1 - bhToShieldT) + sp.lum * bhToShieldT;
            extraGlow = bhGlow * bhFadeIn * (1 - bhToShieldT);
          } else {
            tx = bhX;
            ty = bhY;
            lum = bhLum * bhFadeIn;
            extraGlow = bhGlow * bhFadeIn;
          }
        } else if (inShield) {
          if (shieldReady) {
            const sp = shieldPoints[i];
            const breath = 1 + Math.sin(elapsed * 1.4) * 0.004;
            tx = cx + sp.x * shieldScale * breath;
            ty = cy + sp.y * shieldScale * breath;
            lum = sp.lum;

            if (shieldDissolveT > 0.01) {
              const peelOrder = (1 - sp.x * 0.45 + sp.y * 0.35) * 0.5;
              const localPeel = Math.max(0, Math.min(1, (shieldDissolveT - peelOrder * 0.35) / 0.65));
              tx -= localPeel * 110;
              ty += localPeel * 65;
              lum *= 1 - localPeel * 0.18;
            }

            if (shieldGlint1Active) {
              const d1 = Math.abs(sp.y - shieldGlint1Y);
              if (d1 < 0.095) {
                const intensity = 1 - d1 / 0.095;
                lum = Math.min(1, lum + intensity * 0.72);
                sizeBoost = intensity * 0.85;
                extraGlow = intensity * 0.48;
              }
            }

            if (shieldGlint2Active) {
              const d2 = Math.abs(sp.y - shieldGlint2Y);
              if (d2 < 0.065) {
                const intensity = 1 - d2 / 0.065;
                lum = Math.min(1, lum + intensity * 0.46);
                sizeBoost = Math.max(sizeBoost, intensity * 0.48);
                extraGlow = Math.max(extraGlow, intensity * 0.28);
              }
            }
          } else {
            tx = cx;
            ty = cy;
            lum = 0.5;
          }
        } else if (inNeuro || inAlez) {
          // Wide floating neurograph smoothly morphing into ALEZ without scatter or rebound
          const np = neuroPoints[i];
          const breath = 1 + Math.sin(elapsed * 1.2 + (np.nodeIndex ?? 0) * 0.22) * 0.008;
          const nx = cx + np.x * neuroHalfW * breath;
          const ny = cy + np.y * neuroHalfH * breath;
          let nLum = np.lum;

          if (neuroToAlezT < 0.99) {
            if (np.isNode && np.nodeIndex !== undefined) {
              const basePulse = 0.84 + 0.16 * Math.sin(elapsed * 2.6 + neuroData.nodePhases[np.nodeIndex]);
              const arrival = nodeFlash[np.nodeIndex];
              nLum = Math.min(1, nLum * basePulse + arrival * 0.55);
              if (np.isHalo) {
                sizeBoost = arrival * 0.35 * (1 - neuroToAlezT);
                extraGlow = arrival * 0.28 * (1 - neuroToAlezT);
              } else {
                sizeBoost = arrival * 0.48 * (1 - neuroToAlezT);
                extraGlow = ((nLum > 0.88 ? 0.14 : 0) + arrival * 0.35) * (1 - neuroToAlezT);
              }
            } else if (np.edgeIndex !== undefined && np.edgeT !== undefined) {
              const ei = np.edgeIndex % neuroEdges;
              const head = ((neuroClock * neuroData.edgeSpeeds[ei] + neuroData.edgePhases[ei]) % 1.35) - 0.15;
              const dPulse = Math.abs(np.edgeT - head);
              if (dPulse < 0.16) {
                const intensity = (1 - dPulse / 0.16) * neuroActive;
                nLum = Math.min(1, nLum + intensity * 0.78);
                sizeBoost = intensity * 0.6;
                extraGlow = intensity * 0.42;
              }
            }
          }

          if (neuroToAlezT > 0) {
            const ap = alezPoints[i];
            tx = nx + (ap.x - nx) * neuroToAlezT;
            ty = ny + (ap.y - ny) * neuroToAlezT;
            lum = nLum * (1 - neuroToAlezT) + ap.lum * neuroToAlezT;
            if (elapsed > 8.95 && elapsed < 9.5) {
              extraGlow = Math.max(extraGlow, 0.12 * smoothstep(8.95, 9.25, elapsed) * (1 - alezFadeIn));
            }
          } else {
            tx = nx;
            ty = ny;
            lum = nLum;
          }
        }

        let ax = (tx - p.x) * spring;
        let ay = (ty - p.y) * spring;

        if (curlStrength > 0.5) {
          const [cnx, cny] = sampleCurlNoise(p.x, p.y, elapsed * 0.95 + p.phase * 0.08);
          ax += cnx * curlStrength;
          ay += cny * curlStrength;
        }

        p.vx = (p.vx + ax * dt) * damping;
        p.vy = (p.vy + ay * dt) * damping;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (hiddenBehindHorizon) continue;

        const finalLum = Math.max(0, Math.min(1, lum));
        if (finalLum < 0.08) continue;

        const bIdx = finalLum >= 0.84 ? 3 : finalLum >= 0.62 ? 2 : finalLum >= 0.36 ? 1 : 0;
        const c = counts[bIdx];
        bucketX[bIdx][c] = p.x;
        bucketY[bIdx][c] = p.y;
        bucketSize[bIdx][c] = p.size + sizeBoost;
        counts[bIdx] = c + 1;

        if (extraGlow > 0.04 && glowCount < PARTICLE_COUNT) {
          glowX[glowCount] = p.x;
          glowY[glowCount] = p.y;
          glowAlpha[glowCount] = extraGlow;
          glowCount++;
        }
      }

      ctx.globalAlpha = canvasFadeOut;

      for (let b = 0; b < 4; b++) {
        const cnt = counts[b];
        if (cnt === 0) continue;
        ctx.fillStyle = PALETTE[b];
        const xs = bucketX[b];
        const ys = bucketY[b];
        const ss = bucketSize[b];
        for (let i = 0; i < cnt; i++) {
          const s = ss[i];
          ctx.fillRect(Math.round(xs[i] - s * 0.5), Math.round(ys[i] - s * 0.5), s, s);
        }
      }

      if (glowCount > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < glowCount; i++) {
          const a = glowAlpha[i];
          if (a <= 0.03) continue;
          ctx.fillStyle = `rgba(255,255,255,${Math.min(0.26, a * 0.44)})`;
          ctx.fillRect(Math.round(glowX[i] - 3.5), Math.round(glowY[i] - 3.5), 7, 7);
        }
        ctx.restore();
      }

      if (inShield && shieldGlint1Active) {
        const lineY = cy + shieldGlint1Y * shieldScale;
        const halfW = shieldScale * 0.62;
        const edgeFade = Math.sin(shieldGlint1 * Math.PI);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sheenGrad = ctx.createLinearGradient(cx - halfW, lineY, cx + halfW, lineY);
        sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
        sheenGrad.addColorStop(0.25, `rgba(220,220,232,${0.09 * edgeFade})`);
        sheenGrad.addColorStop(0.5, `rgba(255,255,255,${0.2 * edgeFade})`);
        sheenGrad.addColorStop(0.75, `rgba(220,220,232,${0.09 * edgeFade})`);
        sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(cx - halfW, Math.round(lineY - 1), halfW * 2, 2);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [initialCompleted, replayToken]);

  const handleSkip = () => {
    skipTriggeredRef.current = true;
    const canvas = canvasRef.current as (HTMLCanvasElement & { __skipIntro?: () => void }) | null;
    canvas?.__skipIntro?.();
    setShowSkip(false);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 block h-full w-full pointer-events-none"
      />
      {showSkip && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed bottom-6 right-7 z-30 font-display text-[10px] font-medium tracking-[0.2em] text-white/90 opacity-25 transition-opacity duration-200 hover:opacity-70 focus-visible:opacity-90 focus-visible:outline-none cursor-pointer"
        >
          SKIP
        </button>
      )}
    </>
  );
}
