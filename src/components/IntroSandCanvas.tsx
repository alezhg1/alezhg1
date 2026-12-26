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
  /** Fired once the sand assembly locks onto "ALEZ" (~9.3s) or when skipped. */
  onComplete: (skipped?: boolean) => void;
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
const T_SHIELD_END = 5.1;
const T_NEURO_END = 7.75;
const T_ALEZ_END = 9.3;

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

    let mode: 'intro' | 'ambient' = initialCompleted ? 'ambient' : 'intro';
    let elapsed = mode === 'ambient' ? T_ALEZ_END : 0;
    let completionFired = mode === 'ambient';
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
      emitOverlayOpacity(0);
      setShowSkip(false);
      if (!completionFired) {
        completionFired = true;
        onCompleteRef.current(true);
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

      ctx.fillStyle = '#070709';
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
      // Cohesive centerpiece scale matching the black hole & shield proportions
      const neuroHalfW = Math.min(width * 0.34, Math.max(255, minDim * 0.52));
      const neuroHalfH = Math.min(height * 0.34, Math.max(200, minDim * 0.4));

      const tiltRad = -0.192; // -11 deg cinematic tilt
      const tiltCos = Math.cos(tiltRad);
      const tiltSin = Math.sin(tiltRad);
      const ehRadius = bhScale * 0.295;

      const inShield = elapsed >= T_BH_END && elapsed < T_SHIELD_END;
      const inNeuro = elapsed >= T_SHIELD_END && elapsed < T_NEURO_END;
      const inAlez = elapsed >= T_NEURO_END;
      // Unified silky continuous morphs between every stage (no bursts, fog overlays, or bounce)
      const bhFadeIn = Math.pow(smoothstep(0.0, 1.05, elapsed), 1.45);
      const bhToShieldT = smoothstep(2.25, 3.25, elapsed);
      const inBhOrMorph = elapsed < 3.25;
      const shieldToNeuroT = smoothstep(4.55, 5.45, elapsed);
      const inShieldToNeuro = elapsed >= 4.55 && elapsed < 5.45;
      const neuroToAlezT = smoothstep(7.17, 8.3, elapsed);
      const inNeuroToAlez = elapsed >= 7.17;

      // Stage 2: Single downward metallic sheen sweep, then silky morph straight into pure pixel-sand neurograph
      const shieldGlint1 = inShield ? (elapsed - 3.72) / 0.8 : -1;
      const shieldGlint1Y = -1.08 + shieldGlint1 * 2.16;
      const shieldGlint1Active = shieldGlint1 >= 0 && shieldGlint1 <= 1;

      // Stage 3: Pure pixel-sand neurograph impulse flashes
      const neuroActive = inNeuro || inShieldToNeuro
        ? smoothstep(5.05, 5.7, elapsed) * (1 - neuroToAlezT)
        : 0;

      if (inNeuro || inShieldToNeuro) {
        const flashDecay = Math.exp(-3.4 * dt);
        for (let n = 0; n < neuroData.nodeCount; n++) {
          nodeFlash[n] *= flashDecay;
        }
        const neuroClock = elapsed - T_SHIELD_END;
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
      const alezFadeIn = inAlez ? smoothstep(8.65, 9.25, elapsed) : 0;
      const canvasFadeOut = inAlez ? 1 - smoothstep(8.73, 9.43, elapsed) : 1;
      emitOverlayOpacity(alezFadeIn);

      if (elapsed >= T_ALEZ_END && !completionFired) {
        completionFired = true;
        setShowSkip(false);
        onCompleteRef.current(false);
      }
      if (elapsed >= T_ALEZ_END + 0.35) {
        mode = 'ambient';
        return;
      }

      const spring = inBhOrMorph
        ? 11 + smoothstep(0.0, 0.9, elapsed) * 14
        : inShieldToNeuro
          ? 12 + smoothstep(4.55, 5.45, elapsed) * 8
          : inShield
            ? 24
            : inNeuroToAlez
              ? 12 + smoothstep(7.17, 8.6, elapsed) * 8
              : 18;

      // Critically damped across all morphs (c >= 2*sqrt(k)) so every stage settles cleanly like magnetic sand
      const dampRate = inBhOrMorph
        ? 7.4
        : inShieldToNeuro || inNeuroToAlez
          ? 2.08 * Math.sqrt(spring)
          : 6.8;
      const damping = Math.exp(-dampRate * dt);

      const curlStrength = inBhOrMorph
        ? 14 + Math.sin(bhToShieldT * Math.PI) * 52
        : inShieldToNeuro
          ? Math.sin(shieldToNeuroT * Math.PI) * 44
          : inNeuroToAlez
            ? Math.sin(neuroToAlezT * Math.PI) * 26
            : 6;

      const counts = [0, 0, 0, 0];
      let glowCount = 0;

      const shieldReady = shieldPoints.length > 0;
      const neuroPoints = neuroData.points;
      const neuroEllipses = neuroData.ellipses;
      const neuroEdges = neuroData.edgeCount;
      const neuroClock = elapsed - T_SHIELD_END;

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
        } else if (inShield && !inShieldToNeuro) {
          if (shieldReady) {
            const sp = shieldPoints[i];
            const breath = 1 + Math.sin(elapsed * 1.4) * 0.004;
            tx = cx + sp.x * shieldScale * breath;
            ty = cy + sp.y * shieldScale * breath;
            lum = sp.lum;

            if (shieldGlint1Active) {
              const d1 = Math.abs(sp.y - shieldGlint1Y);
              if (d1 < 0.095) {
                const intensity = 1 - d1 / 0.095;
                lum = Math.min(1, lum + intensity * 0.72);
                sizeBoost = intensity * 0.85;
                extraGlow = intensity * 0.48;
              }
            }
          } else {
            tx = cx;
            ty = cy;
            lum = 0.5;
          }
        } else {
          // Pure crisp pixel-sand neurograph with orbiting ellipse dust & traveling pulses,
          // morphing smoothly from the shield (shieldToNeuroT) and straight into ALEZ (neuroToAlezT).
          const np = neuroPoints[i];
          const breath = 1 + Math.sin(elapsed * 1.2 + (np.nodeIndex ?? 0) * 0.22) * 0.008;
          let relX = np.x;
          let relY = np.y;

          if (np.ellipseIndex !== undefined && np.ellipseAngle !== undefined) {
            const el = neuroEllipses[np.ellipseIndex];
            const theta = np.ellipseAngle + neuroClock * el.speed * 1.65;
            const ex = Math.cos(theta) * el.rx;
            const ey = Math.sin(theta) * el.ry;
            const ca = Math.cos(el.angle);
            const sa = Math.sin(el.angle);
            relX = el.cx + ex * ca - ey * sa;
            relY = el.cy + ex * sa + ey * ca;
          }

          const nx = cx + relX * neuroHalfW * breath;
          const ny = cy + relY * neuroHalfH * breath;
          let nLum = np.lum;

          if (neuroToAlezT < 0.99) {
            if (np.isNode && np.nodeIndex !== undefined) {
              const basePulse = 0.86 + 0.14 * Math.sin(elapsed * 2.4 + neuroData.nodePhases[np.nodeIndex]);
              const arrival = nodeFlash[np.nodeIndex];
              nLum = Math.min(1, nLum * basePulse + arrival * 0.36);
              if (np.isHalo) {
                sizeBoost = arrival * 0.2;
                extraGlow = arrival * 0.14 * (1 - neuroToAlezT);
              } else {
                sizeBoost = arrival * 0.3;
                extraGlow = ((nLum > 0.9 ? 0.12 : 0) + arrival * 0.2) * (1 - neuroToAlezT);
              }
            } else if (np.edgeIndex !== undefined && np.edgeT !== undefined) {
              const ei = np.edgeIndex % neuroEdges;
              const head = ((neuroClock * neuroData.edgeSpeeds[ei] + neuroData.edgePhases[ei]) % 1.35) - 0.15;
              const dPulse = Math.abs(np.edgeT - head);
              if (dPulse < 0.14) {
                const intensity = (1 - dPulse / 0.14) * neuroActive;
                nLum = Math.min(1, nLum + intensity * 0.62);
                sizeBoost = intensity * 0.42;
                extraGlow = intensity * 0.24;
              }
            }
          }

          if (inShieldToNeuro && shieldReady) {
            const sp = shieldPoints[i];
            const shX = cx + sp.x * shieldScale;
            const shY = cy + sp.y * shieldScale;
            tx = shX + (nx - shX) * shieldToNeuroT;
            ty = shY + (ny - shY) * shieldToNeuroT;
            lum = sp.lum * (1 - shieldToNeuroT) + nLum * shieldToNeuroT;
            extraGlow *= shieldToNeuroT;
            sizeBoost *= shieldToNeuroT;
          } else if (neuroToAlezT > 0) {
            const ap = alezPoints[i];
            tx = nx + (ap.x - nx) * neuroToAlezT;
            ty = ny + (ap.y - ny) * neuroToAlezT;
            lum = nLum * (1 - neuroToAlezT) + ap.lum * neuroToAlezT;
            if (elapsed > 8.4 && elapsed < 8.95) {
              extraGlow = Math.max(extraGlow, 0.12 * smoothstep(8.4, 8.7, elapsed) * (1 - alezFadeIn));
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

  useEffect(() => {
    if (!showSkip) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSkip]);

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
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#1D1D26] bg-[#0F0F13]/85 px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-[#F3F3F6]/75 whitespace-nowrap transition-colors duration-200 hover:border-[#3A3A4A] hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F3F3F6]/40 cursor-pointer"
        >
          Skip
        </button>
      )}
    </>
  );
}
