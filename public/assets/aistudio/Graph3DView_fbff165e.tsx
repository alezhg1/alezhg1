import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { fetchGraphData, saveNebulaLayout } from '../api/client';
import type { GraphDataDto, GraphNodeDto } from '../types';
import { createNebulaRig, type NebulaRenderItem, type NebulaRig } from '../cosmos/nebulaAssets';
import { computeNebulaLayout, type NebulaLayoutInput, type NebulaLayoutResult } from '../cosmos/nebulaLayout';
import { MarkdownBody } from './MarkdownBody';
import {
  CinemaOpticsShader,
  createAsteroidBelt,
  createAtmosphereMaterial,
  createCelestialBodyMaterial,
  createCloudSphereMaterial,
  createDeepSpaceBackdrop,
  createForegroundDust,
  createGlowSpriteTexture,
  createPlanetaryRingMaterial,
  createPlanetaryRingTexture,
  createPlanetTextureSet,
  createRadialRingGeometry,
  createRingParticles,
  createRng,
  createStarfieldPoints,
  createSunStar,
  hashString,
  SpaceAmbientAudio,
  type CelestialBodyUniforms,
  type CosmosQuality,
  type PlanetTextureSet,
  type PlanetTextureStyle,
  type RingVariant,
} from '../cosmos/spaceAssets';

interface Graph3DViewProps {
  onNavigateNode: (node: GraphNodeDto) => void;
}

const KIND_LABEL_RU: Record<GraphNodeDto['kind'], string> = {
  board: 'Тема / Доска',
  calendar: 'Календарь',
  item: 'Заметка',
  event: 'Событие',
  tag: 'Тег',
  note: 'Заметка (Markdown)',
  file: 'Файл',
  nebula: 'Туманность',
};

const NEBULA_HUB_NODE: GraphNodeDto = {
  id: 'hub:nebula',
  kind: 'nebula',
  label: 'Туманность знаний',
  subtitle: 'Заметки и файлы',
  preview: 'Кластерная туманность заметок, wiki-связей, тегов и файлов (включая «Важное»).',
  color: '#FFFFFF',
  weight: 2,
  targetView: 'notes',
};

const QUALITY_LABEL_RU: Record<CosmosQuality, string> = {
  low: 'Низк',
  medium: 'Сред',
  high: 'Выс',
};

const SINGULARITY_NODE: GraphNodeDto = {
  id: 'core:singularity',
  kind: 'board',
  label: 'Главная звезда',
  subtitle: 'Центр пространства',
  preview: 'Центральное ядро, объединяющее системы, доски, заметки и календарь.',
  color: '#FFFFFF',
  weight: 2,
  targetView: 'board',
};

interface PlanetArchetypeSpec {
  style: PlanetTextureStyle;
  radius: number;
  baseTone: number;
  albedoScale: number;
  tiltXDeg: number;
  tiltZDeg: number;
  spinSpeed: number; // negative = retrograde (Venus / Uranus style)
  ringVariant: RingVariant | null;
  ringOpacity: number;
  hasCloudLayer: boolean;
  hasAtmosphere: boolean;
  atmoIntensity: number;
  atmoScale: number;
  atmoFresnelPower: number;
  atmoNightRim: number;
  atmoTwilightWrap: number;
  twilightHaze: number;
  cloudDrift: number;
  differentialShear: number;
  normalScale: number;
  metalness: number;
  oppositionStrength: number;
}

const PLANET_ARCHETYPES: PlanetArchetypeSpec[] = [
  // 1. Massive Banded Gas Giant with huge multi-gap Cassini rings & differential cloud jets
  {
    style: 'gas_giant',
    radius: 6.25,
    baseTone: 158,
    albedoScale: 1.0,
    tiltXDeg: 24,
    tiltZDeg: 8,
    spinSpeed: 0.48,
    ringVariant: 'wide_multi',
    ringOpacity: 0.94,
    hasCloudLayer: false,
    hasAtmosphere: true,
    atmoIntensity: 0.85,
    atmoScale: 1.024,
    atmoFresnelPower: 5.4,
    atmoNightRim: 0.06,
    atmoTwilightWrap: 0.14,
    twilightHaze: 0.18,
    cloudDrift: 0.018,
    differentialShear: 0.85,
    normalScale: 0.38,
    metalness: 0.04,
    oppositionStrength: 0.18,
  },
  // 2. Dense-Atmosphere Shrouded World: retrograde spin, separate cloud sphere, wide glowing twilight rim
  {
    style: 'dense_atmosphere',
    radius: 1.80,
    baseTone: 184,
    albedoScale: 1.05,
    tiltXDeg: 6,
    tiltZDeg: -4,
    spinSpeed: -0.09,
    ringVariant: null,
    ringOpacity: 0,
    hasCloudLayer: true,
    hasAtmosphere: true,
    atmoIntensity: 1.48,
    atmoScale: 1.052,
    atmoFresnelPower: 3.1,
    atmoNightRim: 0.16,
    atmoTwilightWrap: 0.36,
    twilightHaze: 0.92,
    cloudDrift: 0.004,
    differentialShear: 0.25,
    normalScale: 0.55,
    metalness: 0.06,
    oppositionStrength: 0.22,
  },
  // 3. Uranus-style Ice Giant lying sideways (~93 deg tilt) with thin dim vertical rings
  {
    style: 'ice_giant',
    radius: 3.65,
    baseTone: 186,
    albedoScale: 1.0,
    tiltXDeg: 93,
    tiltZDeg: 14,
    spinSpeed: -0.34,
    ringVariant: 'thin_sharp',
    ringOpacity: 0.58,
    hasCloudLayer: false,
    hasAtmosphere: true,
    atmoIntensity: 0.92,
    atmoScale: 1.03,
    atmoFresnelPower: 4.6,
    atmoNightRim: 0.08,
    atmoTwilightWrap: 0.18,
    twilightHaze: 0.22,
    cloudDrift: 0.006,
    differentialShear: 0.3,
    normalScale: 0.28,
    metalness: 0.1,
    oppositionStrength: 0.16,
  },
  // 4. Airless Rugged Rocky World: deep craters & tectonic rifts, razor terminator, zero atmosphere
  {
    style: 'rocky_cratered',
    radius: 0.96,
    baseTone: 132,
    albedoScale: 1.0,
    tiltXDeg: 11,
    tiltZDeg: -7,
    spinSpeed: 0.14,
    ringVariant: null,
    ringOpacity: 0,
    hasCloudLayer: false,
    hasAtmosphere: false,
    atmoIntensity: 0,
    atmoScale: 1,
    atmoFresnelPower: 6.0,
    atmoNightRim: 0,
    atmoTwilightWrap: 0,
    twilightHaze: 0,
    cloudDrift: 0,
    differentialShear: 0,
    normalScale: 1.35,
    metalness: 0.02,
    oppositionStrength: 0.34,
  },
  // 5. Volcanic Nightside World: scorched basalt with glowing white/silver magma fractures on #000000 dark side
  {
    style: 'lava_nightside',
    radius: 1.38,
    baseTone: 74,
    albedoScale: 0.92,
    tiltXDeg: 19,
    tiltZDeg: 11,
    spinSpeed: 0.11,
    ringVariant: null,
    ringOpacity: 0,
    hasCloudLayer: false,
    hasAtmosphere: true,
    atmoIntensity: 0.44,
    atmoScale: 1.018,
    atmoFresnelPower: 6.4,
    atmoNightRim: 0.04,
    atmoTwilightWrap: 0.1,
    twilightHaze: 0.06,
    cloudDrift: 0,
    differentialShear: 0,
    normalScale: 1.15,
    metalness: 0.08,
    oppositionStrength: 0.18,
  },
  // 6. High-Albedo Fractured Ice Planet: glossy frozen shell with sharp cryo-lineae
  {
    style: 'icy_cracked',
    radius: 1.15,
    baseTone: 214,
    albedoScale: 1.08,
    tiltXDeg: 34,
    tiltZDeg: -16,
    spinSpeed: 0.27,
    ringVariant: null,
    ringOpacity: 0,
    hasCloudLayer: false,
    hasAtmosphere: true,
    atmoIntensity: 0.52,
    atmoScale: 1.016,
    atmoFresnelPower: 6.2,
    atmoNightRim: 0.04,
    atmoTwilightWrap: 0.08,
    twilightHaze: 0,
    cloudDrift: 0,
    differentialShear: 0,
    normalScale: 1.1,
    metalness: 0.22,
    oppositionStrength: 0.26,
  },
  // 7. Tiny Pitch-Dark Dwarf / Dead Planet: barely catches light except razor-sharp sunlit crescent
  {
    style: 'dwarf_void',
    radius: 0.53,
    baseTone: 58,
    albedoScale: 0.42,
    tiltXDeg: 47,
    tiltZDeg: 28,
    spinSpeed: 0.08,
    ringVariant: null,
    ringOpacity: 0,
    hasCloudLayer: false,
    hasAtmosphere: false,
    atmoIntensity: 0,
    atmoScale: 1,
    atmoFresnelPower: 6.0,
    atmoNightRim: 0,
    atmoTwilightWrap: 0,
    twilightHaze: 0,
    cloudDrift: 0,
    differentialShear: 0,
    normalScale: 1.4,
    metalness: 0.02,
    oppositionStrength: 0.2,
  },
];

interface HubRig {
  node: GraphNodeDto;
  seed: number;
  archetype: PlanetArchetypeSpec;
  group: THREE.Group;
  precessionGroup: THREE.Group;
  axialGroup: THREE.Group;
  saturnPivot: THREE.Group;
  isSaturn: boolean;
  planetMesh: THREE.Mesh;
  planetUniforms: CelestialBodyUniforms;
  texSet: PlanetTextureSet;
  hdUpgraded: boolean;
  hdUpgradeScheduled: boolean;
  cloudMesh: THREE.Mesh | null;
  cloudUniforms: { uCloudMap: { value: THREE.Texture }; uProximity: { value: number }; uTwilightHaze: { value: number } } | null;
  cloudSpinSpeed: number;
  ringMesh: THREE.Mesh | null;
  ringUniforms: {
    uPlanetPos: { value: THREE.Vector3 };
    uMoonPositions: { value: THREE.Vector3[] };
    uMoonRadii: { value: number[] };
    uMoonCount: { value: number };
  } | null;
  ringParticles: {
    mesh: THREE.InstancedMesh;
    uniforms: { uPlanetPos: { value: THREE.Vector3 }; uPlanetRadius: { value: number }; uVisibility: { value: number } };
  } | null;
  orbitLine: THREE.LineLoop;
  orbitMat: THREE.LineBasicMaterial;
  orbitOpacity: number;
  planetRadius: number;
  spinSpeed: number;
  precessionSpeed: number;
  nutationAmp: number;
  baseTiltX: number;
  atmosphereMat: THREE.ShaderMaterial | null;
  atmoUniforms: {
    uIntensity: { value: number };
    uProximity: { value: number };
  } | null;
  baseAtmoIntensity: number;
  satellites: Array<{
    node: GraphNodeDto;
    seed: number;
    group: THREE.Group;
    moonMesh: THREE.Mesh;
    moonRadius: number;
    ringRadius: number;
    eccentricity: number;
    angle: number;
    speed: number;
    tiltX: number;
    tiltZ: number;
    worldPos: THREE.Vector3;
  }>;
  angle: number;
  orbitRadiusX: number;
  orbitRadiusZ: number;
  focalOffset: number;
  orbitSpeed: number;
  tiltX: number;
  tiltZ: number;
  orbitYaw: number;
}

export const Graph3DView: React.FC<Graph3DViewProps> = ({ onNavigateNode }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [graphData, setGraphData] = useState<GraphDataDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const getPlanetScaleMultiplier = useCallback((): number => {
    try {
      const raw = localStorage.getItem('psych_cosmos_planet_scale');
      const parsed = raw ? parseFloat(raw) : 1.0;
      return isNaN(parsed) ? 1.0 : Math.min(2.5, Math.max(0.8, parsed));
    } catch {
      return 1.0;
    }
  }, []);

  const [focusedTargetId, setFocusedTargetId] = useState<string | null>(null);
  const focusedTargetRef = useRef<string | null>(null);
  focusedTargetRef.current = focusedTargetId;

  const [selectedNode, setSelectedNode] = useState<GraphNodeDto | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNodeDto | null>(null);
  const [uiHidden, setUiHidden] = useState(false);
  const [quality, setQuality] = useState<CosmosQuality>('medium');
  const qualityRef = useRef<CosmosQuality>(quality);
  qualityRef.current = quality;

  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioRef = useRef<SpaceAmbientAudio | null>(null);

  const [nebulaSearch, setNebulaSearch] = useState('');
  const [nebulaTagFilter, setNebulaTagFilter] = useState('');

  const hoveredNodeIdRef = useRef<string | null>(null);
  const hoveredHubIdRef = useRef<string | null>(null);
  const selectedNodeIdRef = useRef<string | null>(null);
  selectedNodeIdRef.current = selectedNode?.id || null;
  const matchedKeysRef = useRef<Set<string> | null>(null);

  const flyToRef = useRef<((targetId: string | null) => void) | null>(null);
  const applyQualityRef = useRef<((q: CosmosQuality) => void) | null>(null);
  const nebulaRigRef = useRef<NebulaRig | null>(null);
  const onNavigateRef = useRef(onNavigateNode);
  onNavigateRef.current = onNavigateNode;

  const isInNebulaView = Boolean(
    focusedTargetId &&
      (focusedTargetId === 'hub:nebula' ||
        focusedTargetId.startsWith('note:') ||
        focusedTargetId.startsWith('file:'))
  );

  const nebulaTags = useMemo(() => {
    if (!graphData) return [] as string[];
    const set = new Set<string>();
    for (const n of graphData.notes || []) {
      for (const t of n.tags) set.add(t);
    }
    return [...set].sort();
  }, [graphData]);

  const matchedNebulaKeys = useMemo(() => {
    if (!graphData) return null;
    const q = nebulaSearch.trim().toLowerCase();
    const tag = nebulaTagFilter.trim().toLowerCase();
    if (!q && !tag) return null;

    const matched = new Set<string>();
    for (const n of graphData.notes || []) {
      if (tag === '__important__') continue;
      if (tag && !n.tags.includes(tag)) continue;
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.preview.toLowerCase().includes(q) &&
        !n.tags.some((t) => t.includes(q))
      ) {
        continue;
      }
      matched.add(`note:${n.id}`);
    }
    for (const f of graphData.files || []) {
      if (tag === '__important__' && !f.isImportant) continue;
      if (tag && tag !== '__important__' && !f.badges.some((b) => b.label.toLowerCase() === tag)) continue;
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.badges.some((b) => b.label.toLowerCase().includes(q) || b.comment.toLowerCase().includes(q))
      ) {
        continue;
      }
      matched.add(`file:${f.id}`);
    }
    return matched;
  }, [graphData, nebulaSearch, nebulaTagFilter]);

  matchedKeysRef.current = matchedNebulaKeys;

  useEffect(() => {
    nebulaRigRef.current?.applyState({
      hoveredKey: hoveredNodeIdRef.current,
      selectedKey: selectedNodeIdRef.current,
      matchedKeys: matchedNebulaKeys,
    });
  }, [matchedNebulaKeys, selectedNode]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchGraphData()
      .then((d) => {
        if (alive) setGraphData(d);
      })
      .catch((err) => console.error('[cosmos] load error:', err))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const toggleSound = () => {
    if (!audioRef.current) {
      audioRef.current = new SpaceAmbientAudio();
    }
    if (soundEnabled) {
      audioRef.current.stop();
      setSoundEnabled(false);
    } else {
      audioRef.current.start();
      setSoundEnabled(true);
    }
  };

  const cycleQuality = () => {
    const next: CosmosQuality =
      quality === 'low' ? 'medium' : quality === 'medium' ? 'high' : 'low';
    setQuality(next);
    qualityRef.current = next;
    applyQualityRef.current?.(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
      if (!e.shiftKey && (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р')) {
        setUiHidden((v) => !v);
      } else if (e.key === 'Escape' && !e.shiftKey) {
        if (selectedNode) {
          setSelectedNode(null);
          if (focusedTargetId && (focusedTargetId.startsWith('note:') || focusedTargetId.startsWith('file:'))) {
            flyToRef.current?.('hub:nebula');
          }
        } else if (focusedTargetId) {
          flyToRef.current?.(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedTargetId, selectedNode]);

  const { hubs, satellitesByHub } = useMemo(() => {
    if (!graphData) {
      return { hubs: [] as GraphNodeDto[], satellitesByHub: new Map<string, GraphNodeDto[]>() };
    }
    const systems = graphData.systems || [];
    const hubList: GraphNodeDto[] = systems.map((sys) => ({
      id: `sys:${sys.id}`,
      kind: 'board',
      label: sys.title,
      subtitle: 'Система',
      preview: `Система: ${sys.title}`,
      color: '#FFFFFF',
      weight: 3,
      targetView: 'board',
      systemId: sys.id,
    }));

    if (hubList.length === 0) {
      hubList.push({
        id: 'sys:default',
        kind: 'board',
        label: 'Основная система',
        subtitle: 'Система',
        preview: 'Основное рабочее пространство',
        color: '#FFFFFF',
        weight: 3,
        targetView: 'board',
      });
    }

    const satMap = new Map<string, GraphNodeDto[]>();
    for (const h of hubList) satMap.set(h.id, []);

    const defaultHubId = hubList[0].id;
    for (const n of graphData.nodes) {
      if (n.kind !== 'board') continue;
      let matchedHubId = defaultHubId;
      if (n.systemId) {
        matchedHubId = `sys:${n.systemId}`;
      } else if (n.boardId) {
        const parentBoard = graphData.nodes.find((x) => x.id === n.boardId || x.id === `board:${n.boardId}`);
        if (parentBoard && parentBoard.systemId) {
          matchedHubId = `sys:${parentBoard.systemId}`;
        }
      }
      if (!satMap.has(matchedHubId)) {
        satMap.set(matchedHubId, []);
      }
      const arr = satMap.get(matchedHubId)!;
      if (!arr.some((x) => x.id === n.id)) {
        arr.push(n);
      }
    }

    for (const h of hubList) {
      const sats = satMap.get(h.id) || [];
      if (sats.length > 0) {
        h.boardId = sats[0].boardId;
        h.subtitle = `Система · досок: ${sats.length}`;
      }
    }

    return { hubs: hubList, satellitesByHub: satMap };
  }, [graphData]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !graphData) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const itemCount = graphData.nodes.length;
    const systemCount = graphData.systems?.length || 0;
    const galaxyScale = 1 + Math.max(0, (hubs.length - 5) * 0.12 + systemCount * 0.08 + itemCount * 0.01);
    const defaultOverviewOffset = new THREE.Vector3(0, 150 * galaxyScale, 710 * galaxyScale);

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const dbg = probe.getExtension('WEBGL_debug_renderer_info');
        const param = dbg ? dbg.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpuName = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpuName);
      } catch {
        return false;
      }
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000');

    const camera = new THREE.PerspectiveCamera(27, width / height, 0.25, 8000);
    camera.position.copy(defaultOverviewOffset);

    const getQualityPixelRatio = (q: CosmosQuality) => {
      if (isSoftwareGl) return 1;
      const dpr = window.devicePixelRatio || 1;
      if (q === 'low') return 1;
      if (q === 'medium') return Math.min(dpr, 1.5);
      return Math.min(dpr, 1.85);
    };

    const initialQuality = qualityRef.current;
    const initialPixelRatio = getQualityPixelRatio(initialQuality);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(initialPixelRatio);
    renderer.setSize(width, height);
    renderer.domElement.style.cursor = 'crosshair';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const hdrRenderTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(width * initialPixelRatio)),
      Math.max(1, Math.floor(height * initialPixelRatio)),
      {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      }
    );

    const composer = new EffectComposer(renderer, hdrRenderTarget);
    composer.setPixelRatio(initialPixelRatio);
    composer.setSize(width, height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5))),
      0.58,
      0.52,
      1.12
    );
    const opticsPass = new ShaderPass(CinemaOpticsShader);
    opticsPass.uniforms.uAspect.value = width / height;

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(opticsPass);

    const glowTex = createGlowSpriteTexture();
    const backdrop = createDeepSpaceBackdrop();
    const starfield = createStarfieldPoints(75000, 950, 2900, initialPixelRatio);
    const asteroidBelt = createAsteroidBelt(1600, 480 * galaxyScale, 600 * galaxyScale);
    const foregroundDust = createForegroundDust(1000, 660 * galaxyScale, initialPixelRatio);
    const sunStar = createSunStar(glowTex, SINGULARITY_NODE);

    scene.add(
      backdrop.mesh,
      starfield.points,
      asteroidBelt.mesh,
      foregroundDust.points,
      sunStar.group
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.045;
    controls.minDistance = 1.6;
    controls.maxDistance = 3000;

    const disposables: Array<{ dispose: () => void }> = [glowTex, hdrRenderTarget];
    const clickables: THREE.Mesh[] = [sunStar.clickable];

    // ==================== CLUSTER NEBULA (OFF TO SIDE / BACK OF SYSTEM) ====================
    const nebulaCenter = new THREE.Vector3(320 * galaxyScale, 55 * galaxyScale, -720 * galaxyScale);
    let nebulaRig: NebulaRig | null = null;
    let nebulaWorker: Worker | null = null;

    const mountNebula = (layoutResult: NebulaLayoutResult) => {
      if (disposed) return;
      const rig = createNebulaRig({
        notes: graphData.notes || [],
        files: graphData.files || [],
        knowledgeLinks: graphData.knowledgeLinks || [],
        positions: layoutResult.positions,
        clusters: layoutResult.clusters,
        pixelRatio: getQualityPixelRatio(qualityRef.current),
        nebulaCenter,
      });
      rig.setQuality(qualityRef.current, getQualityPixelRatio(qualityRef.current));
      rig.applyState({
        hoveredKey: hoveredNodeIdRef.current,
        selectedKey: selectedNodeIdRef.current,
        matchedKeys: matchedKeysRef.current,
      });
      nebulaRig = rig;
      nebulaRigRef.current = rig;
      scene.add(rig.group);
      clickables.push(rig.coreHitMesh);

      if (!layoutResult.fromCache && Object.keys(layoutResult.positions).length > 0) {
        void saveNebulaLayout(layoutResult.signature, layoutResult.positions).catch(() => {});
      }
    };

    const nebulaInput: NebulaLayoutInput = {
      notes: graphData.notes || [],
      files: graphData.files || [],
      knowledgeLinks: graphData.knowledgeLinks || [],
      savedSignature: graphData.savedNebulaLayout?.signature || null,
      savedPositions: graphData.savedNebulaLayout?.positions || null,
    };

    try {
      nebulaWorker = new Worker(new URL('../cosmos/nebulaWorker.ts', import.meta.url), { type: 'module' });
      nebulaWorker.onmessage = (ev: MessageEvent<{ ok: boolean; result?: NebulaLayoutResult }>) => {
        if (ev.data?.ok && ev.data.result) {
          mountNebula(ev.data.result);
        } else {
          mountNebula(computeNebulaLayout(nebulaInput));
        }
        nebulaWorker?.terminate();
        nebulaWorker = null;
      };
      nebulaWorker.onerror = () => {
        mountNebula(computeNebulaLayout(nebulaInput));
        nebulaWorker?.terminate();
        nebulaWorker = null;
      };
      nebulaWorker.postMessage(nebulaInput);
    } catch {
      mountNebula(computeNebulaLayout(nebulaInput));
    }

    // Varied monochrome moon texture pool (icy Europa cracks, matte craters, pitch-dark captured rock)
    const moonTexturePool = [0, 1, 2, 3, 4, 5].map((mIdx) => {
      const style: PlanetTextureStyle =
        mIdx % 3 === 0 ? 'fractured_ice' : mIdx % 3 === 1 ? 'craters_lunar' : 'dwarf_void';
      const tone = style === 'fractured_ice' ? 215 : style === 'dwarf_void' ? 52 : 138;
      const texSet = createPlanetTextureSet(9101 + mIdx * 373, style, tone, maxAnisotropy, 256);
      disposables.push(texSet);
      return { style, texSet };
    });
    const sharedUnitSphere = new THREE.SphereGeometry(1, 24, 18);
    disposables.push(sharedUnitSphere);

    const hubRigs: HubRig[] = [];
    const hubByIdMap = new Map<string, HubRig>();

    // Keplerian tilted orbit with eccentricity & ascending node yaw (star sits at focal offset)
    const placeOnKeplerOrbit = (
      angle: number,
      rx: number,
      rz: number,
      focalOffset: number,
      tiltX: number,
      tiltZ: number,
      yaw: number,
      out: THREE.Vector3
    ) => {
      const x0 = Math.cos(angle) * rx - focalOffset;
      const z0 = Math.sin(angle) * rz;
      const y1 = -z0 * Math.sin(tiltX);
      const z1 = z0 * Math.cos(tiltX);
      const x2 = x0 * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
      const y2 = x0 * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      out.set(x2 * cosY - z1 * sinY, y2, x2 * sinY + z1 * cosY);
    };

    // Non-uniform orbital spacing across deep space (no repeated cadence)
    const orbitSlotBases = [108, 156, 224, 295, 368, 438, 515];

    hubs.forEach((hub, idx) => {
      const seed = hashString(hub.id);
      const rng = createRng(seed);

      // Assign distinct non-repeating planet archetype + slight per-seed perturbation if > 7 hubs
      const baseArchetype = PLANET_ARCHETYPES[idx % PLANET_ARCHETYPES.length];
      const lap = Math.floor(idx / PLANET_ARCHETYPES.length);
      const archetype: PlanetArchetypeSpec =
        lap === 0
          ? baseArchetype
          : {
              ...baseArchetype,
              radius: Number((baseArchetype.radius * (0.85 + rng() * 0.34)).toFixed(2)),
              tiltXDeg: baseArchetype.tiltXDeg + (rng() - 0.5) * 28,
              tiltZDeg: baseArchetype.tiltZDeg + (rng() - 0.5) * 24,
              spinSpeed: baseArchetype.spinSpeed * (0.75 + rng() * 0.55) * (rng() < 0.25 ? -1 : 1),
              ringVariant: lap % 2 === 1 && baseArchetype.style === 'icy_cracked' ? 'double_gap' : baseArchetype.ringVariant,
              ringOpacity: baseArchetype.ringOpacity || (lap % 2 === 1 && baseArchetype.style === 'icy_cracked' ? 0.72 : 0),
            };

      const g = new THREE.Group();
      const satCount = (satellitesByHub.get(hub.id) || []).length;
      const baseDist = orbitSlotBases[idx % orbitSlotBases.length] + lap * 92 + (rng() - 0.5) * 18 + Math.min(16, satCount * 1.1);
      const radiusBase = baseDist * galaxyScale;

      // Individual orbital eccentricity (0.05..0.24) & inclination
      const ecc = 0.05 + rng() * 0.19;
      const orbitRadiusX = radiusBase * (1 + ecc * 0.5);
      const orbitRadiusZ = orbitRadiusX * Math.sqrt(1 - ecc * ecc);
      const focalOffset = orbitRadiusX * ecc;
      const tiltX = (rng() - 0.5) * 0.44;
      const tiltZ = (rng() - 0.5) * 0.38;
      const orbitYaw = rng() * Math.PI * 2;
      const angle = (idx / Math.max(1, hubs.length)) * Math.PI * 2 + rng() * 0.9;

      const planetRadius = Number((archetype.radius * getPlanetScaleMultiplier()).toFixed(2));
      const texSet = createPlanetTextureSet(
        seed + idx * 97,
        archetype.style,
        archetype.baseTone,
        maxAnisotropy,
        512,
        archetype.hasCloudLayer
      );

      let ringTex: THREE.CanvasTexture | null = null;
      let ringInner = 0;
      let ringOuter = 0;
      let ringMesh: THREE.Mesh | null = null;
      let ringUniforms: HubRig['ringUniforms'] = null;
      let ringParticles: HubRig['ringParticles'] = null;

      if (archetype.ringVariant) {
        const variant = archetype.ringVariant;
        ringInner = planetRadius * (variant === 'thin_sharp' ? 1.56 : 1.38);
        ringOuter = ringInner + planetRadius * (variant === 'wide_multi' ? 1.38 : variant === 'double_gap' ? 1.05 : 0.62);
        const ringGeo = createRadialRingGeometry(ringInner, ringOuter, 128);
        ringTex = createPlanetaryRingTexture(seed + idx * 31, variant, maxAnisotropy);
        const ringBuilt = createPlanetaryRingMaterial(ringTex, archetype.ringOpacity, planetRadius);
        ringMesh = new THREE.Mesh(ringGeo, ringBuilt.material);
        ringMesh.rotation.x = Math.PI * 0.5;
        ringUniforms = ringBuilt.uniforms;

        const debris = createRingParticles(seed + idx * 53, ringInner * 1.03, ringOuter * 0.97, planetRadius, 240);
        ringParticles = { mesh: debris.mesh, uniforms: debris.uniforms };
        disposables.push(ringGeo, ringTex, ringBuilt.material, debris);
      }

      const planetGeo = new THREE.SphereGeometry(planetRadius, 56, 40);
      const bodyBuilt = createCelestialBodyMaterial({
        map: texSet.map,
        normalMap: texSet.normalMap,
        roughnessMap: texSet.roughnessMap,
        emissiveMap: texSet.emissiveMap,
        cloudMap: texSet.cloudMap,
        ringMap: ringTex,
        cloudDrift: archetype.cloudDrift,
        differentialShear: archetype.differentialShear,
        albedoScale: archetype.albedoScale,
        metalness: archetype.metalness,
        normalScale: archetype.normalScale,
        oppositionStrength: archetype.oppositionStrength,
        twilightHaze: archetype.twilightHaze,
        emissiveStrength: archetype.style === 'lava_nightside' ? 1.85 : 0,
        ringInner,
        ringOuter,
      });
      const planetMesh = new THREE.Mesh(planetGeo, bodyBuilt.material);
      disposables.push(planetGeo, bodyBuilt.material);

      // SaturnPivot: Common parent container for Saturn planet mesh & rings
      const isSaturn = archetype.style === 'gas_giant';
      const saturnPivot = new THREE.Group();
      saturnPivot.name = isSaturn ? 'SaturnPivot' : `PlanetPivot_${idx}`;
      const axialGroup = saturnPivot;
      const baseTiltX = THREE.MathUtils.degToRad(archetype.tiltXDeg);
      axialGroup.rotation.x = baseTiltX;
      axialGroup.rotation.z = THREE.MathUtils.degToRad(archetype.tiltZDeg);

      // Planet mesh placed inside saturnPivot container
      saturnPivot.add(planetMesh);

      let cloudMesh: THREE.Mesh | null = null;
      let cloudUniforms: HubRig['cloudUniforms'] = null;
      if (archetype.hasCloudLayer && texSet.cloudMap) {
        const cloudGeo = new THREE.SphereGeometry(planetRadius * 1.022, 48, 34);
        const cloudBuilt = createCloudSphereMaterial(texSet.cloudMap);
        cloudBuilt.uniforms.uTwilightHaze.value = archetype.twilightHaze * 0.2;
        cloudMesh = new THREE.Mesh(cloudGeo, cloudBuilt.material);
        cloudUniforms = cloudBuilt.uniforms;
        axialGroup.add(cloudMesh);
        disposables.push(cloudGeo, cloudBuilt.material);
      }

      if (ringMesh) axialGroup.add(ringMesh);
      if (ringParticles) axialGroup.add(ringParticles.mesh);

      let atmosphereMat: THREE.ShaderMaterial | null = null;
      let atmoUniforms: HubRig['atmoUniforms'] = null;
      if (archetype.hasAtmosphere) {
        const atmoGeo = new THREE.SphereGeometry(planetRadius * archetype.atmoScale, 42, 30);
        const atmoBuilt = createAtmosphereMaterial({
          intensity: archetype.atmoIntensity,
          fresnelPower: archetype.atmoFresnelPower,
          nightRim: archetype.atmoNightRim,
          twilightWrap: archetype.atmoTwilightWrap,
        });
        atmosphereMat = atmoBuilt.material;
        atmoUniforms = atmoBuilt.uniforms;
        const atmoMesh = new THREE.Mesh(atmoGeo, atmosphereMat);
        axialGroup.add(atmoMesh);
        disposables.push(atmoGeo, atmosphereMat);
      }

      const precessionGroup = new THREE.Group();
      precessionGroup.rotation.y = isSaturn ? 0 : rng() * Math.PI * 2;
      precessionGroup.add(saturnPivot);

      const hitRadius = Math.max(2.0, ringMesh ? ringOuter * 1.15 : planetRadius * 2.5);
      const hitGeo = new THREE.SphereGeometry(hitRadius, 10, 10);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { node: hub, hubId: hub.id, kind: 'hub' };
      clickables.push(hitMesh);
      disposables.push(hitGeo, hitMat);

      g.add(precessionGroup, hitMesh);

      // Orbit line matching exact tilted Keplerian ellipse (hidden until hover)
      const orbitPts: THREE.Vector3[] = [];
      const orbitSegs = 200;
      const _op = new THREE.Vector3();
      for (let s = 0; s < orbitSegs; s++) {
        const a = (s / orbitSegs) * Math.PI * 2;
        placeOnKeplerOrbit(a, orbitRadiusX, orbitRadiusZ, focalOffset, tiltX, tiltZ, orbitYaw, _op);
        orbitPts.push(_op.clone());
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      orbitLine.visible = false;
      scene.add(orbitLine);
      disposables.push(orbitGeo, orbitMat);

      // Moons on individually tilted elliptical orbits with tidal locking + libration
      const sats = satellitesByHub.get(hub.id) || [];
      const satRefs: HubRig['satellites'] = [];
      const minMoonOrbit = ringMesh ? ringOuter * 1.25 : Math.max(2.1, planetRadius * 2.35);

      sats.forEach((sat, sIdx) => {
        const mSeed = hashString(sat.id);
        const mRng = createRng(mSeed);
        const satRingRad = minMoonOrbit + sIdx * Math.max(0.95, planetRadius * 0.72) + mRng() * 0.6;
        const satEcc = 0.03 + mRng() * 0.14;
        const mTiltX = (mRng() - 0.5) * 0.95;
        const mTiltZ = (mRng() - 0.5) * 0.85;
        const sAngle = (sIdx / Math.max(1, sats.length)) * Math.PI * 2 + mRng() * 1.2;

        // Realistic moon sizing relative to parent planet
        const moonRadius = Number(
          Math.max(0.08, Math.min(planetRadius * 0.28, 0.09 + mRng() * 0.12)).toFixed(2)
        );
        const poolEntry = moonTexturePool[(mSeed + sIdx) % moonTexturePool.length];
        const moonTint = poolEntry.style === 'fractured_ice' ? 1.05 : poolEntry.style === 'dwarf_void' ? 0.45 : 0.72 + mRng() * 0.24;

        const sg = new THREE.Group();
        const moonBuilt = createCelestialBodyMaterial({
          map: poolEntry.texSet.map,
          normalMap: poolEntry.texSet.normalMap,
          roughnessMap: poolEntry.texSet.roughnessMap,
          tint: moonTint,
          metalness: poolEntry.style === 'fractured_ice' ? 0.22 : 0.03,
          normalScale: 1.35,
          oppositionStrength: poolEntry.style === 'fractured_ice' ? 0.34 : 0.24,
        });
        const moonMesh = new THREE.Mesh(sharedUnitSphere, moonBuilt.material);
        moonMesh.scale.setScalar(moonRadius);

        const sHitGeo = new THREE.SphereGeometry(Math.max(1.05, moonRadius * 5.0), 8, 8);
        const sHitMat = new THREE.MeshBasicMaterial({ visible: false });
        const sHit = new THREE.Mesh(sHitGeo, sHitMat);
        sHit.userData = { node: sat, parentHubId: hub.id, kind: 'sat' };
        clickables.push(sHit);

        sg.add(moonMesh, sHit);
        g.add(sg);
        disposables.push(moonBuilt.material, sHitGeo, sHitMat);

        satRefs.push({
          node: sat,
          seed: mSeed,
          group: sg,
          moonMesh,
          moonRadius,
          ringRadius: satRingRad,
          eccentricity: satEcc,
          angle: sAngle,
          speed: (0.28 + (sIdx % 4) * 0.09 + mRng() * 0.06) * (mRng() < 0.18 ? -1 : 1),
          tiltX: mTiltX,
          tiltZ: mTiltZ,
          worldPos: new THREE.Vector3(),
        });
      });

      scene.add(g);

      const rig: HubRig = {
        node: hub,
        seed: seed + idx * 97,
        archetype,
        group: g,
        precessionGroup,
        axialGroup,
        saturnPivot,
        isSaturn,
        planetMesh,
        planetUniforms: bodyBuilt.uniforms,
        texSet,
        hdUpgraded: false,
        hdUpgradeScheduled: false,
        cloudMesh,
        cloudUniforms,
        cloudSpinSpeed: archetype.hasCloudLayer ? archetype.spinSpeed * 2.15 + 0.08 : 0,
        ringMesh,
        ringUniforms,
        ringParticles,
        orbitLine,
        orbitMat,
        orbitOpacity: 0,
        planetRadius,
        spinSpeed: archetype.spinSpeed,
        precessionSpeed: 0.026 + rng() * 0.014, // ~1 cycle per 3-4 min
        nutationAmp: 0.012 + rng() * 0.008,
        baseTiltX,
        atmosphereMat,
        atmoUniforms,
        baseAtmoIntensity: archetype.atmoIntensity,
        satellites: satRefs,
        angle,
        orbitRadiusX,
        orbitRadiusZ,
        focalOffset,
        orbitSpeed: Math.max(0.016, 0.052 - idx * 0.004 + (rng() - 0.5) * 0.008),
        tiltX,
        tiltZ,
        orbitYaw,
      };

      hubRigs.push(rig);
      hubByIdMap.set(hub.id, rig);
    });

    // Live quality switcher
    let bloomActive = initialQuality !== 'low' && !isSoftwareGl;
    const applyQuality = (q: CosmosQuality) => {
      const pr = getQualityPixelRatio(q);
      const cw = container.clientWidth || 800;
      const ch = container.clientHeight || 600;

      renderer.setPixelRatio(pr);
      renderer.setSize(cw, ch);
      composer.setPixelRatio(pr);
      composer.setSize(cw, ch);

      const bloomScale = q === 'high' ? 0.68 : 0.5;
      bloomPass.resolution.set(Math.max(1, Math.floor(cw * bloomScale)), Math.max(1, Math.floor(ch * bloomScale)));
      bloomActive = q !== 'low' && !isSoftwareGl;
      bloomPass.enabled = bloomActive;

      starfield.uniforms.uPixelRatio.value = pr;
      foregroundDust.uniforms.uPixelRatio.value = pr;
      starfield.geometry.setDrawRange(0, q === 'low' ? 22000 : q === 'medium' ? 48000 : 75000);
      asteroidBelt.mesh.count = q === 'low' ? 420 : q === 'medium' ? 950 : 1600;
      sunStar.uniforms.uHdrGain.value = isSoftwareGl ? 1.35 : q === 'low' ? 2.4 : 3.2;
      opticsPass.uniforms.uGrainIntensity.value = q === 'low' ? 0.0 : 0.022;
      nebulaRig?.setQuality(q, pr);
    };
    applyQuality(initialQuality);
    applyQualityRef.current = applyQuality;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let flyState: {
      active: boolean;
      progress: number;
      duration: number;
      startCamPos: THREE.Vector3;
      startTarget: THREE.Vector3;
      desiredOffset: THREE.Vector3;
      targetId: string | null;
    } | null = null;

    let isUserInteracting = false;
    controls.addEventListener('start', () => {
      isUserInteracting = true;
      if (flyState) flyState.active = false;
    });
    controls.addEventListener('end', () => {
      isUserInteracting = false;
    });

    const _nebWorldTmp = new THREE.Vector3();
    const getAnchorWorldPos = (targetId: string | null, out: THREE.Vector3): THREE.Vector3 => {
      if (!targetId || targetId === 'core:singularity') return out.set(0, 0, 0);
      if (targetId === 'hub:nebula') return out.copy(nebulaCenter);
      if ((targetId.startsWith('note:') || targetId.startsWith('file:')) && nebulaRig) {
        const it = nebulaRig.itemByKey.get(targetId);
        if (it) {
          _nebWorldTmp.copy(it.localPos).applyQuaternion(nebulaRig.group.quaternion).add(nebulaRig.group.position);
          return out.copy(_nebWorldTmp);
        }
        return out.copy(nebulaCenter);
      }
      const rig = hubByIdMap.get(targetId);
      return rig ? out.copy(rig.group.position) : out.set(0, 0, 0);
    };

    const _radialTmp = new THREE.Vector3();
    const triggerHdUpgrade = (rig: HubRig) => {
      if (rig.hdUpgraded || rig.hdUpgradeScheduled) return;
      rig.hdUpgradeScheduled = true;
      window.setTimeout(() => {
        if (disposed) return;
        const hdTex = createPlanetTextureSet(
          rig.seed,
          rig.archetype.style,
          rig.archetype.baseTone,
          maxAnisotropy,
          1024,
          rig.archetype.hasCloudLayer
        );
        const oldTex = rig.texSet;
        rig.texSet = hdTex;
        rig.planetUniforms.uMap.value = hdTex.map;
        rig.planetUniforms.uNormalMap.value = hdTex.normalMap;
        rig.planetUniforms.uRoughnessMap.value = hdTex.roughnessMap;
        if (hdTex.emissiveMap) rig.planetUniforms.uEmissiveMap.value = hdTex.emissiveMap;
        if (hdTex.cloudMap) {
          rig.planetUniforms.uCloudMap.value = hdTex.cloudMap;
          if (rig.cloudUniforms) rig.cloudUniforms.uCloudMap.value = hdTex.cloudMap;
        }
        oldTex.dispose();
        rig.hdUpgraded = true;
      }, 140);
    };

    const startFlyTo = (targetId: string | null) => {
      setFocusedTargetId(targetId);
      focusedTargetRef.current = targetId;

      const rig = targetId ? hubByIdMap.get(targetId) : undefined;
      let offset: THREE.Vector3;
      if (targetId === null) {
        offset = defaultOverviewOffset.clone();
      } else if (targetId === 'core:singularity') {
        offset = new THREE.Vector3(0, 32, 138);
      } else if (targetId === 'hub:nebula') {
        offset = new THREE.Vector3(-42, 24, 146);
      } else if (targetId.startsWith('note:') || targetId.startsWith('file:')) {
        offset = new THREE.Vector3(-10, 6, 30);
      } else {
        if (rig) triggerHdUpgrade(rig);
        const pos = rig ? rig.group.position : _radialTmp.set(0, 0, 1);
        const radAngle = Math.atan2(pos.z, pos.x);
        const viewAngle = radAngle - 0.78;
        const r = rig?.planetRadius || 1.0;
        const dist = rig?.ringMesh ? Math.max(18.0, r * 4.2) : Math.max(14.0, r * 3.8);
        offset = new THREE.Vector3(
          Math.cos(viewAngle) * dist,
          dist * 0.22,
          Math.sin(viewAngle) * dist
        );
      }

      flyState = {
        active: true,
        progress: 0,
        duration: targetId === 'hub:nebula' || focusedTargetRef.current === 'hub:nebula' ? 1.65 : 1.45,
        startCamPos: camera.position.clone(),
        startTarget: controls.target.clone(),
        desiredOffset: offset,
        targetId,
      };
    };

    flyToRef.current = startFlyTo;

    const prevTrackedAnchor = new THREE.Vector3(0, 0, 0);
    let hasPrevTrackedAnchor = false;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number; pointerId: number } | null = null;
    const activeTouchPointers = new Set<number>();
    let lastHoverCheck = 0;

    const toGraphNodeFromNebulaItem = (it: NebulaRenderItem): GraphNodeDto => ({
      id: it.key,
      kind: it.kind,
      label: it.label,
      subtitle: it.subtitle,
      preview: it.preview,
      color: '#FFFFFF',
      weight: 1 + Math.min(1, it.linkCount * 0.2),
      targetView: it.kind === 'note' ? 'notes' : 'files',
      noteId: it.kind === 'note' ? it.id : undefined,
      fileId: it.kind === 'file' ? it.id : undefined,
    });

    const _pickProj = new THREE.Vector3();
    const pickNebulaNode = (clientX: number, clientY: number, maxDistPx = 22): NebulaRenderItem | null => {
      if (!nebulaRig) return null;
      const camToNeb = camera.position.distanceTo(nebulaRig.group.position);
      if (camToNeb > 380 * galaxyScale) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      let best: NebulaRenderItem | null = null;
      let bestDistPx = maxDistPx;

      for (let i = 0; i < nebulaRig.items.length; i++) {
        const it = nebulaRig.items[i];
        _pickProj
          .copy(it.localPos)
          .applyQuaternion(nebulaRig.group.quaternion)
          .add(nebulaRig.group.position)
          .project(camera);
        if (_pickProj.z >= 1 || _pickProj.z < -1) continue;
        const sx = (_pickProj.x * 0.5 + 0.5) * rect.width;
        const sy = (-_pickProj.y * 0.5 + 0.5) * rect.height;
        const d = Math.hypot(sx - px, sy - py);
        if (d < bestDistPx) {
          bestDistPx = d;
          best = it;
        }
      }
      return best;
    };

    const pickHit = (clientX: number, clientY: number): THREE.Object3D | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      return hits.length > 0 ? hits[0].object : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastHoverCheck < 35) return;
      lastHoverCheck = now;

      const nebItem = pickNebulaNode(e.clientX, e.clientY, 22);
      if (nebItem) {
        const node = toGraphNodeFromNebulaItem(nebItem);
        renderer.domElement.style.cursor = 'pointer';
        if (hoveredNodeIdRef.current !== node.id) {
          hoveredNodeIdRef.current = node.id;
          nebulaRig?.applyState({
            hoveredKey: node.id,
            selectedKey: selectedNodeIdRef.current,
            matchedKeys: matchedKeysRef.current,
          });
        }
        hoveredHubIdRef.current = null;
        setHoveredNode(node);
        return;
      }

      const obj = pickHit(e.clientX, e.clientY);
      const ud = obj?.userData as { node?: GraphNodeDto; hubId?: string; parentHubId?: string; kind?: string } | undefined;
      const node = ud?.kind === 'nebula' ? NEBULA_HUB_NODE : ud?.node || null;
      renderer.domElement.style.cursor = node ? 'pointer' : 'crosshair';
      if (hoveredNodeIdRef.current !== (node?.id || null)) {
        hoveredNodeIdRef.current = node?.id || null;
        nebulaRig?.applyState({
          hoveredKey: hoveredNodeIdRef.current,
          selectedKey: selectedNodeIdRef.current,
          matchedKeys: matchedKeysRef.current,
        });
      }
      hoveredHubIdRef.current = ud?.hubId || ud?.parentHubId || null;
      setHoveredNode(node);
    };

    const onPointerLeave = () => {
      hoveredNodeIdRef.current = null;
      hoveredHubIdRef.current = null;
      nebulaRig?.applyState({
        hoveredKey: null,
        selectedKey: selectedNodeIdRef.current,
        matchedKeys: matchedKeysRef.current,
      });
      renderer.domElement.style.cursor = 'crosshair';
      setHoveredNode(null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        activeTouchPointers.add(e.pointerId);
        if (activeTouchPointers.size > 1) {
          pointerDownPos = null;
          return;
        }
      }
      pointerDownPos = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    };

    const onPointerCancel = (e: PointerEvent) => {
      activeTouchPointers.delete(e.pointerId);
      if (pointerDownPos?.pointerId === e.pointerId) {
        pointerDownPos = null;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const isTouch = e.pointerType === 'touch';
      if (isTouch) {
        activeTouchPointers.delete(e.pointerId);
      }
      if (!pointerDownPos || pointerDownPos.pointerId !== e.pointerId) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist > (isTouch ? 14 : 6)) return;

      const nebItem = pickNebulaNode(e.clientX, e.clientY, isTouch ? 38 : 22);
      if (nebItem) {
        const node = toGraphNodeFromNebulaItem(nebItem);
        setSelectedNode(node);
        startFlyTo(node.id);
        return;
      }

      const obj = pickHit(e.clientX, e.clientY);
      if (!obj) return;
      const ud = obj.userData as { node?: GraphNodeDto; hubId?: string; parentHubId?: string; kind?: string };

      if (ud.kind === 'nebula') {
        setSelectedNode(null);
        startFlyTo('hub:nebula');
        return;
      }
      if (ud.kind === 'singularity') {
        setSelectedNode(SINGULARITY_NODE);
        startFlyTo('core:singularity');
        return;
      }
      if (ud.kind === 'hub' && ud.hubId) {
        setSelectedNode(ud.node || null);
        startFlyTo(ud.hubId);
        return;
      }
      if (ud.kind === 'sat' && ud.node) {
        setSelectedNode(ud.node);
        if (ud.parentHubId && focusedTargetRef.current !== ud.parentHubId) {
          startFlyTo(ud.parentHubId);
        }
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      const nebItem = pickNebulaNode(e.clientX, e.clientY);
      if (nebItem) {
        onNavigateRef.current(toGraphNodeFromNebulaItem(nebItem));
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      paused = true;
      setContextLost(true);
    };
    const onContextRestored = () => {
      paused = document.hidden;
      setContextLost(false);
      if (!paused && !disposed) {
        clock.getDelta();
        scheduleNext(animate);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const clock = new THREE.Clock();
    let rafId = 0;
    let disposed = false;
    let paused = document.hidden;

    const tempVec = new THREE.Vector3();
    const _anchorVec = new THREE.Vector3();
    const _destCamVec = new THREE.Vector3();
    const _deltaVec = new THREE.Vector3();
    const _starProj = new THREE.Vector3();
    const _camToStar = new THREE.Vector3();
    const _toPlanet = new THREE.Vector3();
    const _ringWorldNormal = new THREE.Vector3();
    const _axialWorldQuat = new THREE.Quaternion();
    let starVisSmooth = 1.0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        rafId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed || paused) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          rafId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          rafId = window.setTimeout(cb, 80);
        }
      };
      rafId = window.setTimeout(poll, 5);
    };

    const scheduleNext = (fn: () => void) => {
      if (disposed || paused) return;
      if (isSoftwareGl) {
        afterDraw(fn);
      } else {
        rafId = window.requestAnimationFrame(fn);
      }
    };

    const animate = () => {
      if (disposed || paused) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      backdrop.uniforms.uTime.value += dt * 0.65;
      starfield.points.rotation.y += dt * 0.0012;
      asteroidBelt.mesh.rotation.y += dt * 0.0045;
      foregroundDust.points.rotation.y += dt * 0.006;

      const cycle = (Math.sin(elapsed * 0.95) * 0.5 + 0.5) ** 2.4;
      const secondarySparkle = Math.max(0, Math.sin(elapsed * 2.1 + 0.9)) ** 5 * 0.45;
      const pulse = Math.min(1, cycle * 0.72 + secondarySparkle);

      sunStar.uniforms.uTime.value = elapsed;
      sunStar.uniforms.uPulse.value = pulse;
      sunStar.starMesh.scale.setScalar(1 + pulse * 0.015);
      sunStar.coronaMesh.scale.setScalar(1 + pulse * 0.025);
      sunStar.haloInner.scale.setScalar(66 + pulse * 7.5);
      sunStar.haloMain.scale.setScalar(116 + pulse * 14.0);
      (sunStar.haloInner.material as THREE.SpriteMaterial).opacity = 0.4 + pulse * 0.14;
      (sunStar.haloMain.material as THREE.SpriteMaterial).opacity = 0.16 + pulse * 0.1;

      if (nebulaRig) {
        nebulaRig.group.rotation.y += dt * 0.0085;
        nebulaRig.cloudUniforms.uTime.value = elapsed;
        nebulaRig.notesUniforms.uTime.value = elapsed;
        nebulaRig.filesUniforms.uTime.value = elapsed;
        nebulaRig.edgesUniforms.uTime.value = elapsed;
        const nebDist = camera.position.distanceTo(nebulaRig.group.position);
        nebulaRig.cloudUniforms.uProximity.value = THREE.MathUtils.clamp(1.0 - (nebDist - 95) / (460 * galaxyScale), 0, 1);
      }

      const curFocused = focusedTargetRef.current;
      const curHoveredId = hoveredNodeIdRef.current;
      const curHoveredHubId = hoveredHubIdRef.current;
      const damp = 1 - Math.exp(-6.5 * dt);

      hubRigs.forEach((rig) => {
        rig.angle += dt * rig.orbitSpeed;
        placeOnKeplerOrbit(
          rig.angle,
          rig.orbitRadiusX,
          rig.orbitRadiusZ,
          rig.focalOffset,
          rig.tiltX,
          rig.tiltZ,
          rig.orbitYaw,
          tempVec
        );
        rig.group.position.copy(tempVec);

        // 1.1–1.3 Precession and axial tilt rocking
        if (rig.isSaturn) {
          // Saturn smooth 2-axis precession with 90° phase shift:
          // • Axis X (vertical opening/closing): sin(wt) within ±26.7° + 10° offset (keeps rings from collapsing into a flat line)
          // • Axis Z (roll/bank left-right): cos(wt) within ±26.7°
          // (At maximum vertical opening the rings are level horizontally; at edge transitions they are maximally banked)
          const omega = 0.14; // smooth celestial period (~45s)
          const maxTiltRad = THREE.MathUtils.degToRad(26.7);
          const offsetTiltXRad = THREE.MathUtils.degToRad(10.0);
          const wt = omega * elapsed;

          rig.saturnPivot.rotation.x = offsetTiltXRad + Math.sin(wt) * maxTiltRad;
          rig.saturnPivot.rotation.z = Math.cos(wt) * maxTiltRad;
          rig.saturnPivot.rotation.y = 0;
          rig.precessionGroup.rotation.y = 0;
        } else {
          rig.precessionGroup.rotation.y += dt * rig.precessionSpeed;
          rig.axialGroup.rotation.x = rig.baseTiltX + Math.sin(elapsed * 0.32 + rig.seed) * rig.nutationAmp;
        }

        // Own spin: Planet rotates around its local polar Y axis inside this container
        rig.planetMesh.rotation.y += dt * rig.spinSpeed;
        rig.planetUniforms.uTime.value = elapsed;
        rig.planetUniforms.uPlanetPos.value.copy(tempVec);

        // Proximity scalar (0 far away -> 1 near close-up) drives micro-detail, cloud sharpness & ring boulders
        const camDist = camera.position.distanceTo(tempVec);
        const prox = THREE.MathUtils.clamp(1.0 - (camDist - rig.planetRadius * 4.5) / (rig.planetRadius * 18.0), 0, 1);
        rig.planetUniforms.uProximity.value = prox;
        if (prox > 0.38 && !rig.hdUpgraded && !rig.hdUpgradeScheduled) {
          triggerHdUpgrade(rig);
        }

        if (rig.cloudMesh && rig.cloudUniforms) {
          rig.cloudMesh.rotation.y += dt * rig.cloudSpinSpeed;
          rig.cloudUniforms.uProximity.value = prox;
          rig.planetUniforms.uCloudSpinOffset.value =
            -(rig.cloudMesh.rotation.y - rig.planetMesh.rotation.y) / (Math.PI * 2);
        }

        if (rig.ringMesh && rig.ringUniforms) {
          rig.ringMesh.rotation.z += dt * rig.spinSpeed * 0.25;
          rig.saturnPivot.getWorldQuaternion(_axialWorldQuat);
          _ringWorldNormal.set(0, 1, 0).applyQuaternion(_axialWorldQuat).normalize();
          rig.planetUniforms.uRingNormal.value.copy(_ringWorldNormal);
          rig.ringUniforms.uPlanetPos.value.copy(tempVec);
          if (rig.ringParticles) {
            rig.ringParticles.mesh.rotation.y += dt * rig.spinSpeed * 0.85;
            rig.ringParticles.uniforms.uPlanetPos.value.copy(tempVec);
            rig.ringParticles.uniforms.uVisibility.value = THREE.MathUtils.clamp((prox - 0.15) * 1.4, 0, 0.92);
          }
        }

        const moonCount = Math.min(4, rig.satellites.length);
        rig.planetUniforms.uMoonCount.value = moonCount;
        if (rig.ringUniforms) {
          rig.ringUniforms.uMoonCount.value = moonCount;
        }

        rig.satellites.forEach((sat, sIdx) => {
          sat.angle += dt * sat.speed;
          const mRx = sat.ringRadius;
          const mRz = sat.ringRadius * Math.sqrt(1 - sat.eccentricity * sat.eccentricity);
          placeOnKeplerOrbit(sat.angle, mRx, mRz, 0, sat.tiltX, sat.tiltZ, 0, sat.group.position);

          // 1.6 & 7.2 Tidal locking toward parent planet + gentle sinusoidal libration
          const tidalYaw = Math.atan2(-sat.group.position.x, -sat.group.position.z);
          const librationYaw = Math.sin(elapsed * 0.65 + sat.seed) * 0.095;
          const librationPitch = Math.cos(elapsed * 0.48 + sat.seed * 0.7) * 0.055;
          sat.moonMesh.rotation.y = tidalYaw + librationYaw;
          sat.moonMesh.rotation.x = librationPitch;

          sat.worldPos.copy(tempVec).add(sat.group.position);

          if (sIdx < 4) {
            rig.planetUniforms.uMoonPositions.value[sIdx].copy(sat.worldPos);
            rig.planetUniforms.uMoonRadii.value[sIdx] = sat.moonRadius;
            if (rig.ringUniforms) {
              rig.ringUniforms.uMoonPositions.value[sIdx].copy(sat.worldPos);
              rig.ringUniforms.uMoonRadii.value[sIdx] = sat.moonRadius;
            }
          }
        });

        const targetOrbitOp = curHoveredHubId === rig.node.id ? 0.32 : 0.0;
        rig.orbitOpacity += (targetOrbitOp - rig.orbitOpacity) * (1 - Math.exp(-7.5 * dt));
        rig.orbitMat.opacity = rig.orbitOpacity;
        rig.orbitLine.visible = rig.orbitOpacity > 0.004;

        if (rig.atmosphereMat && rig.atmoUniforms) {
          const isActive = curFocused === rig.node.id || curHoveredId === rig.node.id;
          const targetInt = isActive ? rig.baseAtmoIntensity * 1.42 : rig.baseAtmoIntensity;
          rig.atmoUniforms.uIntensity.value += (targetInt - rig.atmoUniforms.uIntensity.value) * damp;
          rig.atmoUniforms.uProximity.value = prox;
        }
      });

      if (flyState && flyState.active) {
        flyState.progress = Math.min(1, flyState.progress + dt / flyState.duration);
        const p = flyState.progress;
        const t = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        getAnchorWorldPos(flyState.targetId, _anchorVec);
        _destCamVec.copy(_anchorVec).add(flyState.desiredOffset);
        controls.target.lerpVectors(flyState.startTarget, _anchorVec, t);
        camera.position.lerpVectors(flyState.startCamPos, _destCamVec, t);
        if (flyState.progress >= 1) {
          flyState.active = false;
          prevTrackedAnchor.copy(_anchorVec);
          hasPrevTrackedAnchor = true;
        }
      } else if (curFocused && curFocused !== 'core:singularity') {
        getAnchorWorldPos(curFocused, _anchorVec);
        if (hasPrevTrackedAnchor) {
          _deltaVec.copy(_anchorVec).sub(prevTrackedAnchor);
          controls.target.add(_deltaVec);
          camera.position.add(_deltaVec);
        }
        prevTrackedAnchor.copy(_anchorVec);
        hasPrevTrackedAnchor = true;
      } else {
        hasPrevTrackedAnchor = false;
        if (!isUserInteracting && !curHoveredId) {
          const driftAng =
            dt * (0.0055 + 0.0022 * Math.sin(elapsed * 0.17) + 0.0014 * Math.sin(elapsed * 0.29 + 1.3));
          const dx = camera.position.x - controls.target.x;
          const dz = camera.position.z - controls.target.z;
          const cosD = Math.cos(driftAng);
          const sinD = Math.sin(driftAng);
          camera.position.x = controls.target.x + dx * cosD - dz * sinD;
          camera.position.z = controls.target.z + dx * sinD + dz * cosD;
          camera.position.y += Math.cos(elapsed * 0.11 + 2.7) * dt * 0.6;
        }
      }

      const camTargetDist = camera.position.distanceTo(controls.target);
      controls.zoomSpeed = THREE.MathUtils.clamp(Math.pow(camTargetDist / 85, 0.42), 0.24, 1.45);
      controls.rotateSpeed = THREE.MathUtils.clamp(Math.pow(camTargetDist / 120, 0.22), 0.4, 1.0);

      controls.update();

      _starProj.set(0, 0, 0).project(camera);
      let targetStarVis = 0;
      if (_starProj.z < 1) {
        const sx = _starProj.x * 0.5 + 0.5;
        const sy = _starProj.y * 0.5 + 0.5;
        opticsPass.uniforms.uStarScreenPos.value.set(sx, sy);

        const edgeDist = Math.hypot(sx - 0.5, sy - 0.5);
        targetStarVis = THREE.MathUtils.clamp(1.15 - edgeDist * 1.1, 0, 1);

        _camToStar.copy(camera.position).negate();
        const camStarDist = _camToStar.length();
        const camStarDir = _camToStar.divideScalar(Math.max(0.001, camStarDist));
        for (let i = 0; i < hubRigs.length; i++) {
          const rig = hubRigs[i];
          _toPlanet.copy(rig.group.position).sub(camera.position);
          const proj = _toPlanet.dot(camStarDir);
          if (proj > 0 && proj < camStarDist) {
            const perp = _toPlanet.addScaledVector(camStarDir, -proj).length();
            if (perp < rig.planetRadius * 0.96) {
              targetStarVis *= 0.06;
              break;
            }
          }
        }
      }
      starVisSmooth += (targetStarVis - starVisSmooth) * (1 - Math.exp(-8.0 * dt));
      opticsPass.uniforms.uStarVisible.value = starVisSmooth;
      opticsPass.uniforms.uTime.value = elapsed;

      if (isSoftwareGl) {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }

      scheduleNext(animate);
    };

    const onVisibilityChange = () => {
      paused = document.hidden;
      if (!paused && !disposed) {
        clock.getDelta();
        scheduleNext(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!paused) {
      scheduleNext(animate);
    }

    const resizeObs = new ResizeObserver(() => {
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 600;
      const q = qualityRef.current;
      const pr = getQualityPixelRatio(q);
      const bloomScale = q === 'high' ? 0.68 : 0.5;

      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pr);
      renderer.setSize(nw, nh);
      composer.setPixelRatio(pr);
      composer.setSize(nw, nh);
      bloomPass.resolution.set(Math.max(1, Math.floor(nw * bloomScale)), Math.max(1, Math.floor(nh * bloomScale)));
      opticsPass.uniforms.uAspect.value = nw / nh;
    });
    resizeObs.observe(container);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObs.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      nebulaWorker?.terminate();
      nebulaRig?.dispose();
      nebulaRigRef.current = null;
      backdrop.dispose();
      starfield.dispose();
      asteroidBelt.dispose();
      foregroundDust.dispose();
      sunStar.dispose();
      hubRigs.forEach((r) => r.texSet.dispose());
      composer.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [graphData, hubs, satellitesByHub]);

  return (
    <div className="w-full h-full relative bg-[#000000] overflow-hidden select-none">
      <div ref={containerRef} className="w-full h-full touch-none" />

      {/* Minimal Top-Right Controls: Quality, Low-Freq Audio Toggle, Hide UI */}
      <div className="absolute top-[calc(env(safe-area-inset-top)+0.5rem)] right-3 sm:top-4 sm:right-4 z-20 flex flex-wrap justify-end items-center gap-1.5 max-w-[calc(100vw-146px)] lg:max-w-none">
        {!uiHidden && (
          <>
            <button
              type="button"
              onClick={toggleSound}
              className={`h-9 sm:h-8 px-2.5 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                soundEnabled
                  ? 'bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]'
                  : 'bg-[#000000]/80 text-[#A3A3A3] border-white/[0.16] hover:text-[#FFFFFF]'
              }`}
              title="Тихий низкочастотный эмбиент-звук"
            >
              {soundEnabled ? 'Звук: Вкл' : 'Звук: Выкл'}
            </button>
            <button
              type="button"
              onClick={cycleQuality}
              className="h-9 sm:h-8 px-2.5 rounded-lg bg-[#000000]/80 border border-white/[0.16] text-[11px] font-medium text-[#A3A3A3] hover:text-[#FFFFFF] cursor-pointer"
              title="Переключить качество графики"
            >
              <span className="hidden sm:inline">Графика: </span>
              {QUALITY_LABEL_RU[quality]}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setUiHidden((v) => !v)}
          className="h-9 sm:h-8 px-3 rounded-lg bg-[#000000]/80 border border-white/[0.18] text-[11px] font-medium text-[#FFFFFF] hover:bg-[#141414] cursor-pointer"
          title="Скрыть / показать интерфейс (клавиша H)"
        >
          {uiHidden ? 'Показать UI' : (
            <>
              <span className="sm:hidden">UI</span>
              <span className="hidden sm:inline">Скрыть UI (H)</span>
            </>
          )}
        </button>
      </div>

      {!uiHidden && (
        <>
          <div className="absolute top-[calc(env(safe-area-inset-top)+3.25rem)] left-3 lg:top-4 lg:left-4 z-10 flex flex-col items-start gap-2 max-w-[calc(100vw-1.5rem)] sm:max-w-md">
            {focusedTargetId && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNode(null);
                    flyToRef.current?.(null);
                  }}
                  className="h-9 sm:h-8 px-3 rounded-lg bg-[#000000]/85 border border-white/[0.18] text-[11px] font-medium text-[#FFFFFF] hover:bg-[#141414] cursor-pointer"
                >
                  {isInNebulaView ? '← К системе' : '← Общий вид'}
                </button>
                {focusedTargetId &&
                  (focusedTargetId.startsWith('note:') || focusedTargetId.startsWith('file:')) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedNode(null);
                        flyToRef.current?.('hub:nebula');
                      }}
                      className="h-9 sm:h-8 px-2.5 rounded-lg bg-[#000000]/85 border border-white/[0.16] text-[11px] text-[#CFCFCF] hover:text-[#FFFFFF] cursor-pointer"
                    >
                      Вся туманность
                    </button>
                  )}
              </div>
            )}

            {isInNebulaView && (
              <div className="flex flex-wrap items-center gap-1.5 bg-[#000000]/85 border border-white/[0.14] rounded-xl p-1.5">
                <input
                  type="text"
                  value={nebulaSearch}
                  onChange={(e) => setNebulaSearch(e.target.value)}
                  placeholder="Поиск в туманности..."
                  className="h-9 sm:h-7 w-40 sm:w-52 px-2.5 rounded-lg bg-[#0B0B0B] border border-white/[0.12] text-xs sm:text-[11px] text-[#FFFFFF] placeholder:text-[#666666] focus:outline-none focus:border-white/35"
                />
                <select
                  value={nebulaTagFilter}
                  onChange={(e) => setNebulaTagFilter(e.target.value)}
                  className="h-9 sm:h-7 px-2 rounded-lg bg-[#0B0B0B] border border-white/[0.12] text-xs sm:text-[11px] text-[#E5E5E5]"
                >
                  <option value="">Все объекты</option>
                  <option value="__important__">Только «Важное»</option>
                  {nebulaTags.map((t) => (
                    <option key={t} value={t}>
                      #{t}
                    </option>
                  ))}
                </select>
                {(nebulaSearch || nebulaTagFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setNebulaSearch('');
                      setNebulaTagFilter('');
                    }}
                    className="h-9 sm:h-7 px-2.5 rounded-lg bg-[#141414] text-[11px] text-[#CFCFCF] hover:text-[#FFFFFF] cursor-pointer"
                  >
                    Сброс
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-[#000000]/85 border border-white/[0.14] rounded-xl p-1 max-w-[94vw] overflow-x-auto soft-scroll">
            {hubs.map((hub) => {
              const active = focusedTargetId === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => {
                    setSelectedNode(hub);
                    flyToRef.current?.(hub.id);
                  }}
                  className={`h-9 sm:h-7 px-3.5 sm:px-3 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#FFFFFF] text-[#000000]'
                      : 'text-[#8A8A8A] hover:text-[#FFFFFF]'
                  }`}
                >
                  {hub.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setSelectedNode(null);
                flyToRef.current?.('hub:nebula');
              }}
              className={`h-9 sm:h-7 px-3.5 sm:px-3 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 border-l border-white/[0.12] ml-0.5 ${
                isInNebulaView
                  ? 'bg-[#FFFFFF] text-[#000000]'
                  : 'text-[#EAEAEA] hover:text-[#FFFFFF]'
              }`}
            >
              Туманность ({(graphData?.notes?.length || 0) + (graphData?.files?.length || 0)})
            </button>
          </div>

          <div className="absolute bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] sm:bottom-18 left-3 sm:left-4 z-10 flex flex-col items-start gap-2 max-w-[calc(100vw-1.5rem)] sm:max-w-xs pointer-events-none">
            {hoveredNode && hoveredNode.id !== selectedNode?.id && (
              <div className="hidden sm:block bg-[#000000]/85 border border-white/[0.14] rounded-lg px-3 py-1.5 max-w-xs">
                <div className="text-xs font-light tracking-wide text-[#FFFFFF] truncate">{hoveredNode.label}</div>
                <div className="text-[10px] text-[#8A8A8A] mt-0.5 truncate">
                  {KIND_LABEL_RU[hoveredNode.kind]} · {hoveredNode.subtitle}
                </div>
              </div>
            )}

            {selectedNode && (
              <div className="pointer-events-auto w-[calc(100vw-1.5rem)] sm:w-80 bg-[#000000]/92 border border-white/[0.14] rounded-xl p-4 space-y-3">
                {(() => {
                  const target = selectedNode;
                  const isCore = target.id === 'core:singularity';
                  const openButtonText =
                    target.targetView === 'calendar'
                      ? 'Открыть календарь'
                      : target.targetView === 'notes'
                        ? 'Открыть заметку'
                        : target.targetView === 'files'
                          ? 'Открыть файл'
                          : 'Открыть на доске';
                  return (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase tracking-widest text-[#8A8A8A]">
                            {isCore ? 'Центральная звезда' : KIND_LABEL_RU[target.kind]}
                          </div>
                          <h3 className="text-sm font-medium text-[#FFFFFF] mt-0.5 truncate">{target.label}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedNode(null)}
                          className="text-xs text-[#8A8A8A] hover:text-[#FFFFFF] cursor-pointer shrink-0"
                        >
                          Скрыть
                        </button>
                      </div>

                      {target.preview &&
                        (target.kind === 'note' ? (
                          <div className="max-h-44 overflow-y-auto soft-scroll pr-1">
                            <MarkdownBody content={target.preview} />
                          </div>
                        ) : (
                          <p className="text-xs text-[#E5E5E5] leading-relaxed whitespace-pre-line max-h-40 overflow-y-auto soft-scroll">
                            {target.preview}
                          </p>
                        ))}

                      <div className="text-[11px] text-[#8A8A8A]">{target.subtitle}</div>

                      {!isCore && (
                        <button
                          type="button"
                          onClick={() => onNavigateNode(target)}
                          className="w-full h-9 rounded-lg bg-[#FFFFFF] hover:bg-[#E0E0E0] text-[#000000] text-xs font-semibold cursor-pointer"
                        >
                          {openButtonText}
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </>
      )}

      {(loading || contextLost) && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-[#000000]/90 border border-white/[0.12] rounded-lg px-4 py-2 text-xs text-[#8A8A8A]">
            {contextLost ? 'Восстановление WebGL-контекста...' : 'Загрузка космоса...'}
          </div>
        </div>
      )}
    </div>
  );
};
