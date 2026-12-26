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
uniform vec2 uAngles;      // x: yaw/spin tilt, y: inclination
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

// Returns vec2(luminance, coreShadowAlpha) with STRICT zero background outside the black hole
vec2 sampleBlackHole(vec2 p, float t, vec2 angles) {
  // Interactive roll & pitch around origin
  float roll = -0.2 + angles.x * 0.45;
  float ca = cos(roll);
  float sa = sin(roll);
  vec2 r = mat2(ca, -sa, sa, ca) * p;

  float d = length(p);
  float ehR = 0.275;

  // Crisp event-horizon silhouette mask
  float outsideCore = smoothstep(ehR - 0.008, ehR + 0.014, d);
  float insideCore = 1.0 - outsideCore;

  // Relativistic Doppler beaming shifts with horizontal drag
  float photonAng = atan(r.y, r.x);
  float beam = 0.72 + 0.42 * cos(photonAng + 2.55 - angles.x * 0.9);

  // Razor-sharp photon ring right outside the shadow
  float photonRing = exp(-abs(d - (ehR + 0.012)) * 84.0) * 1.25 * beam;
  float innerRim = exp(-max(0.0, d - ehR) * 11.5) * 0.34 * outsideCore;

  // Inclined relativistic accretion disk (y-drag tilts smoothly between near edge-on and top-down)
  float tilt = clamp(0.24 + angles.y * 0.36, 0.12, 0.68);
  vec2 diskCoord = vec2(r.x, r.y / tilt);
  float dDisk = length(diskCoord);
  float ang = atan(diskCoord.y, diskCoord.x);

  float swirl = fbm(vec2(dDisk * 6.8 - t * 0.22, ang * 2.0 - t * 0.62 + dDisk * 5.2));
  float rings = 0.52 + 0.48 * sin(dDisk * 36.0 - t * 1.55 + swirl * 3.8);
  float diskBand = smoothstep(ehR + 0.015, ehR + 0.14, dDisk) * (1.0 - smoothstep(0.56, 0.92, dDisk));

  // Front half crosses cleanly over the dark event horizon; back half is occulted behind it
  float frontHalf = smoothstep(-0.08, 0.14, r.y / max(0.001, d));
  float diskBeam = 0.58 + 0.62 * (-diskCoord.x / max(0.06, dDisk));
  float disk = diskBand * (0.28 + 0.92 * swirl * rings) * diskBeam * mix(outsideCore, 1.0, frontHalf);

  // Gravitationally lensed upper & lower Einstein halo arcs (soften smoothly when viewing top-down)
  float lensFactor = smoothstep(0.68, 0.18, tilt);
  vec2 lensCoord = vec2(r.x * 0.98, r.y * 1.04 - 0.015);
  float dLens = length(lensCoord);
  float arcMask = smoothstep(-0.04, 0.22, abs(r.y)) * lensFactor;
  float lensBand = exp(-abs(dLens - (ehR + 0.105)) * 24.0) * arcMask;
  float lensSwirl = fbm(vec2(dLens * 8.5, photonAng * 2.5 - t * 0.32));
  float lensedHalo = lensBand * (0.3 + 0.6 * lensSwirl) * beam * outsideCore;

  // Radial fade strictly keeps outer pixels at exact 0.0 (no rectangular edge clipping)
  float outerFade = 1.0 - smoothstep(0.76, 0.98, length(p));
  float lum = (photonRing + innerRim + disk * 0.86 + lensedHalo * 0.64) * outerFade;
  return vec2(lum, insideCore * (1.0 - smoothstep(0.0, 0.5, frontHalf * diskBand)));
}

void main() {
  vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
  vec2 p = (vUv * 2.0 - 1.0) * aspect * 1.04;

  vec2 dir = length(p) > 0.001 ? normalize(p) : vec2(1.0, 0.0);
  vec2 caOffset = (dir * 0.0032 + uAngles * 0.0045) * clamp(uAberration, 0.0, 1.4);

  vec2 sR = sampleBlackHole(p + caOffset, uTime, uAngles);
  vec2 sG = sampleBlackHole(p, uTime, uAngles);
  vec2 sB = sampleBlackHole(p - caOffset, uTime, uAngles);

  vec3 light = vec3(sR.x, sG.x, sB.x);
  // Filmic highlight compression
  light = light / (1.0 + light * 0.48);

  // Strictly transparent background (zero base tint, zero grain, zero rectangular frame)
  float lightAlpha = clamp(max(light.r, max(light.g, light.b)) * 1.25, 0.0, 1.0);
  // Clean matte alpha drops tiny floating noise floor straight to 0
  lightAlpha = smoothstep(0.015, 0.96, lightAlpha);
  float finalAlpha = max(lightAlpha, sG.y);

  // Premultiplied alpha output: dark shadow core stays pure black, background stays 100% transparent
  fragColor = vec4(light * lightAlpha, finalAlpha);
}
`;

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
    const uAngles = gl.getUniformLocation(program, 'uAngles');
    const uAberration = gl.getUniformLocation(program, 'uAberration');

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Interactive orbit/tilt state: drag with inertia + gentle hover parallax + double-click reset
    const state = {
      targetX: 0,
      targetY: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      hoverX: 0,
      hoverY: 0,
      dragging: false,
      lastPx: 0,
      lastPy: 0,
      aberration: 0.2,
    };

    const onPointerDown = (e: PointerEvent) => {
      state.dragging = true;
      state.lastPx = e.clientX;
      state.lastPy = e.clientY;
      state.vx = 0;
      state.vy = 0;
      wrap.setPointerCapture?.(e.pointerId);
      wrap.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      if (state.dragging) {
        const dx = (e.clientX - state.lastPx) / Math.max(120, rect.width * 0.55);
        const dy = (e.clientY - state.lastPy) / Math.max(120, rect.height * 0.55);
        state.lastPx = e.clientX;
        state.lastPy = e.clientY;
        state.targetX = Math.max(-1.6, Math.min(1.6, state.targetX + dx * 1.4));
        state.targetY = Math.max(-0.45, Math.min(1.15, state.targetY + dy * 1.25));
        state.vx = dx * 9;
        state.vy = dy * 8;
        return;
      }

      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      state.hoverX = Math.max(-1, Math.min(1, nx)) * 0.28;
      state.hoverY = Math.max(-1, Math.min(1, ny)) * 0.16;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!state.dragging) return;
      state.dragging = false;
      wrap.releasePointerCapture?.(e.pointerId);
      wrap.style.cursor = 'grab';
    };

    const onPointerLeaveWindow = () => {
      state.hoverX = 0;
      state.hoverY = 0;
    };

    const onDoubleClick = () => {
      state.targetX = 0;
      state.targetY = 0;
      state.vx = 0;
      state.vy = 0;
    };

    wrap.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveWindow, { passive: true });
    wrap.addEventListener('dblclick', onDoubleClick);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      // Capped at 1.5x DPR for razor-sharp rendering at much lower GPU cost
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

    // Pause animation loop automatically when off-screen or tab is hidden
    let inView = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    let disposed = false;
    let prev = performance.now();
    let elapsed = 0;

    const startLoop = () => {
      if (disposed || rafId !== 0 || !inView || !tabVisible) return;
      prev = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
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
      if (disposed || !inView || !tabVisible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!prefersReduced) elapsed += dt;

      // Apply smooth post-drag momentum & damping
      if (!state.dragging) {
        state.targetX = Math.max(-1.6, Math.min(1.6, state.targetX + state.vx * dt));
        state.targetY = Math.max(-0.45, Math.min(1.15, state.targetY + state.vy * dt));
        const dragDamp = Math.exp(-5.2 * dt);
        state.vx *= dragDamp;
        state.vy *= dragDamp;
      }

      const prevX = state.x;
      const prevY = state.y;
      const follow = 1 - Math.exp(-8.5 * dt);
      state.x += (state.targetX + state.hoverX - state.x) * follow;
      state.y += (state.targetY + state.hoverY - state.y) * follow;

      const speed = Math.hypot(state.x - prevX, state.y - prevY) / Math.max(dt, 0.008);
      const targetAberr = Math.min(1.35, 0.18 + Math.hypot(state.x, state.y) * 0.25 + speed * 0.55);
      state.aberration += (targetAberr - state.aberration) * (1 - Math.exp(-8 * dt));

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uAngles, state.x, state.y);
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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeaveWindow);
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
