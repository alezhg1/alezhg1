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
uniform vec2 uMouse;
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

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = rot * p * 2.05;
    amp *= 0.5;
  }
  return sum;
}

float sampleEmblem(vec2 p, float t, vec2 tilt) {
  // Subtle pseudo-3D tilt warp reacting to pointer
  float zShift = dot(p, tilt) * 0.14;
  vec2 q = p * (1.0 + zShift);

  // Rotate slightly with mouse yaw/roll
  float rotA = -0.22 + tilt.x * 0.22;
  float ca = cos(rotA);
  float sa = sin(rotA);
  vec2 r = mat2(ca, -sa, sa, ca) * q;

  float d = length(q);
  float ehR = 0.285;

  // Event horizon pitch-black core mask
  float coreMask = smoothstep(ehR - 0.015, ehR + 0.018, d);

  // Razor-crisp asymmetric photon ring (relativistic beaming on left side)
  float photonAng = atan(q.y, q.x);
  float beam = 0.72 + 0.36 * cos(photonAng + 2.4 + tilt.x * 0.8);
  float photonRing = exp(-abs(d - (ehR + 0.014)) * 78.0) * 1.15 * beam;
  float innerGlow = exp(-max(0.0, d - ehR) * 9.5) * 0.34 * coreMask;

  // Inclined relativistic accretion disk
  float diskTilt = 0.27 + tilt.y * 0.14;
  vec2 diskCoord = vec2(r.x, r.y / max(0.14, diskTilt));
  float dDisk = length(diskCoord);
  float ang = atan(diskCoord.y, diskCoord.x);

  float swirl = fbm(vec2(dDisk * 6.5 - t * 0.18, ang * 2.2 - t * 0.55 + dDisk * 5.0));
  float bands = 0.55 + 0.45 * sin(dDisk * 38.0 - t * 1.4 + swirl * 4.0);
  float diskMask = smoothstep(ehR + 0.02, ehR + 0.16, dDisk) * (1.0 - smoothstep(0.56, 0.94, dDisk));
  // Front half passes cleanly over core; back half clips behind event horizon
  float frontBoost = smoothstep(-0.15, 0.22, r.y / max(0.001, d));
  float diskBeam = 0.62 + 0.52 * (-diskCoord.x / max(0.05, dDisk));
  float disk = diskMask * (0.25 + 0.85 * swirl * bands) * diskBeam * mix(coreMask, 1.0, frontBoost);

  // Upper & lower gravitationally lensed Einstein halo arcs
  float arcY = r.y;
  float upperR = length(vec2(r.x, arcY * 1.02 - 0.025));
  float lensedBand = exp(-abs(upperR - (ehR + 0.115)) * 22.0) * smoothstep(-0.08, 0.26, abs(arcY));
  float arcSwirl = fbm(vec2(upperR * 9.0, photonAng * 3.0 - t * 0.3));
  float lensedHalo = lensedBand * (0.28 + 0.55 * arcSwirl) * beam * coreMask;

  // Minimal outer geodesic hairline orbit rings for R&D mathematical aesthetic
  float orbit1 = exp(-abs(length(vec2(r.x, r.y / 0.48)) - 0.86) * 260.0) * 0.16;
  float orbit2 = exp(-abs(length(vec2(q.x, q.y / 0.88)) - 0.66) * 280.0) * 0.1;

  // Subtle pinpoint micro-stars in periphery
  vec2 starGrid = floor((p + tilt * 0.04) * 34.0);
  vec2 starCell = fract((p + tilt * 0.04) * 34.0) - 0.5;
  float sr = hash21(starGrid);
  float starDot = step(0.968, sr) * exp(-dot(starCell, starCell) * 90.0) * 0.42 * coreMask;

  float total = (photonRing + innerGlow + disk * 0.78 + lensedHalo * 0.62 + orbit1 + orbit2 + starDot);
  // Radial vignette so emblem dissolves seamlessly into #070709 canvas
  float edgeFade = 1.0 - smoothstep(0.68, 0.99, length(p));
  return total * edgeFade;
}

void main() {
  vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
  vec2 p = (vUv * 2.0 - 1.0) * aspect;
  p *= 1.06;

  vec2 tilt = clamp(uMouse, -1.0, 1.0);
  float t = uTime;

  // Directional chromatic aberration scaled by mouse offset / velocity
  vec2 dir = length(p) > 0.001 ? normalize(p) : vec2(1.0, 0.0);
  vec2 caOffset = (dir * 0.0038 + tilt * 0.0065) * (0.45 + uAberration * 1.45);

  float r = sampleEmblem(p + caOffset, t, tilt);
  float g = sampleEmblem(p, t, tilt);
  float b = sampleEmblem(p - caOffset, t, tilt);

  vec3 col = vec3(r, g, b);
  // Soft filmic compression
  col = col / (1.0 + col * 0.52);

  // Subtle analog grain to prevent dark gradient banding
  float grain = (hash21(vUv * uRes + fract(t * 7.13)) - 0.5) * 0.014;
  vec3 base = vec3(0.02745, 0.02745, 0.03529); // #070709

  vec3 outCol = clamp(base + col * vec3(0.95, 0.95, 0.97) + grain, 0.0, 1.0);
  float alpha = clamp(length(col) * 1.6 + 0.001, 0.0, 1.0);
  fragColor = vec4(outCol, max(alpha, 0.0));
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
      antialias: true,
      premultipliedAlpha: false,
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

    // Fullscreen triangle
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uAberration = gl.getUniformLocation(program, 'uAberration');

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const pointer = { tx: 0, ty: 0, x: 0, y: 0, speed: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointer.tx = Math.max(-1, Math.min(1, nx));
      pointer.ty = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    let rafId = 0;
    let disposed = false;
    let prev = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!prefersReduced) elapsed += dt;

      const prevX = pointer.x;
      const prevY = pointer.y;
      const k = 1 - Math.exp(-5.5 * dt);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      const vel = Math.hypot(pointer.x - prevX, pointer.y - prevY) / Math.max(dt, 0.008);
      pointer.speed += (Math.min(1.5, vel * 0.65) - pointer.speed) * (1 - Math.exp(-7 * dt));

      const aberration = Math.min(1.5, Math.hypot(pointer.x, pointer.y) * 0.55 + pointer.speed * 0.85);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, pointer.x, pointer.y);
      gl.uniform1f(uAberration, aberration);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative flex aspect-square w-full max-w-[460px] items-center justify-center lg:max-w-none"
      aria-hidden="true"
    >
      {fallback ? (
        <svg viewBox="0 0 360 360" className="h-full w-full max-w-[400px] opacity-90" fill="none">
          <ellipse cx="180" cy="180" rx="142" ry="34" transform="rotate(-12 180 180)" stroke="#8F8F9E" strokeWidth="1" />
          <ellipse cx="180" cy="180" rx="108" ry="22" transform="rotate(-12 180 180)" stroke="#F3F3F6" strokeWidth="1.2" opacity="0.8" />
          <circle cx="180" cy="180" r="118" stroke="#1D1D26" strokeWidth="1" />
          <circle cx="180" cy="180" r="56" fill="#070709" stroke="#F3F3F6" strokeWidth="1.4" />
        </svg>
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
    </div>
  );
}
