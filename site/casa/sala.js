// The room of the desktop mode, for a page. The light is the app's own (luz-do-app.js is cut out of quest/app/src/light.h when the
// site is made), the depth of the films was made by the app's AI, and the way the picture moves with the head is that of depth.h.
import { LUZ } from "./luz-do-app.js";

const FULL = LUZ.FULL, HEAD = "#version 300 es\nprecision highp float;\n";
const LINEAR = "vec3 light_of(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }\n";

// A living room at night, as the cameras of the headset would show it.
const ROOM = HEAD + `
uniform vec3 eye; uniform mat3 look; uniform vec4 fov; uniform float when; in vec2 uv; out vec4 color;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
const vec3 LO = vec3(-2.9, -1.2, -4.3), HI = vec3(2.9, 1.45, 3.0), LAMP = vec3(2.35, 0.12, -3.5);
vec2 box(vec3 o, vec3 d, vec3 a, vec3 b, out vec3 normal) {
  vec3 i = 1.0 / d, p = (a - o) * i, q = (b - o) * i, s = min(p, q), l = max(p, q);
  float near = max(max(s.x, s.y), s.z), far = min(min(l.x, l.y), l.z);
  normal = -sign(d) * step(s.yzx, s.xyz) * step(s.zxy, s.xyz);
  return vec2(near, far); }
vec3 night(vec2 p) {
  vec3 c = mix(vec3(0.035, 0.045, 0.10), vec3(0.010, 0.014, 0.04), p.y); float top = 0.30 + 0.28 * h(vec2(floor(p.x * 9.0), 3.0));
  if (p.y < top) { c = vec3(0.012, 0.012, 0.024); vec2 g = vec2(p.x * 46.0, p.y * 34.0), k = floor(g), f = fract(g); float on = step(0.72, h(k + 5.0)); c += on * step(0.25, f.x) * step(0.3, f.y) * mix(vec3(0.55, 0.36, 0.14), vec3(0.22, 0.34, 0.55), step(0.93, h(k))) * 0.8; }
  c += smoothstep(0.052, 0.047, length((p - vec2(0.70, 0.80)) * vec2(1.2, 1.0))) * vec3(0.75, 0.78, 0.85); return c; }
void main() {
  vec3 d = normalize(look * vec3(mix(fov.xz, fov.yw, uv), -1.0)) + 1e-6, side = mix(LO, HI, step(0.0, d)), t3 = (side - eye) / d; float t = min(t3.x, min(t3.y, t3.z));
  vec3 p = eye + d * t, normal = -sign(d) * step(t3, vec3(t + 1e-5)), base = vec3(0.30, 0.31, 0.36); float own = 0.0, shine = 0.0; vec3 glow = vec3(0.0);
  if (t == t3.y && d.y < 0.0) { // boards, and a rug
    float row = floor(p.x / 0.16), at = p.z + h(vec2(row, 1.0)) * 1.7, plank = floor(at / 1.25); float grain = n(vec2(p.x * 60.0, at * 3.0)) * 0.5 + n(vec2(p.x * 150.0, at * 7.0)) * 0.3;
    base = mix(vec3(0.27, 0.17, 0.10), vec3(0.39, 0.26, 0.16), h(vec2(row, plank)) * 0.6 + grain * 0.4); base *= 1.0 - 0.6 * smoothstep(0.012, 0.0, abs(fract(p.x / 0.16) - 0.5) * -0.16 + 0.08) - 0.4 * smoothstep(0.006, 0.0, abs(fract(at / 1.25) - 0.5) * -1.25 + 0.625); shine = 0.25;
    vec2 r = abs(p.xz - vec2(0.0, -1.55)) - vec2(1.45, 0.95); if (max(r.x, r.y) < 0.0) { float band = step(-0.10, max(r.x, r.y)); base = mix(vec3(0.16, 0.18, 0.28), vec3(0.40, 0.34, 0.33), band) * (0.8 + 0.3 * n(p.xz * 90.0)); shine = 0.0; }
  } else if (t == t3.y) base = vec3(0.42, 0.42, 0.45);
  else {
    base = (t == t3.z ? vec3(0.23, 0.25, 0.33) : vec3(0.27, 0.28, 0.35)) * (0.95 + 0.08 * n(p.zy * 40.0 + p.xy * 40.0));
    if (p.y < -1.09) base = vec3(0.40, 0.40, 0.43);
    if (t == t3.x && d.x < 0.0) { vec2 w = vec2((p.z + 3.7) / 1.9, (p.y + 0.35) / 1.5); // the window
      if (w.x > 0.0 && w.x < 1.0 && w.y > 0.0 && w.y < 1.0) { vec2 f = abs(fract(w * vec2(2.0, 1.0)) - 0.5); if (max(f.x, f.y * 1.0) > 0.475) base = vec3(0.45); else { base = vec3(0.0); glow = night(w); } }
      vec2 q = vec2(p.z + 1.62, p.y); if (abs(q.x) < 0.20 && p.y > -1.05 && p.y < 1.33) base = vec3(0.30, 0.22, 0.24) * (0.75 + 0.3 * sin(p.z * 70.0)); q.x = p.z + 3.86; if (abs(q.x) < 0.18 && p.y > -1.05 && p.y < 1.33) base = vec3(0.30, 0.22, 0.24) * (0.75 + 0.3 * sin(p.z * 70.0)); }
    if (t == t3.x && d.x > 0.0) { for (int i = 0; i < 3; i++) { vec2 c = vec2(-2.55 + float(i) * 0.78, 0.36 + 0.10 * float(i == 1)), r = abs(vec2(p.z, p.y) - c) - vec2(0.24, 0.31); float m = max(r.x, r.y); if (m < 0.0) base = m > -0.02 ? vec3(0.06) : m > -0.06 ? vec3(0.42) : mix(vec3(0.42, 0.20, 0.16), vec3(0.12, 0.24, 0.36), smoothstep(-0.2, 0.2, r.y + 0.31 + 0.12 * sin(p.z * 17.0 + float(i) * 2.0) - 0.25)); } } }
  float close = 1e3; vec3 m;
  #define B(ax, ay, az, bx, by, bz, paint) { vec2 r = box(eye, d, vec3(ax, ay, az), vec3(bx, by, bz), m); if (r.x < r.y && r.x > 0.0 && r.x < t) { t = r.x; p = eye + d * t; normal = m; shine = 0.0; glow = vec3(0.0); base = paint; } }
  B(-1.75, -0.98, -4.28, 1.45, -0.60, -3.86, (abs(fract((p.x + 1.75) / 0.8) - 0.5) > 0.492 ? vec3(0.03) : mix(vec3(0.30, 0.19, 0.12), vec3(0.38, 0.25, 0.16), n(vec2(p.x * 5.0, p.y * 70.0)))))
  B(-1.55, -1.2, -4.2, -1.50, -0.98, -3.95, vec3(0.05)) B(1.20, -1.2, -4.2, 1.25, -0.98, -3.95, vec3(0.05))
  B(-1.45, -0.60, -4.18, -1.20, -0.26, -3.98, vec3(0.07, 0.07, 0.09)) // a console, books, a speaker
  B(0.72, -0.60, -4.15, 0.77, -0.33, -3.96, vec3(0.42, 0.12, 0.12)) B(0.78, -0.60, -4.15, 0.82, -0.36, -3.96, vec3(0.12, 0.26, 0.36)) B(0.83, -0.60, -4.15, 0.90, -0.31, -3.96, vec3(0.45, 0.36, 0.16)) B(0.91, -0.60, -4.15, 0.95, -0.35, -3.96, vec3(0.20, 0.32, 0.22))
  B(2.10, -1.2, -3.95, 2.62, -0.66, -3.25, vec3(0.24, 0.16, 0.11)) // where the lamp stands
  B(-2.62, -1.2, -4.12, -2.24, -0.82, -3.74, vec3(0.36, 0.34, 0.33))
  // the plant: leaves around the pot
  { vec3 c = vec3(-2.42, -0.30, -3.92); float best = t; for (int i = 0; i < 9; i++) { float a = float(i) * 2.4, up = 0.34 + 0.38 * h(vec2(float(i), 2.0)); vec3 tip = c + vec3(cos(a) * 0.36, up, sin(a) * 0.24), from = c - vec3(0.0, 0.5, 0.0), ab = tip - from; vec3 ro = eye - from; float dd = dot(d, ab) / dot(ab, ab), oo = dot(ro, ab) / dot(ab, ab); vec3 q = d - ab * dd, w = ro - ab * oo; float s = -dot(q, w) / dot(q, q), l = clamp(oo + s * dd, 0.0, 1.0); vec3 at = from + ab * l, x = eye + d * s - at; float wide = 0.075 * sin(3.1416 * pow(l, 1.8)) + 0.006; if (length(x) < wide && s < best && s > 0.0) { best = t = s; p = eye + d * s; normal = normalize(x + vec3(0, 0.3, 0)); base = mix(vec3(0.05, 0.13, 0.07), vec3(0.11, 0.24, 0.10), l + 0.3 * step(0.0, x.x)); glow = vec3(0.0); shine = 0.0; } } }
  // the lamp: a stem and a shade, turned very low
  { vec2 o = eye.xz - LAMP.xz, v = d.xz; float a = dot(v, v), b = dot(o, v); for (int i = 0; i < 2; i++) { float r = i == 0 ? 0.018 : 0.17, c = dot(o, o) - r * r, k = b * b - a * c; if (k > 0.0) { float s = (-b - sqrt(k)) / a; vec3 q = eye + d * s; float lo = i == 0 ? -0.66 : 0.0, hi = i == 0 ? 0.02 : 0.30; if (s > 0.0 && s < t && q.y > lo && q.y < hi) { t = s; p = q; normal = normalize(vec3(q.x - LAMP.x, 0.0, q.z - LAMP.z)); base = i == 0 ? vec3(0.10) : vec3(0.4, 0.32, 0.24); if (i == 1) glow = vec3(0.85, 0.42, 0.16) * (0.35 + 0.65 * exp(-9.0 * abs(q.y - 0.13))) * 0.55; } } } }
  vec3 to = LAMP + vec3(0.0, 0.12, 0.0) - p; float near = length(to); vec3 light = vec3(0.022, 0.026, 0.044);
  light += vec3(1.0, 0.52, 0.22) * 0.34 * (0.35 + 0.65 * max(dot(normal, to / near), 0.0)) / (0.35 + near * near * 1.5);
  vec3 moon = normalize(vec3(-1.0, 0.75, -0.1)); vec2 hit = vec2(p.z, p.y) + (moon.zy / moon.x) * (LO.x - p.x) ; float in_w = smoothstep(-3.75, -3.6, hit.x) * smoothstep(-1.75, -1.9, hit.x) * smoothstep(-0.4, -0.25, hit.y) * smoothstep(1.2, 1.05, hit.y);
  light += vec3(0.16, 0.24, 0.46) * (0.10 + 0.5 * in_w * max(dot(normal, moon), 0.0)) * exp(-0.35 * abs(p.x - LO.x));
  vec3 wall = min(p - LO, HI - p); float corner = min(max(wall.x, wall.y), min(max(wall.y, wall.z), max(wall.x, wall.z))); light *= 0.45 + 0.55 * smoothstep(0.0, 0.7, corner);
  if (p.y < -1.19) light *= 0.35 + 0.65 * smoothstep(0.0, 0.5, max(-(p.z + 3.86) * -1.0, max(p.x - 1.45, -1.75 - p.x)));
  vec3 c = base * light * 2.2 + glow * 0.8;
  if (shine > 0.0) { vec3 r = reflect(d, normal); float s = (LO.x - p.x) / r.x; vec3 q = p + r * s; vec2 w = vec2((q.z + 3.7) / 1.9, (q.y + 0.35) / 1.5); if (r.x < 0.0 && s > 0.0 && w.x > 0.0 && w.x < 1.0 && w.y > 0.0 && w.y < 1.0) c += vec3(0.016, 0.022, 0.046) * smoothstep(0.0, 0.08, min(min(w.x, 1.0 - w.x), min(w.y, 1.0 - w.y))); }
  color = vec4(c, 1.0); }`;

// A screen, bent as the person left it, with its border melting into the light.
const SHEET_V = `#version 300 es
uniform mat4 to_view; uniform vec4 fov; uniform vec2 size; uniform float arc; out vec2 uv;
void main() { float x = float(gl_VertexID >> 1) / 40.0, y = float(gl_VertexID & 1); uv = vec2(x, y); float a = (x - 0.5) * arc, r = size.x / max(arc, 1e-3);
  vec3 p = arc < 0.02 ? vec3((x - 0.5) * size.x, (y - 0.5) * size.y, 0.0) : vec3(r * sin(a), (y - 0.5) * size.y, r - r * cos(a));
  vec3 v = (to_view * vec4(p, 1.0)).xyz; float near = 0.05, far = 60.0;
  gl_Position = vec4((v.x * 2.0 + (fov.x + fov.y) * v.z) / (fov.y - fov.x), (v.y * 2.0 + (fov.z + fov.w) * v.z) / (fov.w - fov.z), -v.z * (far + near) / (far - near) - 2.0 * far * near / (far - near), -v.z); }`;
const SHEET_F = HEAD + LINEAR + `
uniform sampler2D source; uniform vec4 part, deep_part; uniform vec2 k, feather; uniform float convergence, frame, lit, linear, map; in vec2 uv; out vec4 color;
vec2 at; float depth_at(float x) { vec2 p = clamp(at - k * x, 0.002, 0.998); return textureLod(source, deep_part.xy + p * deep_part.zw, 0.0).r; }
void main() { at = vec2(uv.x, 1.0 - uv.y); vec2 p = at;
  if (dot(k, k) > 1e-9) { // where the ray of this eye meets the picture: as in EYE, depth.h
    at = 0.5 + (at - 0.5) * (1.0 - 1.4 * max(abs(k.x), abs(k.y))); float d = 1.0, x = d - convergence, s = depth_at(x), last_x = x, last_s = s, last_d = d;
    for (int i = 1; i <= 26 && s < d; ++i) { last_x = x; last_s = s; last_d = d; d = 1.0 - float(i) / 26.0; x = d - convergence; s = depth_at(x); }
    float before = last_d - last_s, after = s - d, hit = last_s < last_d ? mix(last_x, x, before / max(before + after, 1e-6)) : x; p = clamp(at - k * hit, 0.001, 0.999); }
  vec3 c = texture(source, part.xy + p * part.zw).rgb; if (linear < 0.5) c = light_of(c);
  if (map > 0.001) { float d = textureLod(source, deep_part.xy + p * deep_part.zw, 0.0).r; vec3 far = vec3(0.02, 0.03, 0.16), mid = vec3(0.50, 0.04, 0.42), close = vec3(1.0, 0.72, 0.22); c = mix(c, d < 0.5 ? mix(far, mid, d * 2.0) : mix(mid, close, d * 2.0 - 1.0), map * smoothstep(0.0, 0.12, map * 1.2 - uv.x)); }
  vec2 fade = feather.x > 0.0 ? smoothstep(0.0, 1.0, min(uv, 1.0 - uv) / feather) : vec2(1.0); float alpha = fade.x * fade.y;
  vec2 rim = min(uv, 1.0 - uv) / feather.yx; c += frame * vec3(0.10, 0.75, 1.0) * smoothstep(1.0, 0.0, min(rim.x, rim.y));
  color = vec4(c * alpha * lit, alpha * lit); }`;
const COPY = HEAD + LINEAR + "uniform sampler2D source; uniform vec4 part; in vec2 uv; out vec4 color; void main() { color = vec4(light_of(texture(source, part.xy + uv * part.zw).rgb), 1.0); }";
// Windows on a desktop: a rectangle of a picture, with round corners.
const PIECE_V = "#version 300 es\nuniform vec4 place; out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); vec2 p = place.xy + uv * place.zw; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }";
const PIECE_F = HEAD + LINEAR + "uniform sampler2D source; uniform vec4 part; uniform vec2 pixels; uniform float round_, alpha; in vec2 uv; out vec4 color; void main() { vec2 q = abs(uv - 0.5) * pixels - pixels * 0.5 + round_; float a = 1.0 - smoothstep(-0.7, 0.7, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - round_); a *= alpha; vec4 t = texture(source, part.xy + uv * part.zw); color = vec4(light_of(t.rgb) * a * t.a, a * t.a); }";
const JOIN = HEAD + "uniform sampler2D room, light; uniform float seen; in vec2 uv; out vec4 color; void main() { vec4 l = texture(light, uv); color = vec4(texture(room, uv).rgb * seen * (1.0 - l.a) + l.rgb, 1.0); }";
const SHOW = HEAD + "uniform sampler2D source; in vec2 uv; out vec4 color; void main() { vec3 c = texture(source, uv).rgb; c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; color = vec4(c + n / 255.0, 1.0); }";

// ---- three numbers at a time ----
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const axes = (yaw, pitch, roll = 0) => { const a = Math.sin(yaw), b = Math.cos(yaw), c = Math.sin(pitch), d = Math.cos(pitch), z = [-a * d, -c, b * d], x = [b, 0, a], y = [-a * -c * 1, d, b * c]; // z looks back at who is at the origin
  const X = x, Y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], e = Math.sin(roll), f = Math.cos(roll); return [add(X.map(v => v * f), Y, e), add(Y.map(v => v * f), X, -e), z]; };
const into = (m, v) => m.map(a => dot(a, v)), ease = (a, b, k) => a + (b - a) * k;

export const FILMS = ["barco", "ilha", "bruxa", "lareira", "passaro", "saffron"];
export const GLOWS = LUZ.GLOWS, SCENES = LUZ.SCENES, DANCES = [[0, 0, 0, 0], [.25, .4, .3, 0], [.6, .7, .6, .4], [1, 1, 1, .8]];
export const SHAPES = { usual: 16 / 9, wide: 64 / 27, square: 1, tall: 9 / 16, classic: 4 / 3 };

export function room(canvas, files) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return null;
  const compile = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const at = {}; return { p, at: n => n in at ? at[n] : at[n] = gl.getUniformLocation(p, n) }; };
  const P = { room: compile(FULL, ROOM), sheet: compile(SHEET_V, SHEET_F), copy: compile(FULL, COPY), piece: compile(PIECE_V, PIECE_F), join: compile(FULL, JOIN), show: compile(FULL, SHOW), shrink: compile(FULL, LUZ.SHRINK), blur: compile(FULL, LUZ.BLUR), draw: compile(FULL, LUZ.DRAW) };
  let q; const use = p => { q = P[p]; gl.useProgram(q.p); };
  const f1 = (n, v) => gl.uniform1f(q.at(n), v), f2 = (n, a, b) => gl.uniform2f(q.at(n), a, b), f3 = (n, v) => gl.uniform3f(q.at(n), ...v), f4 = (n, v) => gl.uniform4f(q.at(n), ...v), i1 = (n, v) => gl.uniform1i(q.at(n), v);
  const put = (n, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); i1(n, unit); }, quad = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindVertexArray(gl.createVertexArray());
  const target = (w, h, format, levels = 1) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } }; };
  const onto = (o, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null); gl.viewport(0, 0, w || o.w, h || o.h); };
  const picture = (source, w = 1, h = 1) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (source) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 14, 30, 255])); return t; };

  // ---- the film ----
  const video = document.createElement("video"); Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "auto", crossOrigin: "anonymous" });
  const film = picture(); let film_ready = false, film_now = "", fresh = false;
  const watch = () => { fresh = true; video.requestVideoFrameCallback?.(watch); };
  video.requestVideoFrameCallback?.(watch); for (const e of ["loadeddata", "seeked"]) video.addEventListener(e, () => { fresh = true; film_ready = true; });
  const FILM = [0, 0, 1, 2 / 3], DEEP = [0, 2 / 3, .5, 1 / 3];

  // ---- a screen, and its light ----
  const make = () => ({ small: target(512, 288, gl.SRGB8_ALPHA8, 4), light: Array.from({ length: 6 }, () => target(64, 64, gl.RGBA16F)), now: 0, before: 1, desk: null,
    yaw: 0, pitch: 0, far: 2.6, wide: 2.6, shape: 16 / 9, curve: .35, roll: 0, on: 0, to: { yaw: 0, pitch: 0, far: 2.6, wide: 2.6, shape: 16 / 9, curve: .35, on: 0 }, held: false, windows: null });
  const all = [make(), make(), make()], [HALF, TIGHT, SOFT, WIDE] = [2, 3, 4, 5];
  const pixels_of = s => s.shape >= 1 ? [Math.round(1080 * s.shape) & ~1, 1080] : [1080, Math.round(1080 / s.shape) & ~1];

  const look = { yaw: 0, pitch: 0, head: [0, 0, 0], aside: 0, up: 0, zoom: 1, deep: 0, seen: .45, wiggle: 0, bright: 1, map: 0 }, want = { ...look, head: [0, 0, 0] };
  let glow = { ...GLOWS[0] }, glow_to = { ...glow }, dance = DANCES[0], beat = { kick: 0, bass: 0 }, swell = 0, flow = 0, heard = -100, time = 0;
  let W = 1, H = 1, RW = 1, RH = 1, main, back, lights, back_at = "", fov = [0, 0, 0, 0];

  function fit(w, h, scale) { RW = Math.max(2, Math.round(w * scale)); RH = Math.max(2, Math.round(h * scale)); W = w; H = h; canvas.width = RW; canvas.height = RH; for (const o of [main, back, lights]) o?.free();
    main = target(RW, RH, gl.SRGB8_ALPHA8); const b = Math.min(1, 1100 / w), l = Math.min(.6, 720 / w); back = target(Math.round(w * b), Math.round(h * b), gl.SRGB8_ALPHA8); lights = target(Math.round(w * l), Math.round(h * l), gl.RGBA16F); back_at = ""; }

  function light_up(s, seconds) {
    onto(s.small);
    if (s.windows) desk(s); else { use("copy"); put("source", 0, film); f4("part", FILM); quad(); }
    gl.bindTexture(gl.TEXTURE_2D, s.small.t); gl.generateMipmap(gl.TEXTURE_2D);
    [s.now, s.before] = [s.before, s.now];
    onto(s.light[s.now]); use("shrink"); put("picture", 0, s.small.t); put("previous", 1, s.light[s.before].t); f1("level", 3); f1("fresh", 1 - Math.exp(-seconds / (.15 - .08 * glow.TINT))); quad();
    use("blur"); for (const [from, to, sigma] of [[s.now, TIGHT, 2.5], [TIGHT, SOFT, 4.5], [SOFT, WIDE, 14]]) { f1("sigma", sigma); onto(s.light[HALF]); put("source", 0, s.light[from].t); f2("direction", 1 / 64, 0); quad(); onto(s.light[to]); put("source", 0, s.light[HALF].t); f2("direction", 0, 1 / 64); quad(); }
  }
  // The windows on a desktop, straight into what is shown of it.
  function desk(s, into_big) {
    const [w, h] = pixels_of(s), o = into_big || s.small; onto(o); use("piece"); gl.disable(gl.BLEND);
    const flip = into_big ? 1 : 1;
    for (const one of [{ t: wall, x: 0, y: 0, w: 1, h: 1, part: [0, 0, 1, 1], round: 0, alpha: 1 }, ...s.windows()]) { put("source", 0, one.t === "film" ? film : one.t); f4("part", one.t === "film" ? FILM : one.part || [0, 0, 1, 1]); f4("place", [one.x, one.y, one.w, one.h]); f2("pixels", one.w * w, one.h * h); f1("round_", one.round || 0); f1("alpha", one.alpha ?? 1); quad(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    gl.disable(gl.BLEND); }
  let wall = picture();

  // Where a screen is now: with the music it jumps, as App::shaken.
  function placed(s) {
    const hit = beat.kick * beat.kick * dance[0], t = time, noise = (a, b) => (Math.sin(t * a) + .6 * Math.sin(t * b + 1.7)) / 1.6, size = hit * .035 * s.far;
    const m = axes(s.yaw, s.pitch, s.roll + noise(83, 139) * hit * .022), ahead = m[2].map(v => -v); let p = ahead.map(v => v * s.far);
    p = add(add(add(p, m[0], noise(97, 163) * size), m[1], noise(113, 181) * size), m[2], hit * .05 * s.far);
    const wide = s.wide * (1 + .05 * hit) * (.04 + .96 * s.on); return { m, p, wide, high: wide / s.shape, arc: s.curve < .05 ? 0 : Math.min(wide * s.curve / s.far, 5) }; }

  const api = {
    gl, video, screens: all, look, want, FILMS, picture, get size() { return [W, H]; },
    fit, set wallpaper(source) { wall = picture(source); },
    set glow(g) { glow_to = { ...glow_to, ...g }; }, get glow() { return glow_to; }, set dance(n) { dance = DANCES[n]; }, set beat(b) { beat = b; }, get kick() { return beat.kick; },
    film(name) { if (name === film_now) return; film_now = name; film_ready = false; const was = video.paused && video.src; video.src = files + "filme-" + name + ".mp4"; if (!was) video.play().catch(() => {}); },
    // The point of the page where something in the room is seen; and which screen is under a point, and where on it.
    project(p) { const c = axes(look.yaw, look.pitch), v = into(c, add(p, look.head, -1)); if (v[2] > -.02) return null; return [((v[0] / -v[2] - fov[0]) / (fov[1] - fov[0])) * W, (1 - (v[1] / -v[2] - fov[2]) / (fov[3] - fov[2])) * H]; },
    ray(x, y) { const c = axes(look.yaw, look.pitch), v = [fov[0] + (fov[1] - fov[0]) * x / W, fov[2] + (fov[3] - fov[2]) * (1 - y / H), -1]; return [0, 1, 2].map(i => c[0][i] * v[0] + c[1][i] * v[1] + c[2][i] * v[2]); },
    hit(x, y) { const d = this.ray(x, y); let best = null; all.forEach((s, i) => { if (s.to.on < .5) return; const { m, p, wide, high, arc } = placed(s), o = into(m, add(look.head, p, -1)), v = into(m, d); let u, w, k;
        if (arc < .02) { k = -o[2] / v[2]; u = (o[0] + v[0] * k) / wide; w = (o[1] + v[1] * k) / high; } else { const r = wide / arc, a = v[0] * v[0] + v[2] * v[2], b = o[0] * v[0] + (o[2] - r) * v[2], c = o[0] * o[0] + (o[2] - r) ** 2 - r * r, e = b * b - a * c; if (e < 0) return; k = (-b + Math.sqrt(e)) / a; u = Math.atan2(o[0] + v[0] * k, -(o[2] - r + v[2] * k)) / arc; w = (o[1] + v[1] * k) / high; }
        if (k > 0 && Math.abs(u) < .5 && Math.abs(w) < .5 && (!best || k < best.k)) best = { i, s, u: u + .5, v: w + .5, k }; }); return best; },
    corners(s) { const { m, p, wide, high, arc } = placed(s), a = arc / 2, r = arc < .02 ? 0 : wide / arc, x = arc < .02 ? wide / 2 : r * Math.sin(a), z = arc < .02 ? 0 : r - r * Math.cos(a); return [[-x, high / 2, z], [x, high / 2, z], [x, -high / 2, z], [-x, -high / 2, z]].map(c => this.project(add(add(add(p, m[0], c[0]), m[1], c[1]), m[2], c[2]))); },
    // The colour of the light now, for the page itself.
    colour() { const b = new Float32Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, all[0].light[WIDE].f); gl.readPixels(32, 32, 1, 1, gl.RGBA, gl.FLOAT, b); const k = Math.max(b[3], 1e-4), c = [b[0] / k, b[1] / k, b[2] / k], top = Math.max(...c, 1e-4); return c.map(v => Math.round(255 * Math.pow(v / top, 1 / 2.2))); },
    frame(seconds, moving) {
      if (gl.isContextLost() || !main) return;
      time += moving ? seconds : 0; const k = 1 - Math.exp(-seconds * 5), quick = 1 - Math.exp(-seconds * 16);
      for (const s of all) for (const n in s.to) s[n] = ease(s[n], s.to[n], n === "on" ? 1 - Math.exp(-seconds * 7) : s.held ? quick : k);
      for (const n in want) if (n === "head") want.head.forEach((v, i) => look.head[i] = ease(look.head[i], v, k)); else look[n] = ease(look[n], want[n], n === "yaw" ? quick : k);
      for (const n in glow) glow[n] = n === "OPEN" || n === "MIXED" ? ease(glow[n], glow_to[n], k) : ease(glow[n], glow_to[n], k);
      swell += (beat.kick - swell) * (1 - Math.exp(-seconds / (beat.kick > swell ? .05 : .3))); if (moving) flow = (flow + seconds * (.8 + 3 * swell)) % 6283.185;
      if (beat.bass > .05) heard = performance.now(); const music = performance.now() - heard < 2000;
      if (fresh && video.readyState > 1) { fresh = !video.requestVideoFrameCallback; gl.bindTexture(gl.TEXTURE_2D, film); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video); }
      const ty = Math.max(.60, .60 * H / W) / look.zoom, tx = ty * W / H; fov = [-tx - look.aside * tx, tx - look.aside * tx, -ty - look.up * ty, ty - look.up * ty];
      const c = axes(look.yaw, look.pitch), shown = all.filter(s => s.on > .02);
      gl.disable(gl.BLEND); for (const s of shown) light_up(s, seconds);
      // the room, only when what is seen of it changed
      const cols = [c[0][0], c[0][1], c[0][2], c[1][0], c[1][1], c[1][2], c[2][0], c[2][1], c[2][2]], at = [...look.head, look.yaw, look.pitch, ...fov].map(v => v.toFixed(3)).join();
      if (at !== back_at) { back_at = at; onto(back); use("room"); f3("eye", look.head); gl.uniformMatrix3fv(q.at("look"), false, cols); f4("fov", fov); quad(); }
      // the light, one screen after the other: the last is in front
      onto(lights); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use("draw");
      const beating = music ? dance[1] : 0, pulse = 1 - .4 * beating + 1.6 * beating * beat.kick, g = glow;
      for (const s of shown) { const { m, p, wide, high, arc } = placed(s), first = s === all[0], e = into(m, add(look.head, p, -1)), to = []; for (const a of c) to.push(...into(m, a));
        put("tight", 0, s.light[TIGHT].t); put("soft", 1, s.light[SOFT].t); put("wide", 2, s.light[WIDE].t); gl.uniformMatrix3fv(q.at("to_screen"), false, to); f3("eye", e); f3("head", e); f4("fov", fov); f2("size", wide, high); f1("arc", arc);
        f2("strength", g.HALO * pulse * s.on * look.bright, first ? g.AMBIENT * pulse * s.on * look.bright : 0); f1("hidden", .9 - 2 * g.BORDER); i1("corner", 0); f1("reach", g.REACH); f1("open", g.OPEN); f1("mixed", g.MIXED); f1("tint", g.TINT); f1("faithful", 0); f2("around_it", g.SPREAD, g.FOLLOW); f2("darkness", g.ADAPT, Math.max(g.DARKNESS, .01)); f3("water", [flow, dance[2], swell]); if (g.HALO > .01 || g.AMBIENT > .01) quad(); }
      const seen = look.seen * (1 - (music ? dance[3] : 0) * .85 * (1 - beat.kick));
      // the windows, as large as they are seen
      for (const s of shown) if (s.windows) { const [w, h] = pixels_of(s); if (!s.desk || s.desk.w !== w || s.desk.h !== h) { if (Math.abs(s.shape - s.to.shape) < .02 || !s.desk) { s.desk?.free(); s.desk = target(w, h, gl.SRGB8_ALPHA8); } } desk(s, s.desk); }
      onto(main); gl.disable(gl.BLEND); use("join"); put("room", 0, back.t); put("light", 1, lights.t); f1("seen", seen); quad();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use("sheet"); f4("fov", fov); f4("deep_part", DEEP); f1("convergence", .35); f1("map", look.map);
      const far_first = [...shown].sort((a, b) => b.far - a.far);
      for (const s of far_first) { const { m, p, wide, high, arc } = placed(s), v = into(c, add(p, look.head, -1)), M = []; for (const a of m) M.push(...into(c, a), 0); M.push(...v, 1);
        gl.uniformMatrix4fv(q.at("to_view"), false, M); f2("size", wide, high); f1("arc", arc); const melt = g.HALO > .1 ? g.BORDER : 0, edge = Math.max(melt, .0016); f2("feather", edge / Math.max(s.shape, 1) * 1, edge); f1("lit", Math.min(1, s.on * 1.05)); f1("frame", s.held ? 1 : 0);
        if (s.windows) { put("source", 0, s.desk.t); f4("part", [0, 0, 1, 1]); f1("linear", 1); f2("k", 0, 0); } else { put("source", 0, film); f4("part", FILM); f1("linear", 0); const e = into(m, add(look.head, p, -1)), swing = moving ? Math.sin(time * 1.25) * look.wiggle : 0; f2("k", look.deep * (-(e[0] / 1.0) * .12 + swing * .03), look.deep * (e[1] / 1.0) * .10); }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 82); }
      gl.disable(gl.BLEND); onto(null, RW, RH); use("show"); put("source", 0, main.t); quad();
    },
  };
  return api;
}
