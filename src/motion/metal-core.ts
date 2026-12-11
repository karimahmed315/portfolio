/*
 * Liquid metal: one fragment shader on one fixed canvas behind the film. Domain-warped value noise (three octaves),
 * normals by finite differences, two positional coloured lights (pale pink from the top right, cyan from the bottom
 * left), soft swells for big moments. It renders at 0.38x on every other frame, sleeps when the tab is hidden, and
 * reduced motion gets one still.
 */

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uTime; uniform vec4 uRip[3];
uniform vec3 uBase, uLo, uHi, uEmber, uViolet; uniform float uSpec; uniform vec3 uVeil; uniform vec4 uAnc;
varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.55; mat2 m = mat2(1.5, 1.1, -1.1, 1.5);
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = m * p; a *= 0.45; } return v; }
float field(vec2 p, float t){
  vec2 q = vec2(fbm(p * 0.9 + vec2(0.0, t * 0.032)), fbm(p * 0.9 + vec2(5.2, 1.3) - t * 0.028));
  float h = fbm(p * 0.8 + 1.45 * q + vec2(t * 0.015, -t * 0.012));
  for (int i = 0; i < 3; i++) { vec4 R = uRip[i]; float age = t - R.z;
    if (age > 0.0 && age < 7.0) { float d = distance(p, R.xy); float front = age * 0.5;
      h += R.w * 0.3 * sin(d * 8.0 - age * 4.0) * exp(-age * 0.55) * exp(-pow((d - front) * 2.2, 2.0)); } }
  return h; }
void main(){
  vec2 uv = vUv; float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y) * 1.25;
  float e = 2.0 * 1.25 / uRes.y;
  float h = field(p, uTime);
  float hx = field(p + vec2(e, 0.0), uTime), hy = field(p + vec2(0.0, e), uTime);
  vec3 n = normalize(vec3((h - hx) / e * 0.48, (h - hy) / e * 0.48, 1.0));
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), n);
  float soft = smoothstep(0.05, 0.5, R.y) * (1.0 - smoothstep(0.55, 0.98, R.y));
  vec3 col = mix(uLo, uHi, soft * 0.9 + smoothstep(-0.2, 0.9, R.x * 0.35 + R.y * 0.5) * 0.25);
  float vM = 1.0 - smoothstep(0.0, 1.25, distance(uv, uAnc.xy));
  float eM = 1.0 - smoothstep(0.0, 1.15, distance(uv, uAnc.zw));
  vec2 dV = normalize(uAnc.xy - 0.5), dE = normalize(uAnc.zw - 0.5);
  col += uViolet * (smoothstep(0.1, 0.9, dot(R.xy, dV)) * 0.75 + 0.12) * vM;
  col += uEmber * (smoothstep(0.1, 0.9, dot(R.xy, dE)) * 0.8 + 0.1) * eM;
  col += pow(max(dot(R, normalize(vec3(0.25, 0.55, 0.8))), 0.0), 90.0) * uSpec;
  col += uHi * pow(1.0 - n.z, 1.6) * 0.18;
  float veil = uVeil.x < 0.5 ? 1.0 : (uVeil.x < 1.5 ? smoothstep(0.64, 0.0, uv.x) : smoothstep(0.6, 0.0, uv.y));
  col = mix(col, uBase, veil * uVeil.y);
  col = mix(col, uBase, uVeil.z);
  col = mix(col, uBase, smoothstep(0.55, 1.08, length((uv - 0.5) * vec2(1.1, 1.25))) * 0.65);
  col += (hash(gl_FragCoord.xy) - 0.5) * (1.5 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;
const VERT =
  'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';

export type ThemeName = 'dark' | 'light';
export type Vec3 = [number, number, number];
interface Palette {
  base: string;
  lo: string;
  hi: string;
  ember: string;
  violet: string;
  spec: number;
  mix: number;
  ew: number;
  anc: [number, number, number, number];
}
interface Resolved {
  base: Vec3;
  lo: Vec3;
  hi: Vec3;
  ember: Vec3;
  violet: Vec3;
  spec: number;
  mix: number;
  ew: number;
  anc: number[];
}

/** Karim's dark palette, and its light sibling: the same lights from the same directions, in daylight */
export const PALETTES: Record<ThemeName, Palette> = {
  dark: {
    base: '#08070c',
    lo: '#08070c',
    hi: '#783068',
    ember: '#13f0ff',
    violet: '#fbe2ff',
    spec: 0.65,
    mix: 0.85,
    ew: 0.95,
    anc: [0.96, 1.02, 0.08, -0.06],
  },
  light: {
    base: '#f5eef6',
    lo: '#dab1d3',
    hi: '#fffafd',
    ember: '#00bedf',
    violet: '#f2bfff',
    spec: 0.55,
    mix: 0.86,
    ew: 1,
    anc: [0.96, 1.02, 0.08, -0.06],
  },
};

/** A change of light: the background first, then the sheen, then the coloured lights settle last */
export const TIMING: Record<keyof Resolved, [number, number]> = {
  base: [0, 0.8],
  lo: [0, 0.85],
  hi: [0.05, 0.9],
  spec: [0.05, 0.9],
  violet: [0.15, 1],
  ember: [0.22, 1],
  mix: [0.1, 0.95],
  ew: [0.1, 0.95],
  anc: [0, 0.9],
};

const rgb = (hex: string): Vec3 => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const resolve = (p: Palette): Resolved => ({
  base: rgb(p.base),
  lo: rgb(p.lo),
  hi: rgb(p.hi),
  ember: rgb(p.ember),
  violet: rgb(p.violet),
  spec: p.spec,
  mix: p.mix,
  ew: p.ew,
  anc: p.anc.slice(),
});
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
function lerp<T extends number | number[]>(a: T, b: T, k: number): T {
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => v + ((b[i] ?? v) - v) * k) as T;
  return ((a as number) + ((b as number) - (a as number)) * k) as T;
}

export interface Metal {
  play(): void;
  still(): void;
  palette(name: ThemeName): void;
  fade(name: ThemeName): void;
  ripple(x: number, y: number, amp: number): void;
  /** How much the surface settles toward the base colour: 0 lively, 1 flat */
  calm(value: number, duration?: number): void;
  /** Which side gets the reading veil: 1 the left (desktop copy), 2 the bottom (phone copy) */
  veil(mode: 1 | 2, strength: number): void;
}

/** Messages from the page to whatever drives the renderer (the worker, or the page itself) */
export type Command =
  | { type: 'size'; width: number; height: number; dpr: number }
  | { type: 'play' }
  | { type: 'stop' }
  | { type: 'still' }
  | { type: 'palette'; name: ThemeName; fade: boolean }
  | { type: 'ripple'; x: number; y: number; amp: number }
  | { type: 'calm'; value: number; duration: number }
  | { type: 'veil'; mode: 1 | 2; strength: number };

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const SLOW_FRAME_MS = 34; // below about 30 frames a second, the metal costs more than it gives
const SAMPLE = 40;

type Frame = (cb: (t: number) => void) => number;

/**
 * The renderer, free of the DOM so it runs the same in a worker (on an OffscreenCanvas) or on the page.
 * `give(reason)` is called once if it cannot run well: a software renderer, a shader that will not link, or frames
 * that stay slow even at a lower resolution. It renders at 0.38x on every other frame.
 */
export function createRenderer(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  initial: ThemeName,
  give: (reason: string) => void,
  raf: Frame,
  caf: (id: number) => void,
): (cmd: Command) => void {
  const context = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'low-power',
  }) as WebGLRenderingContext | null;
  if (!context) {
    give('WebGL is unavailable');
    return () => undefined;
  }
  const gl: WebGLRenderingContext = context;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (SOFTWARE.test(renderer)) {
    give(`software rendering (${renderer})`);
    return () => undefined;
  }

  /* Compile without waiting: KHR_parallel_shader_compile lets the program be polled each frame instead */
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type);
    if (!s) throw new Error('metal: could not create a shader');
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  if (!prog) throw new Error('metal: could not create a program');
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  let U: Record<string, WebGLUniformLocation | null> | null = null;
  let dead = false;

  function ready(): boolean {
    if (U) return true;
    if (dead) return false;
    if (parallel && !gl.getProgramParameter(prog as WebGLProgram, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog as WebGLProgram, gl.LINK_STATUS)) {
      dead = true;
      give(
        `the shader did not link: ${gl.getProgramInfoLog(prog as WebGLProgram)} ${gl.getShaderInfoLog(vs)} ${gl.getShaderInfoLog(fs)}`,
      );
      return false;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog as WebGLProgram, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(
      ['uRes', 'uTime', 'uRip', 'uBase', 'uLo', 'uHi', 'uEmber', 'uViolet', 'uSpec', 'uVeil', 'uAnc'].map((k) => [
        k,
        gl.getUniformLocation(prog as WebGLProgram, k),
      ]),
    );
    return true;
  }

  const rips = new Float32Array([0, 0, -99, 0, 0, 0, -99, 0, 0, 0, -99, 0]);
  let ri = 0;
  const t0 = performance.now();
  const now = () => (performance.now() - t0) / 1000;
  let pal = PALETTES[initial];
  let fading: { from: Resolved; start: number } | null = null;
  let last: Resolved | null = null;
  const look = { calm: 0.08, veilMode: 1, veilStrength: 0.52 };
  let calmTween: { from: number; to: number; start: number; duration: number } | null = null;
  let css = { width: 2, height: 2, dpr: 1 };
  let scale = 0.38;

  function effective(): Resolved {
    const target = resolve(pal);
    if (!fading) return (last = target);
    const el = (performance.now() - fading.start) / 1000;
    let done = true;
    const out = { ...target };
    for (const key of Object.keys(TIMING) as (keyof Resolved)[]) {
      const [delay, span] = TIMING[key];
      const k = Math.max(0, Math.min(1, (el - delay) / span));
      if (k < 1) done = false;
      (out as Record<string, unknown>)[key] = lerp(
        fading.from[key] as number | number[],
        target[key] as number | number[],
        smoother(k),
      );
    }
    if (done) fading = null;
    return (last = out);
  }
  /** The calm eases toward its target (power2.inOut), so the light settles rather than switches */
  function calmNow(): number {
    if (!calmTween) return look.calm;
    const k = Math.min(1, (performance.now() - calmTween.start) / 1000 / calmTween.duration);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    look.calm = calmTween.from + (calmTween.to - calmTween.from) * e;
    if (k >= 1) calmTween = null;
    return look.calm;
  }
  function size() {
    const s = Math.min(css.dpr || 1, 1.5) * scale;
    canvas.width = Math.max(2, Math.round(css.width * s));
    canvas.height = Math.max(2, Math.round(css.height * s));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function draw() {
    if (!ready() || !U) return;
    const e = effective();
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uTime, now());
    gl.uniform4fv(U.uRip, rips);
    gl.uniform3fv(U.uBase, e.base);
    gl.uniform3fv(U.uLo, e.lo);
    gl.uniform3fv(U.uHi, e.hi);
    gl.uniform3fv(
      U.uEmber,
      e.ember.map((c) => c * e.mix * e.ew),
    );
    gl.uniform3fv(
      U.uViolet,
      e.violet.map((c) => c * e.mix),
    );
    gl.uniform4fv(U.uAnc, e.anc);
    gl.uniform1f(U.uSpec, e.spec);
    gl.uniform3f(U.uVeil, look.veilMode, look.veilStrength, calmNow());
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* Frame-time guard: judge the first windows of frames; step down to 0.26x, then give up if it is still slow */
  let running = false;
  let handle = 0;
  let lastFrame = 0;
  let judging = true;
  const gaps: number[] = [];
  function judge() {
    gaps.sort((a, b) => a - b);
    const median = gaps[gaps.length >> 1] ?? 0;
    gaps.length = 0;
    if (median <= SLOW_FRAME_MS) {
      judging = false;
      return;
    }
    if (scale > 0.26) {
      scale = 0.26;
      size();
      return;
    }
    dead = true;
    stop();
    give(`frames take ${Math.round(median)} ms here`);
  }
  let odd = false;
  function loop(t: number) {
    if (!running) return;
    if (judging && lastFrame) {
      gaps.push(t - lastFrame);
      if (gaps.length === SAMPLE) judge();
    }
    lastFrame = t;
    odd = !odd;
    if (odd) draw();
    if (running) handle = raf(loop);
  }
  function start() {
    if (running || dead) return;
    running = true;
    lastFrame = 0;
    gaps.length = 0;
    handle = raf(loop);
  }
  function stop() {
    running = false;
    caf(handle);
  }
  /** A still frame (reduced motion) waits for the program, then draws once */
  function still() {
    const attempt = () => {
      if (ready()) draw();
      else if (!dead) raf(attempt);
    };
    attempt();
  }

  return (cmd: Command) => {
    switch (cmd.type) {
      case 'size':
        css = { width: cmd.width, height: cmd.height, dpr: cmd.dpr };
        size();
        if (!running) still();
        break;
      case 'play':
        start();
        break;
      case 'stop':
        stop();
        break;
      case 'still':
        still();
        break;
      case 'palette':
        if (cmd.fade) fading = { from: last ?? resolve(pal), start: performance.now() };
        else fading = null;
        pal = PALETTES[cmd.name];
        if (!running) still();
        break;
      case 'ripple': {
        const asp = canvas.width / canvas.height;
        rips[ri * 4] = cmd.x * asp * 1.25;
        rips[ri * 4 + 1] = (1 - cmd.y) * 1.25;
        rips[ri * 4 + 2] = now();
        rips[ri * 4 + 3] = cmd.amp;
        ri = (ri + 1) % 3;
        break;
      }
      case 'calm':
        calmTween = {
          from: calmNow(),
          to: cmd.value,
          start: performance.now(),
          duration: Math.max(0.01, cmd.duration),
        };
        if (!running) still();
        break;
      case 'veil':
        look.veilMode = cmd.mode;
        look.veilStrength = cmd.strength;
        break;
    }
  };
}
