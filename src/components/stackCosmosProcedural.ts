import * as THREE from 'three';

export type PlanetArchetypeStyle =
  | 'gas_giant'
  | 'dense_atmosphere'
  | 'ice_giant'
  | 'rocky_cratered'
  | 'lava_nightside'
  | 'icy_cracked'
  | 'dwarf_void';

export type RingVariant = 'wide_multi' | 'thin_sharp' | 'double_gap';

export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash2d(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Tileable horizontal noise for seamless equirectangular sphere wrapping
function smoothNoiseTileX(x: number, y: number, periodX: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % periodX) + periodX) % periodX;
  const x1 = (x0 + 1) % periodX;
  const n00 = hash2d(x0, yi, seed);
  const n10 = hash2d(x1, yi, seed);
  const n01 = hash2d(x0, yi + 1, seed);
  const n11 = hash2d(x1, yi + 1, seed);
  return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v;
}

function fbmTileX(u: number, v: number, baseFreqX: number, baseFreqY: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let o = 0; o < octaves; o++) {
    sum += amp * smoothNoiseTileX(u * fx, v * fy, fx, seed + o * 73);
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

export function createGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.08, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.22, 'rgba(220, 224, 235, 0.34)');
  grad.addColorStop(0.48, 'rgba(140, 146, 162, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const STAR_NOISE_GLSL = /* glsl */ `
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    float nxy0 = mix(nx00, nx10, f.y);
    float nxy1 = mix(nx01, nx11, f.y);
    return mix(nxy0, nxy1, f.z);
  }

  float fbm(vec3 p) {
    float sum = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 5; i++) {
      sum += amp * noise3(p);
      p = p * 2.06 + vec3(17.1, 31.7, 11.3);
      amp *= 0.5;
    }
    return sum;
  }
`;

/**
 * Pitch-black deep-space sky sphere with subtle diagonal monochrome Milky Way dust band.
 */
export function createDeepSpaceBackdrop() {
  const geo = new THREE.SphereGeometry(2400, 48, 32);
  const uniforms = { uTime: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vDir;
      ${STAR_NOISE_GLSL}
      void main() {
        vec3 d = normalize(vDir);
        // Tilted galactic plane sweeping diagonally across the vacuum
        vec3 gNormal = normalize(vec3(0.32, 0.88, -0.35));
        float bandDist = abs(dot(d, gNormal));
        float band = exp(-bandDist * bandDist * 14.0);

        float cloud = fbm(d * 3.8 + vec3(uTime * 0.002));
        float rift = fbm(d * 8.4 - vec3(1.7, 4.1, 2.3));
        float dustLane = smoothstep(0.42, 0.68, rift) * exp(-bandDist * bandDist * 55.0);

        float milky = band * (0.042 + cloud * 0.055) * (1.0 - dustLane * 0.72);
        // Tiny faint distant cosmic haze patches
        float haze = pow(max(0.0, cloud - 0.52), 2.2) * 0.045;
        float lum = milky + haze;

        vec3 col = mix(vec3(0.0, 0.0, 0.0), vec3(0.78, 0.82, 0.90), clamp(lum, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return {
    mesh,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Crisp round anti-aliased pinpoint starfield with power-law astronomical magnitude distribution.
 */
export function createPinpointStarfield(
  count: number,
  minR: number,
  maxR: number,
  pixelRatio: number,
  seed: number,
) {
  const rng = createRng(seed);
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const brightness = new Float32Array(count);
  const phases = new Float32Array(count);
  const tints = new Float32Array(count);

  const gNormal = new THREE.Vector3(0.32, 0.88, -0.35).normalize();
  const tmp = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    // Bias ~35% of stars gently toward the galactic plane for authentic Milky Way density
    const inBand = rng() < 0.36;
    let theta = rng() * Math.PI * 2;
    let phi = Math.acos(2 * rng() - 1);
    const r = minR + Math.pow(rng(), 0.7) * (maxR - minR);

    tmp.set(
      Math.sin(phi) * Math.cos(theta),
      Math.cos(phi),
      Math.sin(phi) * Math.sin(theta),
    );
    if (inBand) {
      // Flatten gently toward galactic plane
      const dot = tmp.dot(gNormal);
      tmp.addScaledVector(gNormal, -dot * (0.68 + rng() * 0.24)).normalize();
    }

    positions[i * 3] = tmp.x * r;
    positions[i * 3 + 1] = tmp.y * r;
    positions[i * 3 + 2] = tmp.z * r;

    // Power-law stellar magnitude: many razor-tiny dim specks, very few crisp bright stars
    const m = Math.pow(rng(), 5.2);
    sizes[i] = 0.9 + m * 5.4;
    brightness[i] = 0.16 + Math.pow(rng(), 2.8) * 0.95 + m * 0.65;
    phases[i] = rng() * Math.PI * 2;
    tints[i] = rng();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aBright', new THREE.BufferAttribute(brightness, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aBright;
      attribute float aPhase;
      attribute float aTint;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vTint;

      void main() {
        float twinkle = 0.86 + 0.14 * sin(uTime * 1.4 + aPhase * 7.0);
        vAlpha = aBright * twinkle;
        vTint = aTint;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = clamp(aSize * uPixelRatio * (460.0 / max(180.0, -mvPos.z)), 1.0, 9.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      varying float vTint;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p) * 2.0;
        if (d > 1.0) discard;
        // Sharp pinpoint core + ultra-soft Airy skirt
        float core = exp(-d * d * 7.5);
        float halo = exp(-d * 3.0) * 0.25;
        float energy = (core + halo) * vAlpha;
        vec3 col = mix(vec3(0.84, 0.88, 0.96), vec3(1.0, 0.98, 0.94), vTint);
        gl_FragColor = vec4(col * energy, min(1.0, energy));
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  return {
    points,
    geometry: geo,
    uniforms,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Faint distant monochrome asteroid belt rendered via InstancedMesh.
 */
export function createAsteroidBelt(count: number, innerR: number, outerR: number, seed: number) {
  const rng = createRng(seed);
  const geo = new THREE.IcosahedronGeometry(0.45, 0);
  // Perturb vertices subtly so rocks aren't identical primitives
  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const scale = 0.72 + hash2d(i, 7, seed) * 0.56;
    posAttr.setXYZ(i, posAttr.getX(i) * scale, posAttr.getY(i) * scale * 0.8, posAttr.getZ(i) * scale);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x5c5c68,
    roughness: 0.94,
    metalness: 0.08,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const r = innerR + rng() * (outerR - innerR);
    const y = (rng() - 0.5) * 14;
    dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    dummy.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    const s = 0.35 + Math.pow(rng(), 2.2) * 1.45;
    dummy.scale.set(s, s * (0.65 + rng() * 0.5), s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    const shade = 0.32 + rng() * 0.5;
    c.setRGB(shade, shade, shade * 1.03);
    mesh.setColorAt(i, c);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

/**
 * Central monochrome HDR shader Star with boiling convective photosphere,
 * dark magnetic spots, limb darkening, turbulent plasma corona shell, and dual pulsing halos.
 */
export function createShaderStar(glowTex: THREE.CanvasTexture, radius: number, hdrGain: number) {
  const group = new THREE.Group();
  const uniforms = {
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uHdrGain: { value: hdrGain },
  };

  const starGeo = new THREE.SphereGeometry(radius, 72, 54);
  const starMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vObjPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vObjPos = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      uniform float uHdrGain;
      varying vec3 vObjPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      ${STAR_NOISE_GLSL}

      void main() {
        float t = uTime * 0.19;
        vec3 p = vObjPos * 3.6;

        // Domain-warped convective granulation cells
        vec3 warp = vec3(
          fbm(p + vec3(t * 0.65, -t * 0.35, t * 0.2)),
          fbm(p + vec3(-t * 0.42, t * 0.55, -t * 0.3) + 4.2),
          fbm(p + vec3(t * 0.28, t * 0.38, -t * 0.52) + 9.7)
        );
        float cells = fbm(p * 1.65 + warp * 1.75 - vec3(0.0, t * 0.45, 0.0));
        float fine = fbm(p * 5.1 - warp * 0.85 + vec3(t * 0.85));

        float ridge = pow(max(0.0, 1.0 - abs(cells * 2.0 - 1.0)), 2.5);
        float spots = smoothstep(0.28, 0.64, cells * 0.78 + fine * 0.25);

        float ndv = clamp(dot(normalize(vWorldNormal), normalize(vViewDir)), 0.0, 1.0);
        float limb = pow(ndv, 0.52);
        float rimFlare = pow(1.0 - ndv, 3.0);

        float surface = mix(0.24, 1.18, spots) + ridge * 0.68 + fine * 0.18;
        float coreBright = surface * (0.58 + 0.68 * limb) + rimFlare * (1.35 + uPulse * 0.5);
        float intensity = coreBright * (0.94 + uPulse * 0.18) * uHdrGain;

        vec3 col = mix(vec3(0.78, 0.81, 0.88), vec3(1.0, 1.0, 1.0), clamp(surface * 0.72 + rimFlare * 0.35, 0.0, 1.0));
        gl_FragColor = vec4(col * intensity, 1.0);
      }
    `,
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  group.add(starMesh);

  const coronaGeo = new THREE.SphereGeometry(radius * 1.32, 56, 42);
  const coronaMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 vObjPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vObjPos = normalize(position);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      uniform float uHdrGain;
      varying vec3 vObjPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      ${STAR_NOISE_GLSL}

      void main() {
        float ndv = abs(dot(normalize(vWorldNormal), normalize(vViewDir)));
        float edge = pow(1.0 - ndv, 2.2) * smoothstep(0.0, 0.42, ndv);
        float t = uTime * 0.28;
        vec3 q = vObjPos * 3.1;
        float streamers = fbm(q + vec3(t * 0.5, -t * 0.4, t * 0.22));
        float wisps = fbm(q * 2.5 - vec3(-t * 0.58, t * 0.48, t * 0.3));
        float rays = pow(clamp(streamers * 0.72 + wisps * 0.45, 0.0, 1.0), 1.6);

        float alpha = edge * (0.48 + rays * 0.95) * (0.86 + uPulse * 0.32);
        vec3 col = mix(vec3(0.75, 0.79, 0.88), vec3(1.0, 1.0, 1.0), rays);
        gl_FragColor = vec4(col * alpha * max(1.0, uHdrGain * 0.55), alpha);
      }
    `,
  });
  const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
  group.add(coronaMesh);

  const haloInnerMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloInner = new THREE.Sprite(haloInnerMat);
  haloInner.scale.set(radius * 5.2, radius * 5.2, 1);
  group.add(haloInner);

  const haloMainMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xd8dce8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMain = new THREE.Sprite(haloMainMat);
  haloMain.scale.set(radius * 10.2, radius * 10.2, 1);
  group.add(haloMain);

  const hitGeo = new THREE.SphereGeometry(radius * 1.4, 12, 12);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.layers.set(1);
  hitMesh.userData.clusterId = '__star__';
  group.add(hitMesh);

  return {
    group,
    starMesh,
    coronaMesh,
    haloInner,
    haloMain,
    hitMesh,
    uniforms,
    dispose: () => {
      starGeo.dispose();
      starMat.dispose();
      coronaGeo.dispose();
      coronaMat.dispose();
      haloInnerMat.dispose();
      haloMainMat.dispose();
      hitGeo.dispose();
      hitMat.dispose();
    },
  };
}

export interface PlanetTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture | null;
  dispose: () => void;
}

/**
 * Generates seamless monochrome equirectangular albedo, bump/height, and optional nightside magma maps.
 */
export function createPlanetTextureSet(
  seed: number,
  style: PlanetArchetypeStyle,
  baseTone: number,
  anisotropy: number,
  width = 512,
): PlanetTextureSet {
  const height = Math.floor(width / 2);
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(width, height);

  let emissiveCanvas: HTMLCanvasElement | null = null;
  let eCtx: CanvasRenderingContext2D | null = null;
  let eImg: ImageData | null = null;
  if (style === 'lava_nightside') {
    emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = width;
    emissiveCanvas.height = height;
    eCtx = emissiveCanvas.getContext('2d')!;
    eImg = eCtx.createImageData(width, height);
  }

  const rng = createRng(seed);
  // Pre-seed impact craters for rocky/moon/dwarf worlds
  const craters: Array<{ u: number; v: number; r: number; depth: number }> = [];
  if (style === 'rocky_cratered' || style === 'dwarf_void') {
    const craterCount = style === 'rocky_cratered' ? 62 : 28;
    for (let i = 0; i < craterCount; i++) {
      craters.push({
        u: rng(),
        v: 0.1 + rng() * 0.8,
        r: 0.015 + Math.pow(rng(), 2.2) * 0.085,
        depth: 0.35 + rng() * 0.65,
      });
    }
  }

  // Great oval storm vortices for gas giant
  const storms: Array<{ u: number; v: number; ru: number; rv: number }> = [];
  if (style === 'gas_giant') {
    for (let i = 0; i < 4; i++) {
      storms.push({
        u: rng(),
        v: 0.28 + rng() * 0.44,
        ru: 0.032 + rng() * 0.03,
        rv: 0.016 + rng() * 0.016,
      });
    }
  }

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const lat = (v - 0.5) * Math.PI;
    const polarFade = Math.abs(Math.sin(lat));

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;

      let val = baseTone;
      let bump = 128;
      let emis = 0;

      if (style === 'gas_giant') {
        const warp = fbmTileX(u, v, 8, 6, 4, seed + 13) * 0.065;
        const vy = v + warp;
        const bands =
          Math.sin(vy * 38.0) * 0.34 +
          Math.sin(vy * 79.0 + 1.4) * 0.18 +
          Math.cos(vy * 19.0 - 0.5) * 0.24;
        const turb = fbmTileX(u, vy, 12, 10, 4, seed + 97) - 0.5;
        let stormBoost = 0;
        for (const s of storms) {
          let du = Math.abs(u - s.u);
          if (du > 0.5) du = 1 - du;
          const dv = v - s.v;
          const dist = Math.hypot(du / s.ru, dv / s.rv);
          if (dist < 1.2) {
            const w = Math.cos(Math.min(1, dist / 1.2) * Math.PI * 0.5);
            stormBoost += w * w * (0.28 + 0.16 * Math.sin(dist * 7.5));
          }
        }
        val = baseTone + bands * 52 + turb * 44 + stormBoost * 58 - polarFade * 36;
        bump = 128 + bands * 24 + turb * 28;
      } else if (style === 'ice_giant') {
        const warp = fbmTileX(u, v, 6, 4, 3, seed + 31) * 0.04;
        const bands = Math.sin((v + warp) * 20.0) * 0.18 + Math.cos((v + warp) * 9.0) * 0.2;
        const streak = fbmTileX(u, v, 10, 8, 3, seed + 51) - 0.5;
        val = baseTone + bands * 32 + streak * 24 + polarFade * 16;
        bump = 128 + bands * 14 + streak * 16;
      } else if (style === 'dense_atmosphere') {
        const swirl = fbmTileX(u, v, 6, 4, 4, seed + 17);
        const clouds = fbmTileX(u + swirl * 0.18, v + (swirl - 0.5) * 0.12, 10, 6, 5, seed + 61);
        const ridge = Math.pow(clouds, 1.35);
        val = baseTone * (0.62 + ridge * 0.65);
        bump = 80 + clouds * 130;
      } else if (style === 'icy_cracked') {
        const n1 = fbmTileX(u, v, 8, 6, 4, seed + 23);
        const n2 = fbmTileX(u, v, 16, 12, 4, seed + 89);
        const crack1 = 1 - Math.min(1, Math.abs(n1 - 0.5) * 22);
        const crack2 = 1 - Math.min(1, Math.abs(n2 - 0.5) * 28);
        const lineae = Math.max(crack1, crack2 * 0.72);
        val = baseTone * (0.86 + (n1 - 0.5) * 0.28) - lineae * 98;
        bump = 165 - lineae * 125 + (n2 - 0.5) * 40;
      } else if (style === 'lava_nightside') {
        const n1 = fbmTileX(u, v, 10, 7, 4, seed + 41);
        const n2 = fbmTileX(u, v, 20, 14, 4, seed + 113);
        const fissure = Math.max(
          0,
          1 - Math.min(1, Math.abs(n1 - 0.5) * 16.5),
          (1 - Math.min(1, Math.abs(n2 - 0.5) * 21.0)) * 0.78,
        );
        const glow = Math.pow(fissure, 1.9);
        val = baseTone * (0.58 + n2 * 0.65) + glow * 85;
        bump = 155 - fissure * 95 + (n1 - 0.5) * 55;
        emis = glow * 255;
      } else {
        // rocky_cratered or dwarf_void
        const maria = fbmTileX(u, v, 6, 4, 5, seed + 7);
        const grit = fbmTileX(u, v, 24, 16, 3, seed + 71) - 0.5;
        let hMod = (maria - 0.5) * 0.65 + grit * 0.3;
        let rimLight = 0;

        for (let c = 0; c < craters.length; c++) {
          const cr = craters[c];
          let du = Math.abs(u - cr.u);
          if (du > 0.5) du = 1 - du;
          const dv = (v - cr.v) * 0.75;
          const d = Math.hypot(du, dv) / cr.r;
          if (d < 1.35) {
            if (d < 0.85) {
              const t = d / 0.85;
              hMod -= (1 - t * t) * 0.55 * cr.depth;
            } else {
              const rim = Math.exp(-Math.pow((d - 1.0) * 5.2, 2));
              hMod += rim * 0.34 * cr.depth;
              rimLight += rim * 0.38 * cr.depth;
            }
          }
        }
        val = baseTone * (0.72 + hMod * 0.58) + rimLight * 58;
        bump = 128 + hMod * 120;
      }

      const byteV = Math.max(0, Math.min(255, Math.round(val)));
      const byteB = Math.max(0, Math.min(255, Math.round(bump)));
      aImg.data[idx] = byteV;
      aImg.data[idx + 1] = byteV;
      aImg.data[idx + 2] = Math.min(255, Math.round(byteV * 1.02));
      aImg.data[idx + 3] = 255;

      bImg.data[idx] = byteB;
      bImg.data[idx + 1] = byteB;
      bImg.data[idx + 2] = byteB;
      bImg.data[idx + 3] = 255;

      if (eImg) {
        const byteE = Math.max(0, Math.min(255, Math.round(emis)));
        eImg.data[idx] = byteE;
        eImg.data[idx + 1] = byteE;
        eImg.data[idx + 2] = Math.min(255, Math.round(byteE * 1.03));
        eImg.data[idx + 3] = 255;
      }
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  let emissiveMap: THREE.CanvasTexture | null = null;
  if (emissiveCanvas && eCtx && eImg) {
    eCtx.putImageData(eImg, 0, 0);
    emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
    emissiveMap.colorSpace = THREE.SRGBColorSpace;
    emissiveMap.wrapS = THREE.RepeatWrapping;
    emissiveMap.anisotropy = anisotropy;
  }

  return {
    map,
    bumpMap,
    emissiveMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      emissiveMap?.dispose();
    },
  };
}

/**
 * Generates realistic concentric planetary ringlet texture with sharp Cassini/Encke divisions.
 */
export function createPlanetaryRingTexture(seed: number, variant: RingVariant, anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 4;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, 4);
  const rng = createRng(seed);

  for (let x = 0; x < size; x++) {
    const t = x / (size - 1);
    let alpha = 0;
    let tone = 190;

    if (variant === 'wide_multi') {
      const fine =
        0.55 +
        0.24 * Math.sin(t * 95 + rng() * 0.4) +
        0.16 * Math.sin(t * 230) +
        0.12 * Math.cos(t * 48);
      const edgeFade = Math.min(1, t * 14) * Math.min(1, (1 - t) * 16);
      // C ring (faint inner), B ring (bright dense), Cassini division, A ring, Encke gap
      let band = 0.72;
      if (t < 0.2) band = 0.28 + t * 1.4;
      else if (t < 0.56) band = 0.96;
      else if (t < 0.65) band = 0.04; // Cassini Division
      else if (t < 0.86) band = 0.74;
      else if (t < 0.895) band = 0.09; // Encke Gap
      else band = 0.58;
      alpha = band * fine * edgeFade;
      tone = 148 + band * 96 + (rng() - 0.5) * 16;
    } else if (variant === 'double_gap') {
      const fine = 0.65 + 0.35 * Math.sin(t * 140);
      const edgeFade = Math.min(1, t * 18) * Math.min(1, (1 - t) * 18);
      const gap = t > 0.44 && t < 0.56 ? 0.06 : 0.82;
      alpha = gap * fine * edgeFade;
      tone = 165 + gap * 72;
    } else {
      // thin_sharp (Uranus style)
      const r1 = Math.exp(-Math.pow((t - 0.24) * 32, 2)) * 0.72;
      const r2 = Math.exp(-Math.pow((t - 0.48) * 40, 2)) * 0.92;
      const r3 = Math.exp(-Math.pow((t - 0.78) * 28, 2)) * 0.8;
      alpha = Math.min(1, r1 + r2 + r3);
      tone = 195 + alpha * 55;
    }

    const bv = Math.max(0, Math.min(255, Math.round(tone)));
    const ba = Math.max(0, Math.min(255, Math.round(alpha * 255)));
    for (let y = 0; y < 4; y++) {
      const idx = (y * size + x) * 4;
      img.data[idx] = bv;
      img.data[idx + 1] = bv;
      img.data[idx + 2] = Math.min(255, Math.round(bv * 1.02));
      img.data[idx + 3] = ba;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createRadialRingGeometry(innerR: number, outerR: number, segments = 128): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerR, outerR, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const rad = v3.length();
    const u = (rad - innerR) / Math.max(0.0001, outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Custom GLSL planet shader with true starlight crescent illumination (zero ambient wash),
 * dynamic ring shadow cast across the planet, and optional nightside magma veins.
 */
export function createRealisticPlanetMaterial(opts: {
  map: THREE.Texture;
  emissiveMap: THREE.Texture | null;
  albedoScale: number;
  ringNormal?: THREE.Vector3;
  ringInner?: number;
  ringOuter?: number;
  hasRings: boolean;
  twilightWrap: number;
  specularStrength: number;
  emissiveStrength: number;
}) {
  const uniforms = {
    uMap: { value: opts.map },
    uEmissiveMap: { value: opts.emissiveMap ?? opts.map },
    uHasEmissive: { value: opts.emissiveMap ? 1.0 : 0.0 },
    uEmissiveStrength: { value: opts.emissiveStrength },
    uAlbedoScale: { value: opts.albedoScale },
    uTwilightWrap: { value: opts.twilightWrap },
    uSpecular: { value: opts.specularStrength },
    uHasRings: { value: opts.hasRings ? 1.0 : 0.0 },
    uPlanetPos: { value: new THREE.Vector3() },
    uRingNormal: { value: opts.ringNormal ? opts.ringNormal.clone() : new THREE.Vector3(0, 1, 0) },
    uRingInner: { value: opts.ringInner ?? 0 },
    uRingOuter: { value: opts.ringOuter ?? 1 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uEmissiveMap;
      uniform float uHasEmissive;
      uniform float uEmissiveStrength;
      uniform float uAlbedoScale;
      uniform float uTwilightWrap;
      uniform float uSpecular;
      uniform float uHasRings;
      uniform vec3 uPlanetPos;
      uniform vec3 uRingNormal;
      uniform float uRingInner;
      uniform float uRingOuter;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      void main() {
        vec3 albedo = texture2D(uMap, vUv).rgb * uAlbedoScale;
        vec3 N = normalize(vWorldNormal);
        // Star sits at world origin (0, 0, 0)
        vec3 L = normalize(-vWorldPos);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float ndl = dot(N, L);
        float diffuse = smoothstep(-uTwilightWrap, 0.85, ndl);
        // Subtle crisp Lommel-Seeliger-like planetary terminator contrast
        float diffCurve = pow(max(0.0, diffuse), 1.08);

        // Ring shadow projected dynamically onto the planet surface
        float ringShadow = 1.0;
        if (uHasRings > 0.5 && ndl > 0.0) {
          float denom = dot(L, uRingNormal);
          if (abs(denom) > 0.001) {
            float tHit = dot(uPlanetPos - vWorldPos, uRingNormal) / denom;
            if (tHit > 0.0) {
              vec3 hitPos = vWorldPos + L * tHit;
              float rDist = length(hitPos - uPlanetPos);
              if (rDist > uRingInner && rDist < uRingOuter) {
                float uRing = (rDist - uRingInner) / max(0.001, uRingOuter - uRingInner);
                // Cassini gap lets starlight pass straight through onto the cloud tops
                float gapOpen = smoothstep(0.54, 0.57, uRing) * (1.0 - smoothstep(0.63, 0.66, uRing));
                ringShadow = mix(0.18, 1.0, gapOpen);
              }
            }
          }
        }

        // Glint specular on icy worlds
        vec3 H = normalize(L + V);
        float spec = pow(max(0.0, dot(N, H)), 38.0) * uSpecular * step(0.0, ndl) * ringShadow;

        // Faintest cool silhouette glint so dark planets remain barely readable against stars
        float nightSide = 1.0 - smoothstep(-0.18, 0.14, ndl);
        vec3 col = albedo * (diffCurve * 1.18 * ringShadow) + vec3(spec);

        // Glowing white magma cracks strictly on volcanic planet night side
        if (uHasEmissive > 0.5) {
          vec3 emis = texture2D(uEmissiveMap, vUv).rgb;
          col += emis * uEmissiveStrength * (0.35 + 0.85 * nightSide);
        }

        // True cosmic dark side (#000000 vacuum)
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  return { material, uniforms };
}

/**
 * Translucent planetary ring material casting crisp dynamic shadow behind the planet.
 */
export function createPlanetaryRingMaterial(
  ringTex: THREE.CanvasTexture,
  opacity: number,
  planetRadius: number,
) {
  const uniforms = {
    uRingTex: { value: ringTex },
    uOpacity: { value: opacity },
    uPlanetPos: { value: new THREE.Vector3() },
    uPlanetRadius: { value: planetRadius },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uRingTex;
      uniform float uOpacity;
      uniform vec3 uPlanetPos;
      uniform float uPlanetRadius;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec4 tex = texture2D(uRingTex, vUv);
        if (tex.a < 0.01) discard;

        // Ray from ring point toward central star at (0,0,0) -> planet cylinder shadow
        vec3 toStar = normalize(-vWorldPos);
        vec3 toPlanet = uPlanetPos - vWorldPos;
        float proj = dot(toPlanet, toStar);
        float shadow = 1.0;
        if (proj > 0.0) {
          float perp = length(toPlanet - toStar * proj);
          shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.03, perp);
        }

        // Subtle forward scatter boost when backlit
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float backLight = pow(max(0.0, dot(viewDir, -toStar)), 3.0) * 0.35;
        vec3 col = tex.rgb * (0.14 + 0.95 * shadow + backLight * shadow);
        gl_FragColor = vec4(col, tex.a * uOpacity);
      }
    `,
  });

  return { material, uniforms };
}

/**
 * Monochrome Rayleigh-inspired Fresnel atmosphere shell clinging to the sunlit crescent.
 */
export function createAtmosphereRimMaterial(opts: {
  intensity: number;
  fresnelPower: number;
  nightRim: number;
  twilightWrap: number;
}) {
  const uniforms = {
    uIntensity: { value: opts.intensity },
    uFresnelPower: { value: opts.fresnelPower },
    uNightRim: { value: opts.nightRim },
    uTwilightWrap: { value: opts.twilightWrap },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uIntensity;
      uniform float uFresnelPower;
      uniform float uNightRim;
      uniform float uTwilightWrap;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(-vWorldPos);
        float fresnel = pow(max(0.0, 1.0 - abs(dot(N, V))), uFresnelPower);
        float sunMask = smoothstep(-uTwilightWrap, 0.72, dot(-N, L));
        float alpha = fresnel * mix(uNightRim, 1.0, sunMask) * uIntensity;
        vec3 col = vec3(0.88, 0.91, 0.98) * alpha;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
  return { material, uniforms };
}

/**
 * Subtle telephoto cinema post-process: anamorphic starlight streak, vignette & delicate film grain.
 */
export const CinemaOpticsShader = {
  uniforms: {
    tDiffuse: { value: null },
    uStarScreenPos: { value: new THREE.Vector2(0.5, 0.5) },
    uStarVisible: { value: 1.0 },
    uAspect: { value: 1.6 },
    uTime: { value: 0.0 },
    uGrainIntensity: { value: 0.022 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uStarScreenPos;
    uniform float uStarVisible;
    uniform float uAspect;
    uniform float uTime;
    uniform float uGrainIntensity;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec3 col = texture2D(tDiffuse, vUv).rgb;

      // Subtle horizontal anamorphic lens flare centered on the star
      if (uStarVisible > 0.01) {
        vec2 d = vUv - uStarScreenPos;
        float horiz = exp(-abs(d.y) * 95.0) * exp(-abs(d.x) * 3.8);
        float core = exp(-length(vec2(d.x * uAspect, d.y)) * 12.0);
        float flare = (horiz * 0.24 + core * 0.14) * uStarVisible;
        col += vec3(0.88, 0.91, 0.98) * flare;
      }

      // Soft photographic lens vignette
      vec2 vc = (vUv - 0.5) * vec2(1.0, 1.0);
      float vig = 1.0 - dot(vc, vc) * 0.52;
      col *= clamp(vig, 0.55, 1.0);

      // Delicate film grain so black vacuum feels analog, never banded
      float grain = (rand(vUv * 512.0 + fract(uTime)) - 0.5) * uGrainIntensity;
      col = max(vec3(0.0), col + grain);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};
