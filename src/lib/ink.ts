/*
 * Ink on paper: a fragment shader that draws paper fibre and vermilion ink that blooms where the visitor
 * moves, bleeds along the grain, dries to a darker rim and fades. Three anchor blooms set the composition
 * and stay. Raw WebGL, half resolution, and the loop sleeps whenever nothing is changing.
 */

const MAX_DROPS = 24;
const ANCHORS = 3;
const SCALE = 0.75;
const LIFE = 7; // seconds a visitor drop lives; anchors never fade

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uInk;
uniform vec3 uFibre;
uniform float uFibreAlpha;
uniform vec4 uDrops[${MAX_DROPS}];
uniform float uCount;

/* Integer-lattice hash that keeps magnitudes small, so it holds up at medium precision too */
float hash(vec2 p) {
  p = mod(p, 289.0);
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 q = frag / uRes.y;
  float bleed = fbm(q * 6.0);
  float feather = noise(q * 48.0);
  float fibre = fbm(q * vec2(34.0, 26.0));

  float density = 0.0;
  float rim = 0.0;
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    if (float(i) >= uCount) break;
    vec4 d = uDrops[i];
    float age = uTime - d.z;
    if (age < 0.0) continue;
    float persistent = step(d.w, 0.0);
    float size = abs(d.w);
    float spread = 1.0 - exp(-age * 1.4);
    float r = size * (0.22 + 0.78 * spread);
    float dist = length(frag - d.xy) / r + (bleed - 0.5) * 0.55 + (feather - 0.5) * 0.08;
    float fade = mix(clamp(1.0 - (age - ${LIFE - 3}.0) / 3.0, 0.0, 1.0), 1.0, persistent);
    density = max(density, smoothstep(1.0, 0.3, dist) * (0.55 + 0.45 * spread) * fade);
    rim = max(rim, smoothstep(0.8, 0.95, dist) * smoothstep(1.03, 0.95, dist) * spread * fade);
  }

  /* Watercolour: a translucent body, pigment pooled at the dried rim, both sitting in the fibre */
  float ink = clamp(density * 0.34 + rim * 0.5, 0.0, 0.8) * (0.78 + 0.44 * fibre);
  float grain = (fibre - 0.35) * uFibreAlpha;
  grain = max(grain, 0.0);
  float alpha = ink + grain * (1.0 - ink);
  vec3 pigment = uInk * (1.0 - rim * 0.18);
  vec3 colour = pigment * ink + uFibre * grain * (1.0 - ink);
  gl_FragColor = vec4(colour, alpha);
}
`;

type Rgb = [number, number, number];

/* Accepts the theme's #rrggbb and rgb() custom-property values; anything else is a theme bug */
function toRgb(value: string): Rgb {
  const v = value.trim();
  const hex = v.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const rgb = v.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgb) return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255];
  throw new Error(`ink: cannot read colour "${value}"`);
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (shader === null) throw new Error('ink: createShader failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw new Error(`ink: ${gl.getShaderInfoLog(shader) ?? 'compile failed'}`);
  return shader;
}

export interface InkHandle {
  stop: () => void;
}

/**
 * Starts the effect on a canvas that fills its positioned parent. Returns null when WebGL is
 * unavailable: the CSS paper behind the canvas is the designed fallback, not an error.
 */
export function startInk(canvas: HTMLCanvasElement, reduced: boolean): InkHandle | null {
  const gl = canvas.getContext('webgl', {
    premultipliedAlpha: true,
    antialias: false,
    alpha: true,
    powerPreference: 'low-power',
  });
  if (gl === null) return null;
  /* A software renderer would run the shader on the CPU; the plain paper is the better experience there */
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = info === null ? '' : String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }

  const program = gl.createProgram();
  if (program === null) throw new Error('ink: createProgram failed');
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(`ink: ${gl.getProgramInfoLog(program) ?? 'link failed'}`);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const u = (name: string) => {
    const loc = gl.getUniformLocation(program, name);
    if (loc === null) throw new Error(`ink: uniform ${name} missing`);
    return loc;
  };
  const uRes = u('uRes');
  const uTime = u('uTime');
  const uInk = u('uInk');
  const uFibre = u('uFibre');
  const uFibreAlpha = u('uFibreAlpha');
  const uDrops = u('uDrops[0]');
  const uCount = u('uCount');

  const drops = new Float32Array(MAX_DROPS * 4);
  let count = 0;
  let next = ANCHORS;
  let lastSpawn = 0;
  const born = performance.now();
  const now = () => (performance.now() - born) / 1000;
  const last = { x: -1e4, y: -1e4 };

  const setDrop = (slot: number, x: number, y: number, t: number, size: number) => {
    drops.set([x, y, t, size], slot * 4);
    count = Math.max(count, slot + 1);
  };

  /*
   * Anchors: one large bloom right of the headline, two smaller ones. They are painted already dried
   * (born long ago), and the canvas itself fades in with CSS, so arriving costs one frame, not hundreds.
   * Negative size marks them persistent.
   */
  const placeAnchors = () => {
    const w = canvas.width;
    const h = canvas.height;
    const base = Math.min(w, h);
    setDrop(0, w * 0.86, h * 0.58, -20, -base * 0.3);
    setDrop(1, w * 0.7, h * 0.22, -20, -base * 0.12);
    setDrop(2, w * 0.96, h * 0.14, -20, -base * 0.07);
  };

  const readColours = () => {
    const css = getComputedStyle(document.documentElement);
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    gl.uniform3fv(uInk, toRgb(css.getPropertyValue('--accent')));
    gl.uniform3fv(uFibre, toRgb(css.getPropertyValue('--ink')));
    gl.uniform1f(uFibreAlpha, dark ? 0.06 : 0.08);
  };

  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
    const h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    placeAnchors();
  };

  let raf = 0;
  let visible = true;
  const draw = () => {
    raf = 0;
    const t = now();
    gl.uniform1f(uTime, t);
    gl.uniform4fv(uDrops, drops);
    gl.uniform1f(uCount, count);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    /* Keep animating only while some drop is still spreading or fading */
    let live = false;
    for (let i = 0; i < count; i++) {
      const age = t - drops[i * 4 + 2];
      const persistent = drops[i * 4 + 3] <= 0;
      if (persistent ? age < 4 : age < LIFE) live = true;
    }
    if (live && visible && !reduced) raf = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (!raf && visible) raf = requestAnimationFrame(draw);
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return;
    const t = now();
    const far = Math.hypot(x - last.x, y - last.y) > (e.pointerType === 'touch' ? 0 : 56);
    if (!far || t - lastSpawn < 0.07) return;
    last.x = x;
    last.y = y;
    lastSpawn = t;
    const size = (e.pointerType === 'touch' ? 150 : 70 + Math.random() * 70) * SCALE;
    setDrop(next, x * SCALE, (r.height - y) * SCALE, t, size);
    next = next + 1 >= MAX_DROPS ? ANCHORS : next + 1;
    wake();
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    resize();
    wake();
  });
  ro.observe(canvas);
  const mo = new MutationObserver(() => {
    readColours();
    wake();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const onVisibility = () => {
    visible = document.visibilityState === 'visible';
    if (visible) wake();
  };
  document.addEventListener('visibilitychange', onVisibility);
  if (!reduced) window.addEventListener('pointermove', onMove, { passive: true });
  if (!reduced) window.addEventListener('pointerdown', onMove, { passive: true });

  readColours();
  resize();
  wake();

  return {
    stop: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
