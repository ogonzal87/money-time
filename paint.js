// The circle and the people, in one shader. The color behind them is time. It runs on over the circle.
export const MOST = 24, VIVID = matchMedia('(color-gamut: p3)').matches;      // VIVID: this screen can show stronger colors than the usual ones, so they get used
const FRAG = `precision highp float;
uniform vec2 size; uniform float dpr; uniform vec3 table; uniform int many; uniform float dim;
uniform vec3 near, wide;
uniform vec4 who[${MOST}]; uniform vec3 ink[${MOST}]; uniform float list; uniform vec2 give;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
const vec3 PAPER = vec3(0.969);

// One person: lit from above, soft all around, and melting away toward the floor. q is where on them, from -1 to 1
vec3 skin(vec3 c, vec2 q, float grain) {
  float far = length(q - vec2(0.0, -0.95));
  vec3 k = mix(mix(c, vec3(1.0), 0.30), c, smoothstep(0.05, 0.98, far)); k = mix(k, mix(c, c * c, 0.5), 0.18 * smoothstep(1.0, 1.9, far)); k = clamp(mix(vec3(dot(k, vec3(0.3, 0.6, 0.1))), k, 1.12), 0.0, 1.0);      // a touch more color than was asked for: mixing with white takes some away
  return k + grain * 0.02;
}
float melt(float y) { return mix(0.40, 0.66, smoothstep(-0.75, 0.85, y)); }      // even the top has no hard edge
// far: how far outside the edge, soft: how much of it has melted, both in points
float there(float far, float soft, float grain) {
  float a = 1.0 - smoothstep(-0.62 * soft - 0.8, 0.24 * soft + 0.4, far);
  return clamp(a + grain * 0.5 * a * (1.0 - a) * min(1.0, soft / 20.0), 0.0, 1.0);
}

// People are the circle pushed out once more, so the same light falls on them: it catches the slope that faces up and leaves the one that faces down.
// far: how far outside the edge, face: which way it slopes, own: their color
const vec2 SUN = vec2(-0.34, -0.94);
vec3 rise(vec3 c, float far, vec2 face, vec2 dome, vec3 own) {
  float up = 1.0 - smoothstep(-20.0, 4.0, far), bend = 4.0 * up * (1.0 - up), lit = dot(face, SUN), low = dot(dome, SUN);
  vec3 bright = mix(own, vec3(1.0), 0.50), deep = mix(own, own * own, 0.62) * 0.96;      // light and shade in their own color, so they never go milky or gray
  vec2 q = dome - vec2(-0.20, -0.46);
  c = mix(c, bright, 0.50 * up * exp(-dot(q, q) * 5.5));      // each one is a dome, brightest a little above the middle
  c = mix(c, deep, 0.40 * up * smoothstep(0.15, 1.05, -low));
  c = mix(c, bright, 0.70 * bend * smoothstep(0.25, 1.0, lit) * smoothstep(3.0, -6.0, far));
  return mix(c, deep, 0.50 * bend * smoothstep(0.0, 1.0, -lit) * smoothstep(4.0, -5.0, far));
}

vec3 scene(vec2 at) {
  float grain = hash(floor(at * 1.5)) - 0.5, fine = hash(floor(at * 2.0) + 71.0) - 0.5;
  vec2 to = (at - table.xy) * vec2(1.0 - give.x, 1.0 + give.x); float mid = length(to), rim = table.z + 14.0 + 3.0 * give.y;      // give: how much it wobbles, and how full it is
  // the circle is the page itself, pushed out from behind: the color runs on over it, light catches the upper slope, the lower one turns away, and there is no line anywhere
  vec2 n = to / max(mid, 0.001); float edge = mid - rim;
  // behind it all, the same color comes down from the top like spray paint. The grain itself thins out, so it never turns to milk
  float here = 1.0 - list, up = here * (1.0 - smoothstep(-20.0, 0.0, edge));      // here: the circle goes flat while the list of pay is up
  vec2 u = at / size; float fall = u.y - 0.12 * up + 0.07 * sin(u.x * 3.6 + 0.7) - 0.05 * u.x, much0 = 0.80 * (1.0 - smoothstep(-0.10, 0.74, fall));
  much0 = clamp(much0 + (grain * 0.40 + fine * 0.16) * smoothstep(0.0, 0.25, much0) * smoothstep(1.25, 0.6, much0), 0.0, 1.0);
  vec3 c = mix(PAPER, mix(near, wide, smoothstep(0.05, 0.85, length((u - vec2(0.92, 0.10)) * vec2(0.9, 1.3)) + grain * 0.16)), much0) * (1.0 + (grain * 0.12 + fine * 0.05) * much0);
  // the circle is made of what the people are made of: blown up, glossy, in a pale shade of the time, and the same light falls on it (see bots.js)
  vec3 shade = mix(vec3(0.55), near, 0.45);      // shade is the color of the light in the room, never gray
  c = mix(c, c * shade, here * (0.30 * exp(-max(length(to - vec2(3.0, 15.0)) - rim + 5.0, 0.0) / 13.0) * smoothstep(-0.6, 0.8, n.y) + 0.12 * exp(-max(edge, 0.0) / 6.0)));
  float roll = clamp(-edge / (table.z * 0.34), 0.0, 1.0), low = (1.0 - roll) * (1.0 - roll) + (0.10 - 0.20 * give.y) * mid / rim;      // how steep it is here: it rolls off at the edge and is nearly flat on top
  vec2 tilt = n * low;      // and it dips under everyone who sits on it
  if (edge < 0.0) for (int i = 0; i < ${MOST}; i++) { if (i >= many) break; if (who[i].w < 0.0) { vec2 q = (at - who[i].xy - vec2(0.0, 0.10) * who[i].z) / (who[i].z * 1.12); tilt += 0.95 * who[i].w * q * exp(-dot(q, q)) * roll; } }
  tilt *= min(1.0, 0.995 / max(length(tilt), 0.001)); vec3 puff = vec3(tilt, sqrt(1.0 - dot(tilt, tilt))), sun = normalize(vec3(-0.42, -0.72, 0.62)), half_ = normalize(sun + vec3(0.0, 0.0, 1.0));
  float lit = dot(puff, sun), shine = max(dot(puff, half_), 0.0), side = 1.0 - puff.z;
  vec3 own0 = mix(near, vec3(1.0), 0.80), deep0 = mix(near, vec3(1.0), 0.34), k0 = mix(deep0, own0, smoothstep(-0.50, 0.62, lit));
  k0 = mix(k0, vec3(1.0), 0.55 * smoothstep(0.50, 1.0, lit)); k0 = mix(k0, vec3(1.0), 0.95 * smoothstep(0.972, 0.994, shine));
  k0 = mix(k0, mix(wide, vec3(1.0), 0.45), 0.60 * pow(side, 2.2) * smoothstep(0.2, 0.9, n.y));      // thrown back up from the page
  c = mix(c, k0, here * smoothstep(0.7, -0.7, edge));
  // the people stand on it, each with a little of their own color on the ground around them. Less than zero: they are drawn on the page (bots.js). More: a drop of someone, drawn here
  float sum = 0.0, all = 0.0, soft = 0.0, haze = 0.0; vec3 mixd = vec3(0.0), hazy = vec3(0.0); vec2 face = vec2(0.0), dome = vec2(0.0);
  for (int i = 0; i < ${MOST}; i++) {
    if (i >= many) break;
    vec4 p = who[i]; vec2 d = at - p.xy; if (list > 0.0) { float g = exp(-dot(d, d) / (p.z * p.z * 2.2)) * abs(p.w); haze += g; hazy += ink[i] * g; }      // behind the list they are only a blur
    if (p.w < 0.0) { c = mix(c, c * mix(ink[i], shade, 0.35), min(1.0, -p.w) * 0.42 * up * exp(-max(length(d - vec2(0.03, 0.17) * p.z) - p.z * 0.80, 0.0) / (p.z * 0.20))); continue; }
    float far = length(d) - p.z; if (far > 90.0) continue;
    float s = exp(-far / (table.z * 0.12)) * p.w; sum += s; face += s * d / max(length(d), 0.001);
    float w = exp(-far / (p.z * 0.30 + 4.0)) * p.w; all += w; vec3 k = skin(ink[i], d / p.z, grain); mixd += k * k * w; dome += w * d / p.z; soft += melt(d.y / p.z) * p.z * w;
  }
  if (haze > 0.001) c = mix(c, hazy / haze, list * 0.7 * (1.0 - exp(-haze * 1.4)));
  if (sum > 0.0 && all > 1e-6) {
    vec3 own = sqrt(mixd / all); float far = -table.z * 0.12 * log(sum); face /= sum; dome /= all;
    float foot = here * smoothstep(-6.0, 4.0, far);      // the circle bends up toward them: it takes some of their color, more on the side that turns away from the light
    c = mix(c, c * mix(own, shade, 0.45), foot * (0.26 * exp(-max(far, 0.0) / 9.0) + 0.34 * smoothstep(-0.2, 1.0, -dot(face, SUN)) * exp(-max(far, 0.0) / 15.0)));
    c = mix(c, own, here * there(far, soft / all, grain));
    c = mix(c, rise(c, far, face, dome, own), here);
  }
  c = mix(c, c * 0.20 + vec3(0.014, 0.012, 0.015), dim);
  return c;
}
void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec3 color = scene(at) + (hash(floor(at * 2.0)) - 0.5) * 0.006;
  gl_FragColor = vec4(color, 1.0);
}`;

export function painter(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false }); if (!gl) return null; if (VIVID) try { gl.drawingBufferColorSpace = 'display-p3'; } catch {}
  const set = {};
  function start() {
    const program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0, 1); }'], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    gl.linkProgram(program); gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['size', 'dpr', 'table', 'many', 'dim', 'near', 'wide', 'who', 'ink', 'list', 'give']) set[name] = gl.getUniformLocation(program, name);
  }
  try { start(); } catch (e) { console.error(e); return null; }
  const who = new Float32Array(MOST * 4), ink = new Float32Array(MOST * 3);
  let last = null;
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { start(); if (last) draw(last); });
  function draw(s) {
    last = s; const { width: W, height: H, people } = s, dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    people.slice(0, MOST).forEach((p, i) => { who.set([p.x, p.y, p.r, p.drop ? p.fade : -p.fade * Math.max(0, p.press ?? 0)], i * 4); ink.set(p.ink, i * 3); });
    gl.uniform1f(set.list, s.list); gl.uniform2f(set.give, ...s.give); gl.uniform2f(set.size, W, H); gl.uniform1f(set.dpr, dpr); gl.uniform3f(set.table, ...s.table); gl.uniform1i(set.many, Math.min(MOST, people.length));
    gl.uniform1f(set.dim, s.dim); s.hue.forEach((c, i) => gl.uniform3f(set[['near', 'wide'][i]], ...c));
    gl.uniform4fv(set.who, who); gl.uniform3fv(set.ink, ink); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return draw;
}
