import grailShieldUrl from '../assets/grail-shield.svg';

export interface SampledPoint {
  /** Normalized X coordinate relative to shape scale (-1..1 approx) */
  x: number;
  /** Normalized Y coordinate relative to shape scale (-1..1 approx) */
  y: number;
  /** Relative brightness / importance (0..1) */
  lum: number;
  /** Optional edge index for Stage 3 traveling neural impulses */
  edgeIndex?: number;
  /** Optional parametric position along edge (0..1) */
  edgeT?: number;
  /** Optional node index for Stage 3 arrival flash synchronization */
  nodeIndex?: number;
  /** Optional flag indicating node core/ring vs edge/orbit particle */
  isNode?: boolean;
  /** Optional flag for crisp outer node halo ring */
  isHalo?: boolean;
  /** Optional ellipse index & base angle for gentle orbital drift */
  ellipseIndex?: number;
  ellipseAngle?: number;
}

export interface NeuroNode {
  /** Viewport-normalized X (-1..1 stretches across full width) */
  x: number;
  /** Viewport-normalized Y (-1..1 stretches across full height) */
  y: number;
  /** Node radius in px multiplier relative to minDim */
  r: number;
  /** Brightness 0..1 */
  imp: number;
  /** True for bright ringed inner core orbs */
  core?: boolean;
  /** True for blazing central anchor */
  mega?: boolean;
}

export interface NeuroEllipse {
  cx: number;
  cy: number;
  rx: number; // fraction of half-width
  ry: number; // fraction of half-height
  angle: number; // radians
  speed: number; // gentle slow drift
  alpha: number;
}

export interface NeuroGraphData {
  points: SampledPoint[];
  nodes: NeuroNode[];
  edges: Array<[number, number, number]>; // [fromIdx, toIdx, alpha]
  ellipses: NeuroEllipse[];
  edgeCount: number;
  nodeCount: number;
  edgePhases: number[];
  edgeSpeeds: number[];
  edgeTargetNodes: number[];
  nodePhases: number[];
}

export interface BlackHoleOrbit {
  /** 0 = photon ring, 1 = wide accretion disk band, 2 = smooth lensed upper/lower arch, 3 = outer field dust */
  kind: 0 | 1 | 2 | 3;
  radius: number;
  angle: number;
  speed: number;
  yTilt: number;
  verticalSign: 1 | -1;
  lum: number;
  arcSpread: number;
}

/** Deterministic PRNG (Mulberry32) so particle distribution stays clean and balanced. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 2D curl-like flow field derived from layered trigonometric noise. */
export function sampleCurlNoise(x: number, y: number, t: number): [number, number] {
  const s = 0.004;
  const nx = x * s;
  const ny = y * s;
  const d = 0.015;

  const field = (px: number, py: number) =>
    Math.sin(px * 1.37 + t * 0.62) * Math.cos(py * 1.19 - t * 0.48) +
    0.52 * Math.sin((px - py) * 1.93 + t * 0.88) +
    0.28 * Math.cos((px + py) * 2.41 - t * 0.56);

  const fxp = field(nx + d, ny);
  const fxn = field(nx - d, ny);
  const fyp = field(nx, ny + d);
  const fyn = field(nx, ny - d);

  const dFdx = (fxp - fxn) / (2 * d);
  const dFdy = (fyp - fyn) / (2 * d);

  return [dFdy, -dFdx];
}

function shuffleAndFit(points: SampledPoint[], targetCount: number, rng: () => number): SampledPoint[] {
  if (points.length === 0) {
    return Array.from({ length: targetCount }, () => ({ x: 0, y: 0, lum: 0.7 }));
  }
  const copy = points.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  if (copy.length >= targetCount) {
    return copy.slice(0, targetCount);
  }

  const out = copy.slice();
  let idx = 0;
  while (out.length < targetCount) {
    const base = copy[idx % copy.length];
    out.push({
      x: base.x + (rng() - 0.5) * 0.004,
      y: base.y + (rng() - 0.5) * 0.004,
      lum: Math.max(0.25, Math.min(1, base.lum + (rng() - 0.5) * 0.14)),
      edgeIndex: base.edgeIndex,
      edgeT: base.edgeT,
      nodeIndex: base.nodeIndex,
      isNode: base.isNode,
      isHalo: base.isHalo,
      ellipseIndex: base.ellipseIndex,
      ellipseAngle: base.ellipseAngle,
    });
    idx++;
  }
  return out;
}

/**
 * Generate parametric orbital tracks synchronized tightly with the volumetric
 * Gargantua-class black hole renderer in IntroSandCanvas.
 */
export function buildBlackHoleOrbits(count: number): BlackHoleOrbit[] {
  const rng = createRng(104729);
  const orbits: BlackHoleOrbit[] = [];

  for (let i = 0; i < count; i++) {
    const r = rng();
    if (r < 0.2) {
      // Razor-sharp bright photon sphere ring kissing the event horizon edge
      orbits.push({
        kind: 0,
        radius: 0.302 + Math.pow(rng(), 2.2) * 0.025 * (rng() < 0.5 ? 1 : -0.35),
        angle: rng() * Math.PI * 2,
        speed: 1.2 + rng() * 0.45,
        yTilt: 1,
        verticalSign: 1,
        lum: 0.88 + rng() * 0.12,
        arcSpread: 0,
      });
    } else if (r < 0.42) {
      // Smooth upper & lower gravitationally lensed Einstein arches seamlessly rising from disk wings
      const upper = rng() < 0.56 ? -1 : 1;
      const spread = Math.pow(rng(), 1.9);
      orbits.push({
        kind: 2,
        radius: 0.318 + spread * (upper === -1 ? 0.19 : 0.12),
        angle: rng() * Math.PI,
        speed: 0.46 + rng() * 0.24,
        yTilt: 0.96 + spread * 0.12,
        verticalSign: upper as 1 | -1,
        lum: Math.max(0.32, 0.96 - spread * 0.58 + (rng() - 0.5) * 0.1),
        arcSpread: (rng() - 0.5) * 0.02,
      });
    } else if (r < 0.9) {
      // Wide sleek tilted accretion disk streaks cutting cleanly across the black sphere equator
      const t = Math.pow(rng(), 1.32);
      const radius = 0.325 + t * 1.18;
      orbits.push({
        kind: 1,
        radius,
        angle: rng() * Math.PI * 2,
        speed: (0.95 / Math.pow(radius + 0.15, 0.82)) * (0.86 + rng() * 0.28),
        yTilt: 0.088 + t * 0.032,
        verticalSign: 1,
        lum: Math.max(0.24, 1.0 - t * 0.68 + (rng() - 0.5) * 0.15),
        arcSpread: (rng() - 0.5) * (0.016 + (1 - t) * 0.022),
      });
    } else {
      // Faint outer infall sparks & warped background dust
      const t = rng();
      const radius = 0.95 + t * 0.95;
      orbits.push({
        kind: 3,
        radius,
        angle: rng() * Math.PI * 2,
        speed: 0.18 + rng() * 0.18,
        yTilt: 0.18 + rng() * 0.5,
        verticalSign: 1,
        lum: 0.18 + rng() * 0.32,
        arcSpread: (rng() - 0.5) * 0.1,
      });
    }
  }
  return orbits;
}

/**
 * Load src/assets/grail-shield.svg onto an offscreen canvas and densely sample
 * bright metallic stroke pixels (skipping the #0D0D0F dark interior fill).
 */
export async function sampleGrailShieldPoints(count: number): Promise<SampledPoint[]> {
  const rng = createRng(202609);
  const w = 420;
  const h = 560;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load grail-shield.svg'));
      image.src = grailShieldUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return buildFallbackShieldPoints(count, rng);

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const brightRaw: SampledPoint[] = [];
    const secondaryRaw: SampledPoint[] = [];
    const maxDim = Math.max(w, h);

    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const idx = (y * w + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a < 100) continue;

        const lum = (r + g + b) / (3 * 255);
        if (lum < 0.36) continue;

        const nx = (x - w / 2) / (maxDim * 0.44) + (rng() - 0.5) * 0.0025;
        const ny = (y - h / 2) / (maxDim * 0.44) + (rng() - 0.5) * 0.0025;
        const pt: SampledPoint = { x: nx, y: ny, lum: Math.min(1, lum * 1.04) };

        if (lum >= 0.78) {
          brightRaw.push(pt);
        } else {
          secondaryRaw.push(pt);
        }
      }
    }

    if (brightRaw.length + secondaryRaw.length < 400) {
      return buildFallbackShieldPoints(count, rng);
    }

    const brightBudget = Math.min(brightRaw.length, Math.round(count * 0.76));
    const secondaryBudget = count - brightBudget;
    const pickedBright = shuffleAndFit(brightRaw, brightBudget, rng);
    const pickedSecondary = shuffleAndFit(secondaryRaw, secondaryBudget, rng);
    return shuffleAndFit([...pickedBright, ...pickedSecondary], count, rng);
  } catch {
    return buildFallbackShieldPoints(count, rng);
  }
}

function buildFallbackShieldPoints(count: number, rng: () => number): SampledPoint[] {
  const raw: SampledPoint[] = [];
  const pushLine = (x1: number, y1: number, x2: number, y2: number, steps: number, lum: number) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      raw.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, lum });
    }
  };
  pushLine(-0.46, -0.45, 0.46, -0.45, 180, 0.96);
  pushLine(-0.46, -0.45, -0.46, 0.06, 140, 0.96);
  pushLine(0.46, -0.45, 0.46, 0.06, 140, 0.96);
  pushLine(-0.46, 0.06, 0, 0.62, 180, 0.96);
  pushLine(0.46, 0.06, 0, 0.62, 180, 0.96);
  pushLine(0, -0.9, 0, -0.45, 100, 0.94);
  pushLine(0, 0.62, 0, 0.92, 70, 0.96);
  return shuffleAndFit(raw, count, rng);
}

/**
 * Build Stage 3 "ПСИХОЛОГ / Neurograph" stretched across the FULL viewport
 * to match the user's attached reference image:
 * - Blazing dense inner core cluster (~22 glowing ringed orbs)
 * - Far-flung wide-margin satellite nodes shooting toward left/right/top/bottom corners
 * - Wide sweeping tilted orbital ellipses
 * - Hair-thin radial rays & outer constellation web fans
 */
export function buildNeuroGraphData(count: number): NeuroGraphData {
  const rng = createRng(882137);

  // Normalized to viewport half-width (-1..1) & half-height (-1..1)
  const nodes: NeuroNode[] = [
    // === Blazing Core Cluster (0..19) ===
    { x: -0.006, y: 0.08, r: 0.044, imp: 1.0, core: true, mega: true },   // 0: Primary blazing center orb
    { x: -0.032, y: -0.16, r: 0.034, imp: 1.0, core: true, mega: true },  // 1: Upper twin bright glow
    { x: 0.015, y: -0.155, r: 0.032, imp: 1.0, core: true, mega: true },  // 2: Upper twin bright glow R
    { x: 0.075, y: 0.065, r: 0.034, imp: 1.0, core: true, mega: true },   // 3: Lower-right bright core
    { x: -0.135, y: -0.145, r: 0.029, imp: 0.98, core: true },            // 4
    { x: 0.045, y: -0.065, r: 0.026, imp: 0.98, core: true },             // 5
    { x: -0.08, y: -0.03, r: 0.022, imp: 0.95, core: true },              // 6
    { x: -0.14, y: 0.075, r: 0.025, imp: 0.96, core: true },              // 7
    { x: -0.085, y: 0.165, r: 0.023, imp: 0.95, core: true },             // 8
    { x: 0.02, y: 0.25, r: 0.028, imp: 0.96, core: true },                // 9
    { x: 0.11, y: 0.19, r: 0.025, imp: 0.95, core: true },                // 10
    { x: 0.145, y: -0.04, r: 0.029, imp: 0.98, core: true },              // 11
    { x: 0.115, y: -0.195, r: 0.021, imp: 0.92, core: true },             // 12
    { x: 0.038, y: -0.26, r: 0.022, imp: 0.94, core: true },              // 13
    { x: -0.065, y: -0.29, r: 0.017, imp: 0.88, core: true },             // 14
    { x: 0.225, y: -0.02, r: 0.025, imp: 0.96, core: true },              // 15: Mid-right bright ringed orb
    { x: 0.095, y: 0.34, r: 0.019, imp: 0.9, core: true },                // 16
    { x: -0.02, y: 0.36, r: 0.016, imp: 0.86, core: true },               // 17
    { x: -0.165, y: -0.26, r: 0.017, imp: 0.86, core: true },             // 18
    { x: 0.145, y: 0.11, r: 0.018, imp: 0.9, core: true },                // 19

    // === Far-Flung Outer Satellites stretching edge-to-edge (20..36) ===
    { x: -0.82, y: 0.56, r: 0.02, imp: 0.85 },    // 20: Far lower-left signature ray spike
    { x: -0.58, y: 0.34, r: 0.011, imp: 0.68 },   // 21: Left mid-lower relay
    { x: -0.45, y: 0.23, r: 0.012, imp: 0.72 },   // 22: Left inner relay
    { x: -0.66, y: 0.05, r: 0.012, imp: 0.65 },   // 23: Mid-left rim
    { x: -0.61, y: -0.44, r: 0.014, imp: 0.7 },   // 24: Upper-left outer rim
    { x: -0.35, y: -0.85, r: 0.013, imp: 0.68 },  // 25: Far top-left spike
    { x: 0.095, y: -0.78, r: 0.018, imp: 0.76 },  // 26: Top center-right halo node
    { x: 0.44, y: -0.82, r: 0.015, imp: 0.7 },    // 27: Top-right apex
    { x: 0.64, y: -0.38, r: 0.012, imp: 0.66 },   // 28: Upper-right outer star
    { x: 0.85, y: -0.22, r: 0.019, imp: 0.8 },    // 29: Far right upper spike
    { x: 0.73, y: -0.05, r: 0.014, imp: 0.7 },    // 30: Far right mid-spike
    { x: 0.61, y: 0.28, r: 0.011, imp: 0.62 },    // 31: Lower-right outer star
    { x: 0.28, y: 0.54, r: 0.025, imp: 0.9 },     // 32: Lower-right signature radiating hub
    { x: -0.1, y: 0.66, r: 0.014, imp: 0.72 },    // 33: Bottom-left low star
    { x: 0.19, y: 0.82, r: 0.01, imp: 0.6 },      // 34: Bottom low stray
    { x: -0.37, y: 0.68, r: 0.011, imp: 0.62 },   // 35: Lower-left outer stray
    { x: -0.31, y: -0.45, r: 0.011, imp: 0.65 },  // 36: Upper-left inner satellite
  ];

  // Sweeping wide tilted elliptical orbital rings mirroring the photo's geometry
  const ellipses: NeuroEllipse[] = [
    { cx: 0.0, cy: 0.02, rx: 0.62, ry: 0.86, angle: -0.08, speed: 0.05, alpha: 0.22 },
    { cx: 0.01, cy: 0.03, rx: 0.48, ry: 0.72, angle: 0.46, speed: -0.06, alpha: 0.18 },
    { cx: -0.02, cy: 0.04, rx: 0.74, ry: 0.34, angle: -0.52, speed: 0.045, alpha: 0.16 },
    { cx: 0.02, cy: 0.02, rx: 0.66, ry: 0.26, angle: 0.38, speed: -0.055, alpha: 0.18 },
    { cx: 0.0, cy: 0.04, rx: 0.36, ry: 0.56, angle: -0.22, speed: 0.08, alpha: 0.24 },
    { cx: 0.0, cy: 0.02, rx: 0.32, ry: 0.46, angle: 0.94, speed: -0.075, alpha: 0.22 },
    { cx: 0.0, cy: 0.04, rx: 0.28, ry: 0.38, angle: 0.18, speed: 0.11, alpha: 0.28 },
    { cx: -0.01, cy: 0.04, rx: 0.22, ry: 0.3, angle: -0.78, speed: -0.1, alpha: 0.3 },
    { cx: 0.01, cy: 0.03, rx: 0.19, ry: 0.25, angle: 0.62, speed: 0.13, alpha: 0.26 },
  ];

  // Rich radial rays & core spiderweb connections matching the reference screenshot
  const edges: Array<[number, number, number]> = [
    // Far-left signature ray bundle converging on node 20
    [20, 21, 0.42], [20, 22, 0.36], [20, 7, 0.26], [20, 8, 0.22], [20, 23, 0.24],
    [21, 22, 0.3], [21, 7, 0.22], [22, 4, 0.22], [22, 6, 0.2], [23, 24, 0.22], [23, 7, 0.22],
    // Upper-left & top fan
    [24, 4, 0.22], [24, 36, 0.28], [24, 25, 0.2], [25, 36, 0.26], [25, 14, 0.22], [25, 1, 0.22],
    [26, 1, 0.26], [26, 2, 0.24], [26, 13, 0.26], [26, 27, 0.2],
    // Top-right & far-right spike fan converging toward 29, 30
    [27, 12, 0.24], [27, 29, 0.22], [27, 28, 0.24], [28, 15, 0.24], [29, 15, 0.34], [29, 11, 0.24],
    [29, 30, 0.26], [30, 15, 0.26], [30, 10, 0.2], [30, 31, 0.2], [29, 31, 0.18],
    // Lower-right radiating spider hub (node 32) connecting up into core
    [32, 0, 0.26], [32, 3, 0.34], [32, 9, 0.3], [32, 10, 0.34], [32, 16, 0.32], [32, 19, 0.24],
    [32, 15, 0.24], [32, 31, 0.22], [32, 34, 0.2], [32, 33, 0.18],
    // Lower stray spikes
    [33, 17, 0.2], [33, 8, 0.2], [35, 8, 0.22], [35, 21, 0.18],
    // Dense inner core web tying all ~20 orbs together
    [0, 1, 0.32], [0, 2, 0.3], [0, 3, 0.38], [0, 5, 0.32], [0, 6, 0.34], [0, 7, 0.3],
    [0, 8, 0.32], [0, 9, 0.32], [0, 10, 0.28], [0, 11, 0.26], [0, 19, 0.3],
    [1, 2, 0.4], [1, 4, 0.32], [1, 5, 0.32], [1, 6, 0.28], [1, 13, 0.28], [1, 14, 0.26],
    [2, 5, 0.3], [2, 11, 0.28], [2, 12, 0.26], [2, 13, 0.3],
    [3, 5, 0.28], [3, 9, 0.3], [3, 10, 0.34], [3, 11, 0.3], [3, 15, 0.32], [3, 19, 0.36],
    [4, 6, 0.28], [4, 7, 0.3], [4, 18, 0.28], [4, 36, 0.24],
    [6, 7, 0.28], [7, 8, 0.32], [8, 9, 0.3], [8, 17, 0.24], [9, 16, 0.3], [10, 16, 0.26],
    [11, 12, 0.28], [11, 15, 0.36], [12, 13, 0.28], [13, 14, 0.24], [15, 19, 0.28],
    [16, 17, 0.24], [14, 18, 0.22], [18, 36, 0.22],
  ];

  // Build crisp pixel-sand distribution matching the monochrome density of the black hole & shield
  const points: SampledPoint[] = [];
  const nodeBudget = Math.floor(count * 0.34);
  const ellipseBudget = Math.floor(count * 0.32);
  const edgeBudget = count - nodeBudget - ellipseBudget;

  // Tighter, crisper core orbs & distinct dotted rings (no overcrowded glowing blobs)
  const totalWeight = nodes.reduce((acc, n) => acc + Math.pow(n.r, 1.55) * (n.core ? 1.3 : 0.78), 0);
  nodes.forEach((n, nodeIndex) => {
    const share = Math.max(20, Math.round(((Math.pow(n.r, 1.55) * (n.core ? 1.3 : 0.78)) / totalWeight) * nodeBudget));
    const haloCount = n.core ? Math.round(share * 0.42) : Math.round(share * 0.34);
    const coreCount = share - haloCount;

    for (let i = 0; i < coreCount; i++) {
      const a = rng() * Math.PI * 2;
      const dist = n.r * 0.8 * Math.pow(rng(), 0.72);
      points.push({
        x: n.x + Math.cos(a) * dist,
        y: n.y + Math.sin(a) * dist * 1.36, // compensate aspect slightly on 16:9
        lum: Math.min(0.98, n.imp * (0.64 + (1 - dist / (n.r * 0.8)) * 0.34)),
        nodeIndex,
        isNode: true,
      });
    }

    for (let i = 0; i < haloCount; i++) {
      const a = (i / haloCount) * Math.PI * 2 + (rng() - 0.5) * 0.08;
      const mult = n.mega && i % 2 === 0 ? 1.62 : 1.24;
      points.push({
        x: n.x + Math.cos(a) * n.r * mult,
        y: n.y + Math.sin(a) * n.r * mult * 1.36,
        lum: n.core ? 0.78 : 0.58,
        nodeIndex,
        isNode: true,
        isHalo: true,
      });
    }
  });

  // Sand particles gliding along the sweeping orbital ellipses (echoing the black hole disk)
  const perEllipse = Math.floor(ellipseBudget / ellipses.length);
  ellipses.forEach((el, ellipseIndex) => {
    const ca = Math.cos(el.angle);
    const sa = Math.sin(el.angle);
    for (let i = 0; i < perEllipse; i++) {
      const t = (i / perEllipse) * Math.PI * 2 + (rng() - 0.5) * 0.06;
      const ex = Math.cos(t) * el.rx;
      const ey = Math.sin(t) * el.ry;
      points.push({
        x: el.cx + ex * ca - ey * sa,
        y: el.cy + ex * sa + ey * ca,
        lum: 0.3 + rng() * 0.44,
        isNode: false,
        ellipseIndex,
        ellipseAngle: t,
      });
    }
  });

  // Sand particles streaming along the straight constellation rays (carrying traveling impulses!)
  const perEdge = Math.max(12, Math.floor(edgeBudget / edges.length));
  edges.forEach(([aIdx, bIdx, alpha], edgeIndex) => {
    const a = nodes[aIdx];
    const b = nodes[bIdx];
    for (let i = 0; i < perEdge; i++) {
      const t = Math.max(0.03, Math.min(0.97, i / Math.max(1, perEdge - 1) + (rng() - 0.5) * 0.02));
      points.push({
        x: a.x + (b.x - a.x) * t + (rng() - 0.5) * 0.0025,
        y: a.y + (b.y - a.y) * t + (rng() - 0.5) * 0.0025,
        lum: Math.min(0.85, 0.28 + alpha * 0.8 + rng() * 0.14),
        edgeIndex,
        edgeT: t,
        isNode: false,
      });
    }
  });

  const edgePhases = edges.map((_, i) => (i * 0.19) % 1.2);
  const edgeSpeeds = edges.map(() => 0.42 + rng() * 0.38);
  const edgeTargetNodes = edges.map(([, bIdx]) => bIdx);
  const nodePhases = nodes.map(() => rng() * Math.PI * 2);

  return {
    points: shuffleAndFit(points, count, rng),
    nodes,
    edges,
    ellipses,
    edgeCount: edges.length,
    nodeCount: nodes.length,
    edgePhases,
    edgeSpeeds,
    edgeTargetNodes,
    nodePhases,
  };
}

/**
 * Sample the final "ALEZ" wordmark onto an offscreen canvas with exact 0.25em tracking
 * and return pixel coordinates in viewport CSS pixels so particles lock straight onto
 * the final HTML/vector text overlay.
 */
export function sampleAlezTextPoints(
  count: number,
  viewportW: number,
  viewportH: number,
  fontSizePx: number,
  centerY: number,
): SampledPoint[] {
  const rng = createRng(991177);
  const w = Math.max(320, Math.min(1400, Math.round(viewportW)));
  const h = Math.max(120, Math.round(fontSizePx * 2.2));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return Array.from({ length: count }, () => ({ x: viewportW / 2, y: centerY, lum: 1 }));
  }

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `800 ${fontSizePx}px "Unbounded", "Manrope", system-ui, sans-serif`;

  const letters = ['A', 'L', 'E', 'Z'];
  const tracking = fontSizePx * 0.18;
  const widths = letters.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, lw) => sum + lw, 0) + tracking * (letters.length - 1);

  let cursorX = (w - totalWidth) / 2;
  const baselineY = h / 2;
  letters.forEach((ch, idx) => {
    ctx.fillText(ch, cursorX, baselineY);
    cursorX += widths[idx] + tracking;
  });

  const data = ctx.getImageData(0, 0, w, h).data;
  const raw: SampledPoint[] = [];
  const step = Math.max(1, Math.round(fontSizePx / 56));
  const offsetX = (viewportW - w) / 2;
  const offsetY = centerY - h / 2;

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 120) {
        const edgeBoost = a < 235 ? 0.98 : 0.74 + rng() * 0.26;
        raw.push({
          x: offsetX + x + (rng() - 0.5) * step * 0.4,
          y: offsetY + y + (rng() - 0.5) * step * 0.4,
          lum: edgeBoost,
        });
      }
    }
  }

  return shuffleAndFit(raw, count, rng);
}
