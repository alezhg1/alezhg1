import { useEffect, useRef, useState } from 'react';

const VERT_SRC = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = /* glsl */ `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uRoll;       // Free disk roll angle (radians)
uniform float uTilt;       // Camera pitch: -0.82 (below disk) .. 0.0 (edge-on) .. +0.82 (above disk)
uniform float uAberration;

in vec2 vUv;
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Fast 3-octave fBM for smooth 60-120fps plasma motion
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.54;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    sum += amp * noise(p);
    p = rot * p * 2.08;
    amp *= 0.48;
  }
  return sum;
}

// Returns vec2(luminance, coreShadowAlpha) with pure transparent background outside the black hole
vec2 sampleBlackHole(vec2 p, float t, float roll, float tilt) {
  float ca = cos(roll);
  float sa = sin(roll);
  vec2 r = mat2(ca, -sa, sa, ca) * p;

  float d = length(p);
  float ehR = 0.275;

  float outsideCore = smoothstep(ehR - 0.008, ehR + 0.014, d);
  float insideCore = 1.0 - outsideCore;

  // Consistent relativistic Doppler beaming anchored to the accretion disk's local left edge
  float localAng = atan(r.y, r.x);
  float beam = 0.72 + 0.4 * cos(localAng + 3.0);

  // Razor-sharp photon ring right outside the shadow
  float photonRing = exp(-abs(d - (ehR + 0.012)) * 84.0) * 1.25 * beam;
  float innerRim = exp(-max(0.0, d - ehR) * 11.5) * 0.34 * outsideCore;

  // Smooth C-infinity crossing through edge-on horizon (tilt = 0) to below disk (tilt < 0)
  float absTilt = abs(tilt);
  float effTilt = sqrt(tilt * tilt + 0.036 * 0.036);
  vec2 diskCoord = vec2(r.x, r.y / effTilt);
  float dDisk = length(diskCoord);
  float ang = atan(diskCoord.y, diskCoord.x);

  float swirl = fbm(vec2(dDisk * 6.8 - t * 0.22, ang * 2.0 - t * 0.62 + dDisk * 5.2));
  float rings = 0.52 + 0.48 * sin(dDisk * 36.0 - t * 1.55 + swirl * 3.8);
  float diskBand = smoothstep(ehR + 0.015, ehR + 0.14, dDisk) * (1.0 - smoothstep(0.56, 0.92, dDisk));

  // Above disk (tilt > 0): near half is bottom (r.y < 0); below disk (tilt < 0): near half is top (r.y > 0)
  // At exact edge-on (tilt == 0): equatorial beam passes directly in front of the black hole shadow
  float frontSign = smoothstep(-0.07, 0.07, tilt) * 2.0 - 1.0;
  float yDir = -r.y / max(0.001, d);
  float frontOcclusion = smoothstep(-0.08, 0.14, yDir * frontSign);
  float frontHalf = mix(1.0, frontOcclusion, smoothstep(0.0, 0.14, absTilt));

  // Subtle blazing equatorial glow right around edge-on so crossing the horizon looks crisp & continuous
  float eqBand = exp(-abs(r.y) * 58.0) * smoothstep(0.92, 0.48, abs(r.x)) * (1.0 - smoothstep(0.0, 0.18, absTilt));
  float eqBeam = 0.68 + 0.52 * (-r.x / max(0.08, abs(r.x) + 0.12));
  float eqLine = eqBand * (0.45 + 0.75 * swirl) * eqBeam;

  float diskBeam = 0.6 + 0.56 * (-diskCoord.x / max(0.06, dDisk));
  float disk = diskBand * (0.28 + 0.92 * swirl * rings) * diskBeam * mix(outsideCore, 1.0, frontHalf);

  // Gravitationally lensed upper & lower Einstein halo arcs peak edge-on and fade toward top/bottom poles
  float lensFactor = smoothstep(0.8, 0.18, absTilt);
  vec2 lensCoord = vec2(r.x * 0.98, r.y * 1.04 - 0.015 * frontSign);
  float dLens = length(lensCoord);
  float arcMask = smoothstep(-0.04, 0.22, abs(r.y)) * lensFactor;
  float lensBand = exp(-abs(dLens - (ehR + 0.105)) * 24.0) * arcMask;
  float lensSwirl = fbm(vec2(dLens * 8.5, localAng * 2.5 - t * 0.32));
  float lensedHalo = lensBand * (0.3 + 0.6 * lensSwirl) * beam * outsideCore;

  // Radial fade strictly keeps outer pixels at exact 0.0
  float outerFade = 1.0 - smoothstep(0.76, 0.98, length(p));
  float lum = (photonRing + innerRim + disk * 0.86 + eqLine * 0.72 + lensedHalo * 0.66) * outerFade;
  float frontCover = max(frontHalf * diskBand, eqBand * 0.9);
  return vec2(lum, insideCore * (1.0 - smoothstep(0.0, 0.5, frontCover)));
}

void main() {
  vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
  vec2 p = (vUv * 2.0 - 1.0) * aspect * 1.04;

  vec2 dir = length(p) > 0.001 ? normalize(p) : vec2(1.0, 0.0);
  vec2 caOffset = dir * 0.003 * clamp(uAberration, 0.0, 1.0);

  vec2 sR = sampleBlackHole(p + caOffset, uTime, uRoll, uTilt);
  vec2 sG = sampleBlackHole(p, uTime, uRoll, uTilt);
  vec2 sB = sampleBlackHole(p - caOffset, uTime, uRoll, uTilt);

  vec3 light = vec3(sR.x, sG.x, sB.x);
  light = light / (1.0 + light * 0.48);

  float lightAlpha = clamp(max(light.r, max(light.g, light.b)) * 1.25, 0.0, 1.0);
  lightAlpha = smoothstep(0.015, 0.96, lightAlpha);
  float finalAlpha = max(lightAlpha, sG.y);

  fragColor = vec4(light * lightAlpha, finalAlpha);
}
`;

const DEFAULT_ROLL = -0.2;
const DEFAULT_TILT = 0.25;
const MIN_TILT = -0.82;
const MAX_TILT = 0.82;

export function HeroShaderEmblem() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setFallback(true);
      return;
    }

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uRoll = gl.getUniformLocation(program, 'uRoll');
    const uTilt = gl.getUniformLocation(program, 'uTilt');
    const uAberration = gl.getUniformLocation(program, 'uAberration');

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Free orbital drag with damped inertia + subtle hover tilt scoped strictly to #home
    const state = {
      targetRoll: DEFAULT_ROLL,
      targetTilt: DEFAULT_TILT,
      roll: DEFAULT_ROLL,
      tilt: DEFAULT_TILT,
      velRoll: 0,
      velTilt: 0,
      hoverX: 0,
      hoverY: 0,
      targetHoverX: 0,
      targetHoverY: 0,
      dragging: false,
      lastPx: 0,
      lastPy: 0,
      lastMoveTime: 0,
      aberration: 0.14,
    };

    let inView = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    let disposed = false;
    let prev = performance.now();
    let elapsed = 0;

    const isActive = () => !disposed && inView && tabVisible;

    const endDrag = (pointerId?: number) => {
      if (!state.dragging) return;
      state.dragging = false;
      if (pointerId !== undefined) {
        try {
          wrap.releasePointerCapture(pointerId);
        } catch {
          // ignore if capture already released
        }
      }
      wrap.style.cursor = 'grab';
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!isActive() || e.button !== 0) return;
      state.dragging = true;
      state.lastPx = e.clientX;
      state.lastPy = e.clientY;
      state.lastMoveTime = performance.now();
      state.velRoll = 0;
      state.velTilt = 0;
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      wrap.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isActive()) return;
      if (state.dragging) {
        const now = performance.now();
        const dtMove = Math.max(0.008, (now - state.lastMoveTime) / 1000);
        const dx = e.clientX - state.lastPx;
        const dy = e.clientY - state.lastPy;
        state.lastPx = e.clientX;
        state.lastPy = e.clientY;
        state.lastMoveTime = now;

        const dRoll = dx * 0.0052;
        const dTilt = dy * 0.0046;
        state.targetRoll += dRoll;
        state.targetTilt = Math.max(MIN_TILT, Math.min(MAX_TILT, state.targetTilt + dTilt));

        state.velRoll = Math.max(-3.5, Math.min(3.5, dRoll / dtMove));
        state.velTilt = Math.max(-2.6, Math.min(2.6, dTilt / dtMove));
      } else {
        const rect = wrap.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          state.targetHoverX = Math.max(-1, Math.min(1, nx));
          state.targetHoverY = Math.max(-1, Math.min(1, ny));
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => endDrag(e.pointerId);

    const onPointerLeave = () => {
      state.targetHoverX = 0;
      state.targetHoverY = 0;
    };

    const onDoubleClick = () => {
      if (!isActive()) return;
      state.targetRoll = DEFAULT_ROLL;
      state.targetTilt = DEFAULT_TILT;
      state.velRoll = 0;
      state.velTilt = 0;
    };

    // Listeners attached strictly to the black hole element (zero global window pointer listeners)
    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', onPointerUp);
    wrap.addEventListener('pointercancel', onPointerUp);
    wrap.addEventListener('pointerleave', onPointerLeave);
    wrap.addEventListener('dblclick', onDoubleClick);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const startLoop = () => {
      if (!isActive() || rafId !== 0) return;
      prev = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      endDrag();
    };

    // Strictly runs ONLY while #home hero section is visible on screen
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.1 },
    );
    io.observe(wrap);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const frame = (now: number) => {
      rafId = 0;
      if (!isActive()) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!prefersReduced) elapsed += dt;

      if (!state.dragging) {
        // Gentle coasting inertia after releasing drag
        const damping = Math.exp(-5.5 * dt);
        state.velRoll *= damping;
        state.velTilt *= damping;
        if (Math.abs(state.velRoll) > 0.001) {
          state.targetRoll += state.velRoll * dt;
        }
        if (Math.abs(state.velTilt) > 0.001) {
          state.targetTilt += state.velTilt * dt;
          if (state.targetTilt < MIN_TILT) {
            state.targetTilt = MIN_TILT;
            state.velTilt = 0;
          } else if (state.targetTilt > MAX_TILT) {
            state.targetTilt = MAX_TILT;
            state.velTilt = 0;
          }
        }
      }

      const hoverSmooth = 1 - Math.exp(-7 * dt);
      state.hoverX += (state.targetHoverX - state.hoverX) * hoverSmooth;
      state.hoverY += (state.targetHoverY - state.hoverY) * hoverSmooth;

      const prevRoll = state.roll;
      const prevTilt = state.tilt;
      const smooth = 1 - Math.exp(-13 * dt);
      const goalRoll = state.targetRoll + state.hoverX * 0.09;
      const goalTilt = Math.max(MIN_TILT, Math.min(MAX_TILT, state.targetTilt + state.hoverY * 0.07));
      state.roll += (goalRoll - state.roll) * smooth;
      state.tilt += (goalTilt - state.tilt) * smooth;

      const motion = Math.hypot(state.roll - prevRoll, state.tilt - prevTilt) / Math.max(dt, 0.008);
      const targetAberr = Math.min(0.95, 0.12 + motion * 0.4);
      state.aberration += (targetAberr - state.aberration) * (1 - Math.exp(-9 * dt));

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uRoll, state.roll);
      gl.uniform1f(uTilt, state.tilt);
      gl.uniform1f(uAberration, state.aberration);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      rafId = requestAnimationFrame(frame);
    };

    startLoop();

    return () => {
      disposed = true;
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerup', onPointerUp);
      wrap.removeEventListener('pointercancel', onPointerUp);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      wrap.removeEventListener('dblclick', onDoubleClick);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{ cursor: fallback ? 'default' : 'grab' }}
      className="relative flex aspect-square w-full max-w-[460px] items-center justify-center select-none touch-none lg:max-w-none"
      aria-hidden="true"
    >
      {fallback ? (
        <svg viewBox="0 0 360 360" className="h-full w-full max-w-[400px] opacity-90" fill="none">
          <ellipse cx="180" cy="180" rx="142" ry="34" transform="rotate(-12 180 180)" stroke="#8F8F9E" strokeWidth="1" />
          <ellipse cx="180" cy="180" rx="108" ry="22" transform="rotate(-12 180 180)" stroke="#F3F3F6" strokeWidth="1.2" opacity="0.8" />
          <circle cx="180" cy="180" r="56" fill="#070709" stroke="#F3F3F6" strokeWidth="1.4" />
        </svg>
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
    </div>
  );
}
