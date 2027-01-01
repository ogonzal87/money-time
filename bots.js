// The people. Every job is its own soft, glossy toy: an outline, blown up like a balloon, that can turn its head.
// The outlines are drawn and inflated here, once, when the page opens. Nothing is loaded for them.
export const WIDE_ = 1.62;      // a picture of someone reaches this many times their radius, to leave room for points and turned heads
const N = 112, VIVID = matchMedia('(color-gamut: p3)').matches, { min, max, hypot, sqrt, abs, PI, sin, cos } = Math;

// ---- outlines: how far a point is from the edge, less than zero inside. Up is up
const ball = (x, y, r) => (a, b) => hypot(a - x, b - y) - r;
const bar = (x0, y0, x1, y1, r) => (a, b) => { const dx = x1 - x0, dy = y1 - y0, t = min(1, max(0, ((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy))); return hypot(a - x0 - dx * t, b - y0 - dy * t) - r; };
const slab = (x, y, w, h, r) => (a, b) => { const p = abs(a - x) - w + r, q = abs(b - y) - h + r; return hypot(max(p, 0), max(q, 0)) + min(max(p, q), 0) - r; };
const join = (soft, ...all) => (a, b) => all.map((f) => f(a, b)).reduce((m, d) => { const h = max(soft - abs(m - d), 0) / soft; return min(m, d) - h * h * soft / 4; });
const poly = (round, pts) => (a, b) => {
  let d = Infinity, inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [x0, y0] = pts[i], [x1, y1] = pts[j], dx = x1 - x0, dy = y1 - y0, t = min(1, max(0, ((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy))); d = min(d, hypot(a - x0 - dx * t, b - y0 - dy * t)); if (y0 > b !== y1 > b && a < (x1 - x0) * (b - y0) / (y1 - y0) + x0) inside = !inside; }
  return (inside ? -d : d) - round;
};
const ring = (n, f, turn = PI / 2) => Array.from({ length: n }, (_, i) => f(turn + i * 2 * PI / n, i)), on = (r) => (t) => [cos(t) * r, sin(t) * r];
// eyes: how far apart, how high, how wide and how tall
const SHAPES = {
  151255: { at: join(0.10, ball(0, 0, 0.6), ...ring(5, (t) => ball(cos(t) * 0.62, sin(t) * 0.62, 0.45))), eyes: [0.20, 0.06, 0.088, 0.145] },      // Designer: a flower
  151252: { at: join(0.10, slab(0, -0.12, 0.84, 0.72, 0.40), bar(0, 0.5, 0, 0.84, 0.075), ball(0, 0.93, 0.17), bar(-0.93, -0.12, 0.93, -0.12, 0.13)), eyes: [0.27, -0.06, 0.095, 0.165] },      // Engineer: a robot
  131082: { at: poly(0.20, ring(10, (t, i) => on(i % 2 ? 0.50 : 0.92)(t))), eyes: [0.19, 0.02, 0.085, 0.145] },      // Project manager: a gold star
  113021: { at: poly(0.28, ring(6, on(0.74))), eyes: [0.24, 0.08, 0.095, 0.16] },      // Engineering manager: the nut that holds it together
  152051: { at: join(0.12, slab(0, -0.28, 0.92, 0.36, 0.36), ball(-0.38, 0.12, 0.44), ball(0.24, 0.22, 0.56)), eyes: [0.23, -0.06, 0.09, 0.15] },      // Data scientist: it’s in the cloud
  112021: { at: join(0.10, ...ring(4, (t) => ball(cos(t) * 0.60, sin(t) * 0.60, 0.47), PI / 4), ball(0, 0, 0.4)), eyes: [0.21, 0.08, 0.09, 0.15] },      // Marketing: a lucky clover
  131161: { at: join(0.10, bar(0, 0.16, 0, -0.16, 0.74), slab(0, -0.36, 0.74, 0.44, 0.14), ...[-0.49, 0, 0.49].map((x) => ball(x, -0.78, 0.25))), eyes: [0.22, 0.20, 0.09, 0.16] },      // Research: a ghost, it has questions
  111021: { at: (a, b) => { const r = hypot(a, b), t = Math.atan2(b, a); return (r - 0.86 - 0.085 * Math.tanh(1.5 * cos(8 * t))) * 0.86; }, eyes: [0.23, 0.05, 0.095, 0.16] },      // Operations: a cog
  231011: { at: poly(0.34, [[-0.72, -0.52], [0.72, -0.52], [0, 0.66]]), eyes: [0.20, -0.20, 0.085, 0.145] },      // Lawyer: a warning sign
  111011: { at: join(0.06, poly(0.13, [[-0.72, -0.62], [0.72, -0.62], [0.84, 0.34], [0.42, 0.06], [0, 0.56], [-0.42, 0.06], [-0.84, 0.34]]), ball(-0.86, 0.46, 0.16), ball(0, 0.68, 0.17), ball(0.86, 0.46, 0.16)), eyes: [0.24, -0.24, 0.09, 0.15] },      // Chief executive: a crown
};

// Blow an outline up. Solving for a stretched skin gives every lobe its own belly and every notch its own crease
function inflate({ at }) {
  const step = 2 * WIDE_ / N, pos = (i) => (i + 0.5) * step - WIDE_; let area = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) area += min(1, max(0, 0.5 - at(pos(x), pos(y)) / step)) * step * step;
  const s = sqrt(PI / area), far = new Float32Array(N * N), u = new Float32Array(N * N);      // everyone covers as much as a circle of the same radius, so their size still is their pay
  for (let i = 0; i < N * N; i++) { far[i] = at(pos(i % N) / s, pos(i / N | 0) / s) * s; u[i] = far[i] < 0 ? -far[i] * 0.3 : -far[i] * 0.42; }
  for (let n = 0; n < 130; n++) for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x; if (far[i] < 0) u[i] += 1.92 * ((u[i - 1] + u[i + 1] + u[i - N] + u[i + N] + step * step) / 4 - u[i]); }
  const top = u.reduce((a, b) => max(a, b), 0), out = new Float32Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, l = y * N + max(0, x - 1), r = y * N + min(N - 1, x + 1), d = max(0, y - 1) * N + x, t = min(N - 1, y + 1) * N + x; out.set([u[i] / top, (u[r] - u[l]) / (2 * step * top), (u[t] - u[d]) / (2 * step * top), 1], i * 4); }
  return { data: out, s };
}

const FRAG = `#version 300 es
precision highp float;
in vec2 p; out vec4 color; uniform sampler2D skin; uniform mat3 turn; uniform vec3 ink; uniform vec4 eyes; uniform vec3 mood; uniform float lid, px;
const float REACH = ${WIDE_.toFixed(2)}, THICK = 0.50;
vec3 look(vec2 q) { return texture(skin, q / REACH * 0.5 + 0.5).xyz * THICK; }
float body(vec3 q) { return look(q.xy).x - q.z * q.z; }
void main() {
  vec3 from = turn * vec3(p, 1.15), way = turn * vec3(0.0, 0.0, -1.0); const int STEPS = 26; const float STEP = 2.3 / float(STEPS);
  float hit = -1.0, best = -9.0, where_ = 0.0, was = -1.0;
  for (int i = 0; i <= STEPS; i++) { float t = float(i) * STEP, f = body(from + way * t); if (f > best) { best = f; where_ = t; } if (hit < 0.0 && f > 0.0 && was <= 0.0) hit = t; was = f; }
  float a = body(from + way * (where_ - STEP * 0.5)), b = body(from + way * (where_ + STEP * 0.5)), bow = a + b - 2.0 * best, off = bow < -1e-5 ? clamp(0.5 * (a - b) / bow, -1.0, 1.0) : 0.0;
  where_ += off * STEP * 0.5; vec3 q = from + way * where_; best = max(best, body(q));
  vec3 g = look(q.xy); float slope = length(vec3(g.yz, 2.0 * q.z)), cover = smoothstep(0.0, 1.0, 0.5 + best / max(slope, 0.25) / (px * 1.5));
  if (cover <= 0.0) { color = vec4(0.0); return; }
  float t = where_;
  if (hit > 0.0) { float lo = hit - STEP, hi = hit; for (int i = 0; i < 6; i++) { float m = (lo + hi) * 0.5; if (body(from + way * m) > 0.0) hi = m; else lo = m; } t = hi; }
  q = from + way * t; g = look(q.xy); vec3 n = normalize(normalize(vec3(-g.yz, 2.0 * q.z)) * turn);      // times the turn from the other side is the turn back
  // soft light from the upper left, a window in the gloss, and their own color thrown back up from the table
  vec3 sun = normalize(vec3(-0.42, 0.72, 0.62)), mid = normalize(sun + vec3(0.0, 0.0, 1.0)); float lit = dot(n, sun), shine = max(dot(n, mid), 0.0), edge = 1.0 - max(n.z, 0.0);
  vec3 deep = mix(ink, ink * ink, 0.85) * 0.80, pale = mix(ink, vec3(1.0), 0.55);
  vec3 c = mix(deep, ink, smoothstep(-0.55, 0.55, lit)); c = mix(c, pale, 0.42 * smoothstep(0.45, 1.0, lit));
  c = mix(c, vec3(1.0), 0.28 * pow(shine, 14.0)); c = mix(c, vec3(1.0), 0.62 * smoothstep(0.955, 0.992, shine));
  c = mix(c, mix(ink, vec3(1.0), 0.35), 0.55 * pow(edge, 2.6) * smoothstep(0.35, -0.9, n.y)); c = mix(c, pale, 0.40 * pow(edge, 3.0) * smoothstep(-0.2, 0.9, n.y));
  if (q.z > 0.0) {      // mood: how open, how wide, how much they lean in. lid: how far the upper lid is up. Closed, they are two little curves
    vec2 e = vec2(abs(q.x) - eyes.x, q.y - eyes.y); e.x += e.y * mood.z; vec2 size = eyes.zw * vec2(mood.y, max(0.10, mood.x) * mood.y); float far = (length(e / size) - 1.0) * min(size.x, size.y);
    far = max(far, e.y - size.y * (2.0 * lid - 1.0) + e.x * e.x * 2.2);
    float w = eyes.z * 1.15, x = clamp(e.x, -w, w), bow = 0.50 / w; float line_ = length(vec2(e.x - x, (e.y + eyes.w * 0.25 - bow * x * x) / sqrt(1.0 + 4.0 * bow * bow * x * x))) - eyes.z * 0.25; far = mix(far, line_, smoothstep(0.30, 0.08, mood.x));
    vec3 dark = ink * ink * 0.10 + 0.012; c = mix(c, dark, smoothstep(px, -px, far));
    vec2 g2 = (q.xy - vec2(sign(q.x) * eyes.x - size.x * 0.25, eyes.y + size.y * 0.42)) / (size.x * 0.34); c = mix(c, vec3(1.0), 0.85 * smoothstep(1.3, 0.7, length(g2)) * smoothstep(0.4, 0.8, mood.x) * smoothstep(0.80, 0.95, lid));
  }
  color = vec4(clamp(c, 0.0, 1.0) * cover, cover);
}`;

export function toys() {
  const sheet = document.createElement('canvas'), gl = sheet.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true }); if (!gl) return null;
  if (VIVID) try { gl.drawingBufferColorSpace = 'display-p3'; } catch {}
  const set = {}, skins = {}, baked = {}; let back = null;
  function start() {
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, `#version 300 es\nin vec2 a; out vec2 p; uniform vec2 squash; uniform float rise; void main() { p = (a * ${WIDE_.toFixed(2)} - vec2(0.0, rise)) / squash; gl_Position = vec4(a, 0, 1); }`], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(program, s);
    }
    gl.linkProgram(program); gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['turn', 'ink', 'eyes', 'mood', 'lid', 'px', 'squash', 'rise']) set[name] = gl.getUniformLocation(program, name);
    for (const job in SHAPES) {
      baked[job] ??= inflate(SHAPES[job]); gl.bindTexture(gl.TEXTURE_2D, skins[job] = gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.FLOAT, baked[job].data);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    }
  }
  try { start(); } catch (e) { console.error(e); return null; }
  sheet.addEventListener('webglcontextlost', (e) => e.preventDefault()); sheet.addEventListener('webglcontextrestored', () => { start(); back?.(); });
  // All of them in one go, side by side on a sheet nobody sees, and from there each to their own place on the page
  function draw(list) {
    if (!list.length || gl.isContextLost()) return; const cell = max(...list.map((b) => b.px)), across = Math.ceil(sqrt(list.length)), W = cell * across, H = cell * Math.ceil(list.length / across);
    if (sheet.width < W || sheet.height < H) { sheet.width = max(sheet.width, W); sheet.height = max(sheet.height, H); }
    gl.viewport(0, 0, sheet.width, sheet.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    list.forEach((b, i) => {
      const { eyes } = SHAPES[b.job], s = baked[b.job].s, cy = cos(b.yaw), sy = sin(b.yaw), cp = cos(b.pitch), sp = sin(b.pitch), cr = cos(b.roll), sr = sin(b.roll);
      gl.viewport(i % across * cell, (i / across | 0) * cell, b.px, b.px); gl.bindTexture(gl.TEXTURE_2D, skins[b.job]);
      gl.uniformMatrix3fv(set.turn, false, [cy * cr + sy * sp * sr, -cp * sr, -sy * cr + cy * sp * sr, cy * sr - sy * sp * cr, cp * cr, -sy * sr - cy * sp * cr, sy * cp, sp, cy * cp]);      // from the page into them: roll, then pitch, then yaw
      gl.uniform3fv(set.ink, b.ink); gl.uniform4f(set.eyes, ...eyes.map((v) => v * s)); gl.uniform3f(set.mood, b.open, b.wide, 0.10); gl.uniform1f(set.lid, b.lid); gl.uniform1f(set.px, 2 * WIDE_ / b.px); gl.uniform2f(set.squash, 1 - b.squash * 0.6, 1 + b.squash); gl.uniform1f(set.rise, b.rise);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    list.forEach((b, i) => {
      const c = b.canvas; if (c.width !== b.px) c.width = c.height = b.px; const pen = b.pen ??= c.getContext('2d', VIVID ? { colorSpace: 'display-p3' } : {});
      pen.globalCompositeOperation = 'copy'; pen.drawImage(sheet, i % across * cell, sheet.height - (i / across | 0) * cell - b.px, b.px, b.px, 0, 0, b.px, b.px);
    });
  }
  return { draw, restored: (f) => { back = f; } };
}
