import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { COPY, type Lang, type StackGroupTranslation } from '../utils/i18n';
import {
  CinemaOpticsShader,
  createAsteroidBelt,
  createAtmosphereRimMaterial,
  createDeepSpaceBackdrop,
  createGlowTexture,
  createPinpointStarfield,
  createPlanetTextureSet,
  createRealisticPlanetMaterial,
  createShaderStar,
  hashString,
  type PlanetArchetypeStyle,
} from './stackCosmosProcedural';

interface StackCosmos3DProps {
  lang: Lang;
}

interface PlanetSpec {
  style: PlanetArchetypeStyle;
  radius: number;
  baseTone: number;
  albedoScale: number;
  semiMajor: number;
  eccentricity: number;
  inclinationDeg: number;
  ascNodeDeg: number;
  initialAngleDeg: number;
  orbitSpeed: number;
  spinSpeed: number;
  axialTiltXDeg: number;
  axialTiltZDeg: number;
  atmo?: {
    scale: number;
    intensity: number;
    fresnelPower: number;
    nightRim: number;
    twilightWrap: number;
  };
  twilightWrap: number;
  specularStrength: number;
  emissiveStrength: number;
}

const PLANET_SPECS: Readonly<Record<string, PlanetSpec>> = {
  // Monumental ringless gray giants spaced far from the star and from each other
  web: {
    style: 'dense_atmosphere',
    radius: 7.4,
    baseTone: 138,
    albedoScale: 0.98,
    semiMajor: 118,
    eccentricity: 0.05,
    inclinationDeg: 6.5,
    ascNodeDeg: 40,
    initialAngleDeg: -92,
    orbitSpeed: 0.032,
    spinSpeed: 0.048,
    axialTiltXDeg: 6,
    axialTiltZDeg: -8,
    atmo: { scale: 1.06, intensity: 0.44, fresnelPower: 3.1, nightRim: 0.07, twilightWrap: 0.2 },
    twilightWrap: 0.16,
    specularStrength: 0.03,
    emissiveStrength: 0,
  },
  'systems-os': {
    style: 'gas_giant',
    radius: 9.2,
    baseTone: 118,
    albedoScale: 0.96,
    semiMajor: 172,
    eccentricity: 0.07,
    inclinationDeg: 11.5,
    ascNodeDeg: -38,
    initialAngleDeg: 18,
    orbitSpeed: 0.025,
    spinSpeed: 0.054,
    axialTiltXDeg: -9,
    axialTiltZDeg: 14,
    atmo: { scale: 1.06, intensity: 0.4, fresnelPower: 3.2, nightRim: 0.06, twilightWrap: 0.18 },
    twilightWrap: 0.15,
    specularStrength: 0.03,
    emissiveStrength: 0,
  },
  'ml-ai': {
    style: 'dense_atmosphere',
    radius: 11.2,
    baseTone: 152,
    albedoScale: 1.02,
    semiMajor: 228,
    eccentricity: 0.06,
    inclinationDeg: -8.5,
    ascNodeDeg: -22,
    initialAngleDeg: 132,
    orbitSpeed: 0.02,
    spinSpeed: 0.06,
    axialTiltXDeg: 12,
    axialTiltZDeg: -10,
    atmo: { scale: 1.08, intensity: 0.52, fresnelPower: 2.8, nightRim: 0.09, twilightWrap: 0.26 },
    twilightWrap: 0.22,
    specularStrength: 0.04,
    emissiveStrength: 0,
  },
  programming: {
    style: 'gas_giant',
    radius: 14.2,
    baseTone: 164,
    albedoScale: 1.04,
    semiMajor: 292,
    eccentricity: 0.05,
    inclinationDeg: 4.5,
    ascNodeDeg: 18,
    initialAngleDeg: -32,
    orbitSpeed: 0.015,
    spinSpeed: 0.072,
    axialTiltXDeg: 9,
    axialTiltZDeg: 16,
    atmo: { scale: 1.06, intensity: 0.46, fresnelPower: 3.2, nightRim: 0.07, twilightWrap: 0.22 },
    twilightWrap: 0.18,
    specularStrength: 0.04,
    emissiveStrength: 0,
  },
  graphics: {
    style: 'ice_giant',
    radius: 9.6,
    baseTone: 168,
    albedoScale: 1.02,
    semiMajor: 356,
    eccentricity: 0.075,
    inclinationDeg: -10.5,
    ascNodeDeg: -64,
    initialAngleDeg: -144,
    orbitSpeed: 0.013,
    spinSpeed: 0.064,
    axialTiltXDeg: 8,
    axialTiltZDeg: 16,
    atmo: { scale: 1.05, intensity: 0.38, fresnelPower: 3.5, nightRim: 0.05, twilightWrap: 0.18 },
    twilightWrap: 0.16,
    specularStrength: 0.05,
    emissiveStrength: 0,
  },
  'infra-robotics': {
    style: 'dense_atmosphere',
    radius: 8.6,
    baseTone: 126,
    albedoScale: 0.96,
    semiMajor: 416,
    eccentricity: 0.08,
    inclinationDeg: 9.5,
    ascNodeDeg: -102,
    initialAngleDeg: 68,
    orbitSpeed: 0.011,
    spinSpeed: -0.048,
    axialTiltXDeg: -11,
    axialTiltZDeg: 7,
    atmo: { scale: 1.05, intensity: 0.36, fresnelPower: 3.4, nightRim: 0.05, twilightWrap: 0.18 },
    twilightWrap: 0.14,
    specularStrength: 0.03,
    emissiveStrength: 0,
  },
  scientific: {
    style: 'ice_giant',
    radius: 11.8,
    baseTone: 158,
    albedoScale: 1.0,
    semiMajor: 478,
    eccentricity: 0.06,
    inclinationDeg: 7.5,
    ascNodeDeg: 58,
    initialAngleDeg: 168,
    orbitSpeed: 0.0095,
    spinSpeed: -0.068,
    axialTiltXDeg: 11,
    axialTiltZDeg: 22,
    atmo: { scale: 1.07, intensity: 0.48, fresnelPower: 3.0, nightRim: 0.07, twilightWrap: 0.22 },
    twilightWrap: 0.18,
    specularStrength: 0.04,
    emissiveStrength: 0,
  },
  'data-backend': {
    style: 'gas_giant',
    radius: 11.4,
    baseTone: 136,
    albedoScale: 0.98,
    semiMajor: 540,
    eccentricity: 0.07,
    inclinationDeg: -5.5,
    ascNodeDeg: 112,
    initialAngleDeg: -68,
    orbitSpeed: 0.0085,
    spinSpeed: 0.082,
    axialTiltXDeg: 14,
    axialTiltZDeg: -12,
    atmo: { scale: 1.05, intensity: 0.38, fresnelPower: 3.4, nightRim: 0.06, twilightWrap: 0.18 },
    twilightWrap: 0.15,
    specularStrength: 0.03,
    emissiveStrength: 0,
  },
  'math-algo': {
    style: 'ice_giant',
    radius: 10.2,
    baseTone: 146,
    albedoScale: 1.0,
    semiMajor: 602,
    eccentricity: 0.065,
    inclinationDeg: 6.5,
    ascNodeDeg: 148,
    initialAngleDeg: 104,
    orbitSpeed: 0.0072,
    spinSpeed: 0.07,
    axialTiltXDeg: -12,
    axialTiltZDeg: 18,
    atmo: { scale: 1.06, intensity: 0.4, fresnelPower: 3.3, nightRim: 0.05, twilightWrap: 0.18 },
    twilightWrap: 0.16,
    specularStrength: 0.04,
    emissiveStrength: 0,
  },
  security: {
    style: 'dense_atmosphere',
    radius: 8.2,
    baseTone: 102,
    albedoScale: 0.92,
    semiMajor: 664,
    eccentricity: 0.09,
    inclinationDeg: -12.5,
    ascNodeDeg: 24,
    initialAngleDeg: -118,
    orbitSpeed: 0.006,
    spinSpeed: 0.044,
    axialTiltXDeg: 16,
    axialTiltZDeg: 19,
    atmo: { scale: 1.05, intensity: 0.3, fresnelPower: 3.8, nightRim: 0.04, twilightWrap: 0.14 },
    twilightWrap: 0.12,
    specularStrength: 0.02,
    emissiveStrength: 0,
  },
};

const DEFAULT_FALLBACK_SPEC: PlanetSpec = PLANET_SPECS['infra-robotics'];

const OVERVIEW_CAM_POS = new THREE.Vector3(0, 165, 860);
const OVERVIEW_TARGET = new THREE.Vector3(0, -8, 0);
const STAR_RADIUS = 16.0;

// Pre-allocated scratch math objects (zero GC in render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vDesiredCam = new THREE.Vector3();
const _vDesiredTarget = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _pointerNdc = new THREE.Vector2();
const _starProj = new THREE.Vector3();
const _starScreen = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

/**
 * Generates crisp frameless CanvasTexture typography sprite (no background box, no border).
 */
function createFramelessLabel(
  text: string,
  anisotropy: number,
  opts: { fontSize: number; weight: number; tracking: string; opacity: number; maxWidth?: number },
) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = `${opts.weight} ${opts.fontSize}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.font = font;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = opts.tracking;
  }
  const displayText = text;
  const metrics = ctx.measureText(displayText);
  const padX = 24;
  const padY = 16;
  const rawW = Math.ceil(metrics.width + padX * 2);
  const width = Math.min(opts.maxWidth ?? 1024, Math.max(64, rawW));
  const height = Math.ceil(opts.fontSize * 1.5 + padY * 2);

  canvas.width = width;
  canvas.height = height;
  ctx.clearRect(0, 0, width, height);
  ctx.font = font;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = opts.tracking;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#f2f2f6';
  ctx.fillText(displayText, width / 2, height / 2, width - padX);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: opts.opacity,
    depthWrite: false,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  const aspect = width / height;
  sprite.userData.aspect = aspect;
  return {
    sprite,
    material: mat,
    texture: tex,
    aspect,
    dispose: () => {
      tex.dispose();
      mat.dispose();
    },
  };
}

function evaluateOrbitPosition(
  semiMajor: number,
  eccentricity: number,
  orbitMatrix: THREE.Matrix4,
  angle: number,
  out: THREE.Vector3,
) {
  const b = semiMajor * Math.sqrt(1 - eccentricity * eccentricity);
  const focusOffset = semiMajor * eccentricity;
  out.set(Math.cos(angle) * semiMajor - focusOffset, 0, Math.sin(angle) * b);
  out.applyMatrix4(orbitMatrix);
  return out;
}

interface MoonNode {
  mesh: THREE.Mesh;
  label: ReturnType<typeof createFramelessLabel>;
  semiMajor: number;
  eccentricity: number;
  orbitMatrix: THREE.Matrix4;
  angle: number;
  speed: number;
  radius: number;
  phase: number;
}

interface PlanetNode {
  id: string;
  spec: PlanetSpec;
  anchorGroup: THREE.Group;
  pivotGroup: THREE.Group;
  planetMesh: THREE.Mesh;
  planetUniforms: ReturnType<typeof createRealisticPlanetMaterial>['uniforms'];
  orbitMatrix: THREE.Matrix4;
  angle: number;
  label: ReturnType<typeof createFramelessLabel>;
  hitMesh: THREE.Mesh;
  moons: MoonNode[];
  worldPos: THREE.Vector3;
}

export function StackCosmos3D({ lang }: StackCosmos3DProps) {
  const copy = COPY[lang].stack;
  const groups = copy.groups;
  const totalItems = useMemo(
    () => groups.reduce((acc, g) => acc + g.itemsList.length, 0),
    [groups],
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglFallback, setWebglFallback] = useState<boolean>(false);

  const selectedIdRef = useRef<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const resetSignalRef = useRef<number>(0);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  const selectedGroup: StackGroupTranslation | null = useMemo(
    () => groups.find((g) => g.id === selectedId) ?? null,
    [groups, selectedId],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'Escape' || e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
        setSelectedId(null);
        resetSignalRef.current += 1;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setClearColor(0x000000, 1);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Pure #000000 vacuum — strictly zero fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000');

    // Telephoto cinema lens for authentic astrophotography compression
    const camera = new THREE.PerspectiveCamera(28, width / height, 0.5, 9000);
    camera.position.copy(OVERVIEW_CAM_POS);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(OVERVIEW_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.048;
    controls.enablePan = false;
    controls.minDistance = 24;
    controls.maxDistance = 1750;
    controls.rotateSpeed = 0.58;
    controls.zoomSpeed = 0.85;
    controls.update();

    // Post-processing: HDR HalfFloat + UnrealBloom + CinemaOptics (bypassed on software GL)
    let composer: EffectComposer | null = null;
    let hdrTarget: THREE.WebGLRenderTarget | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let cinemaPass: ShaderPass | null = null;

    if (!isSoftwareGl) {
      hdrTarget = new THREE.WebGLRenderTarget(
        Math.floor(width * pixelRatio),
        Math.floor(height * pixelRatio),
        {
          type: THREE.HalfFloatType,
          format: THREE.RGBAFormat,
          depthBuffer: true,
          stencilBuffer: false,
        },
      );
      composer = new EffectComposer(renderer, hdrTarget);
      composer.addPass(new RenderPass(scene, camera));

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.58,
        0.62,
        0.92,
      );
      composer.addPass(bloomPass);

      cinemaPass = new ShaderPass(CinemaOpticsShader);
      cinemaPass.uniforms.uAspect.value = width / height;
      composer.addPass(cinemaPass);
    }

    // Lighting: strictly a single star point light at (0, 0, 0) with zero ambient wash
    const starLight = new THREE.PointLight(0xffffff, 2.9, 0, 0);
    starLight.position.set(0, 0, 0);
    scene.add(starLight);

    // Disposable resource registry
    const disposables: Array<{ dispose: () => void }> = [];

    // 1. Deep-space Milky Way backdrop sphere scaled far beyond outer giants
    const backdrop = createDeepSpaceBackdrop();
    backdrop.mesh.scale.setScalar(2.6);
    scene.add(backdrop.mesh);
    disposables.push(backdrop);

    // 2. Pinpoint anti-aliased stars (main shell + near sparse dust)
    const starCount = isSoftwareGl ? 4200 : 18000;
    const starfield = createPinpointStarfield(starCount, 1250, 4200, pixelRatio, 4242);
    scene.add(starfield.points);
    disposables.push(starfield);

    const dustCount = isSoftwareGl ? 140 : 420;
    const nearDust = createPinpointStarfield(dustCount, 95, 920, pixelRatio, 7777);
    scene.add(nearDust.points);
    disposables.push(nearDust);

    // 3. Faint distant asteroid belt between middle and outer gray giants
    const beltCount = isSoftwareGl ? 220 : 880;
    const asteroidBelt = createAsteroidBelt(beltCount, 434, 460, 991);
    scene.add(asteroidBelt.mesh);
    disposables.push(asteroidBelt);

    // 4. Central HDR monochrome GLSL Shader Star
    const glowTex = createGlowTexture();
    disposables.push(glowTex);
    const star = createShaderStar(glowTex, STAR_RADIUS, isSoftwareGl ? 1.25 : 2.95);
    scene.add(star.group);
    disposables.push(star);

    const starLabel = createFramelessLabel('ALEZ', maxAniso, {
      fontSize: 30,
      weight: 500,
      tracking: '10px',
      opacity: 0.42,
    });
    starLabel.sprite.position.set(0, -(STAR_RADIUS + 14), 0);
    starLabel.sprite.scale.set(starLabel.aspect * 8.5, 8.5, 1);
    scene.add(starLabel.sprite);
    disposables.push(starLabel);

    // Shared geometries for planets, moons & hit proxies
    const unitSphereGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 28 : 56, isSoftwareGl ? 20 : 40);
    const unitAtmoGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 24 : 40, isSoftwareGl ? 18 : 28);
    const moonGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 12 : 20, isSoftwareGl ? 10 : 16);
    const unitHitGeo = new THREE.SphereGeometry(1, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(unitSphereGeo, unitAtmoGeo, moonGeo, unitHitGeo, hitMat);

    // Shared realistic cratered texture for technology moons
    const moonTexSet = createPlanetTextureSet(8080, 'rocky_cratered', 162, maxAniso, 256);
    disposables.push(moonTexSet);

    const hitTargets: THREE.Object3D[] = [star.hitMesh];
    const planets: PlanetNode[] = [];

    groups.forEach((group) => {
      const spec = PLANET_SPECS[group.id] ?? DEFAULT_FALLBACK_SPEC;
      const seed = hashString(group.id);
      const texWidth = isSoftwareGl ? 256 : spec.radius >= 5.5 ? 1024 : 512;
      const texSet = createPlanetTextureSet(seed, spec.style, spec.baseTone, maxAniso, texWidth);
      disposables.push(texSet);

      const incRad = THREE.MathUtils.degToRad(spec.inclinationDeg);
      const ascRad = THREE.MathUtils.degToRad(spec.ascNodeDeg);
      const orbitMatrix = new THREE.Matrix4()
        .makeRotationY(ascRad)
        .multiply(new THREE.Matrix4().makeRotationX(incRad));

      const anchorGroup = new THREE.Group();
      scene.add(anchorGroup);

      const pivotGroup = new THREE.Group();
      pivotGroup.rotation.x = THREE.MathUtils.degToRad(spec.axialTiltXDeg);
      pivotGroup.rotation.z = THREE.MathUtils.degToRad(spec.axialTiltZDeg);
      anchorGroup.add(pivotGroup);

      const planetMatPack = createRealisticPlanetMaterial({
        map: texSet.map,
        emissiveMap: null,
        albedoScale: spec.albedoScale,
        hasRings: false,
        ringInner: 0,
        ringOuter: 1,
        twilightWrap: spec.twilightWrap,
        specularStrength: spec.specularStrength,
        emissiveStrength: 0,
      });
      disposables.push(planetMatPack.material);

      const planetMesh = new THREE.Mesh(unitSphereGeo, planetMatPack.material);
      planetMesh.scale.setScalar(spec.radius);
      pivotGroup.add(planetMesh);

      if (spec.atmo) {
        const atmoPack = createAtmosphereRimMaterial({
          intensity: spec.atmo.intensity,
          fresnelPower: spec.atmo.fresnelPower,
          nightRim: spec.atmo.nightRim,
          twilightWrap: spec.atmo.twilightWrap,
        });
        disposables.push(atmoPack.material);
        const atmoMesh = new THREE.Mesh(unitAtmoGeo, atmoPack.material);
        atmoMesh.scale.setScalar(spec.radius * spec.atmo.scale);
        pivotGroup.add(atmoMesh);
      }

      // Frameless whisper-thin planet title
      const label = createFramelessLabel(group.title.toUpperCase(), maxAniso, {
        fontSize: 28,
        weight: 400,
        tracking: '4px',
        opacity: 0.62,
        maxWidth: 1024,
      });
      label.sprite.position.set(0, spec.radius + 7.5, 0);
      label.sprite.scale.set(label.aspect * 6.4, 6.4, 1);
      anchorGroup.add(label.sprite);
      disposables.push(label);

      // Generous invisible raycast proxy on layer 1 for effortless clicking from wide overview
      const hitMesh = new THREE.Mesh(unitHitGeo, hitMat);
      hitMesh.scale.setScalar(Math.max(spec.radius * 1.9, 15.5));
      hitMesh.layers.set(1);
      hitMesh.userData.clusterId = group.id;
      anchorGroup.add(hitMesh);
      hitTargets.push(hitMesh);

      // Realistic orbiting technology moons (no wireframe spokes, no orbit lines)
      const moons: MoonNode[] = [];
      const moonCount = group.itemsList.length;
      const baseMoonDist = spec.radius * 1.9 + 4.2;

      group.itemsList.forEach((techName, idx) => {
        const mHash = hashString(`${group.id}:${techName}`);
        const moonShade = 0.62 + ((mHash % 38) / 100);
        const moonMat = new THREE.MeshStandardMaterial({
          map: moonTexSet.map,
          bumpMap: moonTexSet.bumpMap,
          bumpScale: 0.08,
          color: new THREE.Color(moonShade, moonShade, moonShade * 1.02),
          roughness: 0.88,
          metalness: 0.08,
        });
        disposables.push(moonMat);

        const moonRadius = 0.36 + ((mHash % 24) / 100);
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.scale.setScalar(moonRadius);
        anchorGroup.add(moonMesh);

        const ringSpread = moonCount > 6 ? 2.5 : 3.1;
        const semiMajor = baseMoonDist + idx * ringSpread + ((mHash % 10) * 0.14);
        const ecc = 0.04 + ((mHash % 12) / 100);
        const mInc = THREE.MathUtils.degToRad(((mHash % 54) - 27));
        const mAsc = THREE.MathUtils.degToRad((mHash * 17) % 360);
        const mOrbitMatrix = new THREE.Matrix4()
          .makeRotationY(mAsc)
          .multiply(new THREE.Matrix4().makeRotationX(mInc));
        const mAngle = (idx / Math.max(1, moonCount)) * Math.PI * 2 + (mHash % 100) * 0.01;
        const mSpeed = (0.34 + (moonCount - idx) * 0.02) / Math.sqrt(Math.max(4, semiMajor) * 0.12);

        const mLabel = createFramelessLabel(techName, maxAniso, {
          fontSize: 22,
          weight: 400,
          tracking: '1.5px',
          opacity: 0,
          maxWidth: 640,
        });
        mLabel.sprite.scale.set(mLabel.aspect * 2.2, 2.2, 1);
        anchorGroup.add(mLabel.sprite);
        disposables.push(mLabel);

        moons.push({
          mesh: moonMesh,
          label: mLabel,
          semiMajor,
          eccentricity: ecc,
          orbitMatrix: mOrbitMatrix,
          angle: mAngle,
          speed: mSpeed,
          radius: moonRadius,
          phase: (mHash % 360) * 0.017,
        });
      });

      const initialAngle = THREE.MathUtils.degToRad(spec.initialAngleDeg);
      const worldPos = new THREE.Vector3();
      evaluateOrbitPosition(spec.semiMajor, spec.eccentricity, orbitMatrix, initialAngle, worldPos);
      anchorGroup.position.copy(worldPos);

      planets.push({
        id: group.id,
        spec,
        anchorGroup,
        pivotGroup,
        planetMesh,
        planetUniforms: planetMatPack.uniforms,
        orbitMatrix,
        angle: initialAngle,
        label,
        hitMesh,
        moons,
        worldPos,
      });
    });

    // Camera transition state
    let transitionActive = false;
    let lastSelectedForCam: string | null = null;
    let lastResetSignal = resetSignalRef.current;
    let userHasInteracted = false;
    let starVisSmooth = 1.0;

    // Pause automatic camera glide immediately when the user grabs controls
    const onControlStart = () => {
      transitionActive = false;
      userHasInteracted = true;
    };
    controls.addEventListener('start', onControlStart);

    // Pointer raycasting (throttled hover, crisp click)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const pickObject = (clientX: number, clientY: number): string | null => {
      const rect = canvas.getBoundingClientRect();
      _pointerNdc.set(
        ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
      );
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length === 0) return null;
      return (hits[0].object.userData.clusterId as string | undefined) ?? null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      const hitId = pickObject(e.clientX, e.clientY);
      const nextHover = hitId === '__star__' ? null : hitId;
      if (nextHover !== hoveredIdRef.current) {
        hoveredIdRef.current = nextHover;
        setHoveredId(nextHover);
      }
      canvas.style.cursor = hitId ? 'pointer' : 'grab';
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    };

    const onPointerUp = (e: PointerEvent) => {
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      canvas.style.cursor = hoveredIdRef.current ? 'pointer' : 'grab';
      if (moveDist > 6) return;
      const hitId = pickObject(e.clientX, e.clientY);
      if (!hitId) return;
      if (hitId === '__star__') {
        setSelectedId(null);
        resetSignalRef.current += 1;
      } else {
        setSelectedId(hitId);
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerup', onPointerUp, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer && bloomPass && cinemaPass) {
        composer.setSize(w, h);
        bloomPass.resolution.set(w, h);
        cinemaPass.uniforms.uAspect.value = w / h;
      }
    });
    resizeObserver.observe(container);

    // Software WebGL pacing helper (never floods SwiftShader)
    const gl = renderer.getContext() as WebGL2RenderingContext;
    let rafId: number | null = null;
    let timeoutId: number | null = null;
    let disposed = false;

    const scheduleNext = (tick: () => void) => {
      if (disposed) return;
      if (isSoftwareGl && typeof gl.fenceSync === 'function') {
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const started = performance.now();
        const poll = () => {
          if (disposed) return;
          if (!fence) {
            rafId = requestAnimationFrame(tick);
            return;
          }
          const status = gl.clientWaitSync(fence, 0, 0);
          if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED || performance.now() - started > 80) {
            gl.deleteSync(fence);
            timeoutId = window.setTimeout(() => {
              if (!disposed) rafId = requestAnimationFrame(tick);
            }, 34);
          } else {
            timeoutId = window.setTimeout(poll, 8);
          }
        };
        poll();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const prevTimeRef = { value: performance.now() };
    const elapsedRef = { value: 0 };
    const prevSelectedPos = new THREE.Vector3();
    let hasPrevSelectedPos = false;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTimeRef.value) / 1000));
      prevTimeRef.value = now;
      elapsedRef.value += dt;
      const t = elapsedRef.value;

      const selId = selectedIdRef.current;
      const hovId = hoveredIdRef.current;

      // Trigger smooth focus/reset glides on state changes
      if (selId !== lastSelectedForCam || resetSignalRef.current !== lastResetSignal) {
        lastSelectedForCam = selId;
        lastResetSignal = resetSignalRef.current;
        transitionActive = true;
        hasPrevSelectedPos = false;
      }

      // 1. Update central shader star & subtle halos
      const pulse = Math.sin(t * 1.15) * 0.5 + 0.5;
      star.uniforms.uTime.value = t;
      star.uniforms.uPulse.value = pulse;
      star.starMesh.rotation.y += dt * 0.025;
      star.coronaMesh.rotation.y -= dt * 0.018;
      star.haloInner.scale.setScalar(STAR_RADIUS * (5.1 + pulse * 0.35));
      star.haloInner.material.opacity = 0.44 + pulse * 0.08;
      star.haloMain.scale.setScalar(STAR_RADIUS * (10.1 + pulse * 0.55));
      star.haloMain.material.opacity = 0.2 + pulse * 0.05;

      // 2. Update deep space background & twinkling stars & slow asteroid drift
      backdrop.uniforms.uTime.value = t;
      starfield.uniforms.uTime.value = t;
      nearDust.uniforms.uTime.value = t;
      asteroidBelt.mesh.rotation.y = t * 0.0065;

      // 3. Advance planets & moons along elliptical Keplerian orbits
      let focusedPlanet: PlanetNode | null = null;
      for (const p of planets) {
        const isSel = p.id === selId;
        const isHov = p.id === hovId;
        if (isSel) focusedPlanet = p;

        // Orbit slowly so cosmos feels alive; slightly slower when focused for calm inspection
        p.angle += p.spec.orbitSpeed * dt * (isSel ? 0.14 : 0.45);
        evaluateOrbitPosition(
          p.spec.semiMajor,
          p.spec.eccentricity,
          p.orbitMatrix,
          p.angle,
          p.worldPos,
        );
        p.anchorGroup.position.copy(p.worldPos);

        // Local planet spin around its equatorial Y axis
        p.planetMesh.rotation.y += p.spec.spinSpeed * dt;
        p.planetUniforms.uPlanetPos.value.copy(p.worldPos);

        // Frameless planet label visibility
        const distToCam = camera.position.distanceTo(p.worldPos);
        const baseLabelOpacity = isSel ? 0.96 : isHov ? 0.9 : selId ? 0.22 : 0.58;
        p.label.material.opacity = THREE.MathUtils.damp(p.label.material.opacity, baseLabelOpacity, 5, dt);
        const labelHeight = THREE.MathUtils.clamp(distToCam * 0.0125, 2.2, 11.5);
        p.label.sprite.scale.set(p.label.aspect * labelHeight, labelHeight, 1);

        // Orbit technology moons & fade their frameless labels when parent planet is focused
        for (const m of p.moons) {
          m.angle += m.speed * dt * (isSel ? 0.2 : 0.42);
          evaluateOrbitPosition(m.semiMajor, m.eccentricity, m.orbitMatrix, m.angle, _vA);
          m.mesh.position.copy(_vA);
          m.mesh.rotation.y = Math.atan2(_vA.x, _vA.z) + Math.sin(t * 0.8 + m.phase) * 0.08;

          const targetMoonLabelAlpha = isSel ? 0.9 : isHov ? 0.2 : 0.0;
          m.label.material.opacity = THREE.MathUtils.damp(m.label.material.opacity, targetMoonLabelAlpha, 5, dt);
          if (m.label.material.opacity > 0.01) {
            m.label.sprite.position.set(_vA.x, _vA.y + m.radius + 1.4, _vA.z);
            const mScale = THREE.MathUtils.clamp(distToCam * 0.019, 1.4, 3.6);
            m.label.sprite.scale.set(m.label.aspect * mScale, mScale, 1);
          }
          m.label.sprite.visible = m.label.material.opacity > 0.015;
        }
      }

      // Fade ALEZ mark gracefully when zoomed into a planet
      const targetStarLabelAlpha = selId ? 0.14 : 0.4;
      starLabel.material.opacity = THREE.MathUtils.damp(starLabel.material.opacity, targetStarLabelAlpha, 4, dt);

      // 4. Keep OrbitControls target riding smoothly with any focused orbiting planet
      if (focusedPlanet) {
        if (hasPrevSelectedPos) {
          _vB.subVectors(focusedPlanet.worldPos, prevSelectedPos);
          camera.position.add(_vB);
          controls.target.add(_vB);
        }
        prevSelectedPos.copy(focusedPlanet.worldPos);
        hasPrevSelectedPos = true;
      } else {
        hasPrevSelectedPos = false;
      }

      // 5. Smooth camera transitions (cancelled immediately on user drag/wheel)
      if (transitionActive) {
        if (focusedPlanet) {
          // Frame gray giant from its dramatic 3/4 sunlit crescent side
          const toStar = _vDir.copy(focusedPlanet.worldPos).negate().normalize();
          const sideVec = _vC.crossVectors(toStar, _upAxis).normalize();
          const camDist = focusedPlanet.spec.radius * 5.8 + 20;
          _vDesiredTarget.copy(focusedPlanet.worldPos);
          _vDesiredCam
            .copy(focusedPlanet.worldPos)
            .addScaledVector(toStar, camDist * 0.42)
            .addScaledVector(sideVec, camDist * 0.86)
            .addScaledVector(_upAxis, camDist * 0.26);
        } else {
          _vDesiredTarget.copy(OVERVIEW_TARGET);
          _vDesiredCam.copy(OVERVIEW_CAM_POS);
        }

        camera.position.lerp(_vDesiredCam, 1 - Math.exp(-3.4 * dt));
        controls.target.lerp(_vDesiredTarget, 1 - Math.exp(-4.2 * dt));
        if (
          camera.position.distanceTo(_vDesiredCam) < 0.5 &&
          controls.target.distanceTo(_vDesiredTarget) < 0.3
        ) {
          transitionActive = false;
        }
      } else if (!selId && !userHasInteracted) {
        // Gentle cinematic overview orbital drift before first user interaction
        const driftAngle = Math.sin(t * 0.045) * 0.14;
        const dist = OVERVIEW_CAM_POS.length();
        const horiz = Math.hypot(OVERVIEW_CAM_POS.x, OVERVIEW_CAM_POS.z);
        camera.position.set(
          Math.sin(driftAngle) * horiz,
          OVERVIEW_CAM_POS.y + Math.sin(t * 0.07) * 10,
          Math.cos(driftAngle) * horiz,
        );
        camera.position.setLength(dist);
      }

      controls.update();

      // Distance-scaled zoom speed so close inspection of gray giants feels delicate
      const targetDist = camera.position.distanceTo(controls.target);
      controls.minDistance = focusedPlanet ? focusedPlanet.spec.radius * 2.2 : 34;
      controls.zoomSpeed = THREE.MathUtils.clamp(targetDist / 480, 0.35, 1.0);

      // 6. Update anamorphic starlight flare position & planet eclipse occlusion
      if (cinemaPass) {
        _starProj.set(0, 0, 0).project(camera);
        let vis = _starProj.z < 1 && _starProj.z > -1 ? 1 : 0;
        if (vis > 0) {
          _starScreen.set(_starProj.x * 0.5 + 0.5, _starProj.y * 0.5 + 0.5);
          // Attenuate flare when star leaves frame edges
          const edge = Math.max(Math.abs(_starProj.x), Math.abs(_starProj.y));
          vis *= 1 - THREE.MathUtils.smoothstep(edge, 0.85, 1.35);

          // Check ray-sphere occlusion against each planet between camera and star
          const camDistToStar = camera.position.length();
          _vDir.copy(camera.position).negate().normalize();
          for (const p of planets) {
            _vA.subVectors(p.worldPos, camera.position);
            const proj = _vA.dot(_vDir);
            if (proj > 0 && proj < camDistToStar) {
              const perpSq = _vA.lengthSq() - proj * proj;
              const occlR = p.spec.radius * 1.02;
              if (perpSq < occlR * occlR) {
                vis = 0;
                break;
              }
            }
          }
        }
        starVisSmooth = THREE.MathUtils.damp(starVisSmooth, vis, 10, dt);
        cinemaPass.uniforms.uStarScreenPos.value.copy(_starScreen);
        cinemaPass.uniforms.uStarVisible.value = starVisSmooth;
        cinemaPass.uniforms.uTime.value = t;
      }

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      scheduleNext(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      composer?.dispose();
      hdrTarget?.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [groups]);

  if (webglFallback) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-black px-6 text-center">
        <div className="max-w-2xl space-y-6">
          <h1 className="text-2xl font-light tracking-tight text-white">{copy.title}</h1>
          <div className="grid gap-3 text-left sm:grid-cols-2">
            {groups.map((g) => (
              <div key={g.id} className="rounded-xl border border-[#1f1f26] bg-[#0a0a0d] p-4">
                <div className="text-xs font-medium uppercase tracking-[0.14em] text-[#f2f2f6]">
                  {g.title}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9292a0]">{g.items}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-black select-none">
      {/* Full-viewport photorealistic monochrome deep-space canvas */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Minimal frameless top-left title */}
      <div className="pointer-events-none absolute top-20 left-5 z-20 sm:top-24 sm:left-8">
        <h1 className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#f2f2f6]/88 sm:text-xs">
          {copy.title}
        </h1>
        <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#8a8a98]/80">
          {groups.length} · {totalItems}
        </p>
      </div>

      {/* Collapsible bottom dock (solid semi-opaque dark, zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-20 flex flex-col items-center px-3 sm:bottom-6 sm:px-6">
        <div className="pointer-events-auto flex w-full max-w-4xl flex-col items-center gap-2">
          {dockOpen && (
            <div className="w-full rounded-2xl border border-[#1e1e26] bg-[#060608]/90 px-3 py-2.5 sm:px-4 sm:py-3">
              {/* Selected planet tech readout */}
              {selectedGroup && (
                <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#191922] pb-2.5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-white">
                    {selectedGroup.title}
                  </span>
                  <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                    {selectedGroup.itemsList.map((item) => (
                      <span key={item} className="font-mono text-[10.5px] text-[#b4b4c2]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Planet selector row */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    resetSignalRef.current += 1;
                  }}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    selectedId === null
                      ? 'border-white/55 bg-white/12 text-white'
                      : 'border-[#1d1d26] bg-transparent text-[#8c8c9c] hover:border-white/25 hover:text-[#e4e4ec]'
                  }`}
                >
                  <RotateCcw className="h-3 w-3" />
                  {copy.overview}
                </button>

                {groups.map((g) => {
                  const active = selectedId === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedId(active ? null : g.id)}
                      className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 text-[10px] tracking-[0.06em] whitespace-nowrap transition-colors ${
                        active
                          ? 'border-white/55 bg-white/12 text-white'
                          : 'border-[#1d1d26] bg-transparent text-[#9898a8] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {g.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1d1d26] bg-[#060608]/88 px-3 py-1 text-[9.5px] uppercase tracking-[0.18em] text-[#8a8a98] transition-colors hover:border-white/30 hover:text-white"
            aria-label={dockOpen ? copy.hideDock : copy.showDock}
          >
            {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            <span>{dockOpen ? copy.hideDock : copy.showDock}</span>
          </button>
        </div>
      </div>

      {/* Screen-reader / crawler accessible full tech stack list */}
      <section className="sr-only" aria-label={copy.title}>
        {groups.map((g) => (
          <div key={g.id}>
            <h2>{g.title}</h2>
            <ul>
              {g.itemsList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
