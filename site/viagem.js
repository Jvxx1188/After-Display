"use strict";
/* The tour under the download: one scene that the scroll walks through. Everything is drawn by one shader, without any library:
   the screens, the light that leaves them, the depth, the sound around, the corridor and the world at the end of it.
   Each film has its picture on top and, under it, the depth that the AI of the app saw in it. */
(() => {
  const tour = document.getElementById("tour"), canvas = document.getElementById("space");
  if (!tour || !canvas) return;
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  // Who asked the system for less movement gets a still scene, and a button to have it all.
  let calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches, wake = tour.querySelector("[data-wake]");
  try { if (localStorage.getItem("movement")) calm = false; } catch { /* no storage: asked again next time */ }
  const awake = () => { tour.classList.toggle("moving", !calm); if (wake) wake.hidden = !calm; };
  awake();
  if (wake) wake.addEventListener("click", () => { calm = false; try { localStorage.setItem("movement", "1"); } catch { /* same */ } awake(); });
  const root = canvas.dataset.files;

  const FRAG = `#version 300 es
precision highp float;
out vec4 color;
uniform sampler2D A, B, C, D, a, b, c, d;   // the films; and, in small letters, the same ones shrunk, to be the light
uniform vec2 res, off;
uniform vec3 eye, right, up, ahead;
uniform vec3 at[3], half_[3];               // centre; half the width, half the height, turn
uniform vec3 shown;                         // how much of each screen there is
uniform vec3 spk[6];
uniform float time, zoom, cross_, glow, wide, water, melt, bezel, ground, relief, scan, cards, born, around, beat, corridor, travel, sky, dim;
const vec3 NIGHT = vec3(.030, .026, .052), PINK = vec3(1., .30, .62), VIOLET = vec3(.52, .28, 1.), CYAN = vec3(.18, .72, 1.);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0., w = .5; for (int i = 0; i < 4; i++) { s += w * noise(p); p = p * 2.03 + 7.1; w *= .5; } return s; }
vec2 upper(vec2 uv) { return vec2(clamp(uv.x, .002, .998), 1. / 3. + clamp(uv.y, .004, .996) * 2. / 3.); }
vec3 film(int i, vec2 uv, float lod) {
  vec2 p = upper(uv);
  if (i == 1) return textureLod(C, p, lod).rgb;
  if (i == 2) return textureLod(D, p, lod).rgb;
  return mix(textureLod(A, p, lod).rgb, textureLod(B, p, lod).rgb, cross_);
}
vec3 soft(int i, vec2 uv, float lod) {
  if (i == 1) return textureLod(c, uv, lod).rgb;
  if (i == 2) return textureLod(d, uv, lod).rgb;
  return mix(textureLod(a, uv, lod).rgb, textureLod(b, uv, lod).rgb, cross_);
}
float depth(vec2 uv) {
  vec2 p = vec2(clamp(uv.x, .004, .996) * .5, clamp(uv.y, .01, .985) / 3.);
  return .03 + .97 * mix(textureLod(A, p, 0.).r, textureLod(B, p, 0.).r, cross_);
}
// The part of a 16:9 film that a screen of another shape shows.
vec2 crop(int i, vec2 uv) {
  float r = half_[i].x / half_[i].y / (16. / 9.);
  return (uv - .5) * (r > 1. ? vec2(1., 1. / r) : vec2(r, 1.)) + .5;
}
void local(int i, vec3 o, vec3 r, out vec3 lo, out vec3 lr) {
  float s = sin(half_[i].z), k = cos(half_[i].z); vec3 q = o - at[i];
  lo = vec3(k * q.x - s * q.z, q.y, s * q.x + k * q.z); lr = vec3(k * r.x - s * r.z, r.y, s * r.x + k * r.z);
}
// The light of a screen towards any direction: the colour of the nearest point of its edge, softer the further it goes.
vec3 light(int i, vec3 o, vec3 r, float blur) {
  vec3 lo, lr; local(i, o, r, lo, lr);
  vec2 h = half_[i].xy, q = lo.xy + lr.xy * lo.z / max(-lr.z, .16);
  if (water > 0.) q += water * .11 * h.y * vec2(sin(q.y * 5. / h.y + time * 1.7) + sin(q.y * 11. - time * 2.3) * .4, cos(q.x * 4. / h.y - time * 1.4) + sin(q.x * 9. + time * 2.) * .4);
  vec2 e = clamp(q, -h * .96, h * .96);
  float far = length(q - e) / h.y;
  vec3 here = soft(i, crop(i, e / h * .5 + .5), blur + 2.1 * log2(1. + far * 1.7));
  float strong = exp(-far * 1.25 / wide) * .95 + .34 * exp(-far * .34 / wide);
  return here * here * 1.25 * strong + here * .22 * strong;
}
vec3 lights(vec3 o, vec3 r, float blur) {
  vec3 sum = vec3(0);
  for (int i = 0; i < 3; i++) { float w = i == 0 ? 1. : shown[i]; if (w > .004) sum += w * light(i, o, r, blur); }
  return sum * glow * (1. + beat * .55);
}
vec3 heaven(vec3 r) {
  vec2 q = r.xz / (abs(r.y) + .35);
  vec3 s = mix(vec3(.10, .05, .22), vec3(.008, .010, .035), smoothstep(-.02, .55, r.y));
  s += vec3(.75, .22, .42) * exp(-abs(r.y) * 9.) * .55;
  // stars
  vec2 g = vec2(atan(r.x, -r.z) * 60., r.y * 62.), cell = floor(g);
  float star = hash(cell); vec2 in_ = fract(g) - .5 - (vec2(hash(cell + 3.), hash(cell + 9.)) - .5) * .6;
  s += step(.90, star) * smoothstep(.10, .0, length(in_)) * (.5 + .5 * sin(time * 2. + star * 90.)) * vec3(.8, .88, 1.) * smoothstep(.03, .25, r.y);
  // northern lights
  float fold = fbm(q * 1.3 + vec2(time * .05, 0.)), curtain = smoothstep(.38, .72, fbm(vec2(q.x * 1.6 + fold * 2.4, q.y * .5 - time * .04)));
  s += curtain * mix(vec3(.05, .85, .62), vec3(.55, .25, 1.), smoothstep(.1, .55, r.y)) * smoothstep(.04, .22, r.y) * smoothstep(.95, .3, r.y) * .62;
  // the planet and its ring
  vec3 to = vec3(-7.5, 8.2, -25.), sun = normalize(vec3(.75, .35, .62)), n;
  float k = dot(r, to), h = k * k - dot(to, to) + 42.;
  vec3 axis = normalize(vec3(.34, .9, .26)); float plane = dot(to, axis) / dot(r, axis);
  float body = 1e5;
  if (h > 0. && k > 0.) {
    body = k - sqrt(h); n = normalize(r * body - to);
    float turn = dot(n, axis), band = fbm(vec2(turn * 7. + fbm(n.xy * 3.) * .7, 2.)), day = smoothstep(-.18, .75, dot(n, sun));
    vec3 land = mix(vec3(.93, .42, .46), vec3(.36, .20, .62), band); land = mix(land, vec3(1., .78, .58), smoothstep(.52, .74, band));
    s = mix(s, land * day * 1.15 + vec3(.02, .015, .05), smoothstep(0., 1.6, h));
    s += vec3(.55, .45, 1.) * pow(1. - max(dot(n, -r), 0.), 3.) * (.15 + day) * .9;
  }
  if (plane > 0. && plane < body) {
    float ring = length(r * plane - to);
    float dust = smoothstep(8.2, 8.7, ring) * smoothstep(13.4, 12.6, ring) * (.35 + .65 * smoothstep(.3, .7, noise(vec2(ring * 5., 1.))));
    s = mix(s, vec3(1., .80, .78) * .9, dust * .62);
  }
  return s;
}
float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec3 neon(vec2 p) { return mix(mix(PINK, VIOLET, smoothstep(-1.2, .1, p.x + p.y * .4)), CYAN, smoothstep(0., 1.5, p.x + p.y * .4)); }

void main() {
  float aspect = res.x / res.y, wider = zoom * max(1., 1.28 / aspect);
  vec2 p = (gl_FragCoord.xy / res * 2. - 1. - off) * vec2(aspect, 1.) * wider;
  vec3 ray = normalize(ahead + p.x * right + p.y * up), tone;
  float pixel = 2. * wider / res.y;

  // ---- the space: the light of the screens, the sky, and a floor that mirrors both
  float down = ray.y < -.0005 ? (ground - eye.y) / ray.y : 1e6;
  if (down < 400.) {
    vec3 spot = eye + ray * down;
    float rough = mix(.10, .34, sky) / (1. + down * .06);
    vec2 w = spot.xz * mix(1.3, 2.1, sky) + vec2(time * .18, time * .42);
    vec3 n = normalize(vec3((noise(w) - .5 + (noise(w * 2.7 + 5.) - .5) * .5) * rough, 1., (noise(w + 31.) - .5 + (noise(w * 2.7 - 9.) - .5) * .5) * rough * 1.5));
    vec3 back = reflect(ray, n); back.y = abs(back.y);
    float shine = mix(.20, .78, pow(1. - clamp(-ray.y, 0., 1.), 3.));
    vec3 seen = lights(spot, back, 1.6);
    if (sky > .004) seen = mix(seen, heaven(back) + seen * .55, sky);
    tone = NIGHT * .6 + seen * shine + lights(eye, vec3(ray.x, ray.y * .6, ray.z), 2.4) * .30 * (1. - sky * .8);
    if (around > .004) for (int i = 0; i < 6; i++) {
      float r = length(spot.xz - spk[i].xz), wave = .5 + .5 * sin(r * 13. - time * 6. - float(i));
      tone += neon(spk[i].xz * .5) * pow(wave, 6.) * exp(-r * 1.5) * around * .5 * (.6 + beat);
    }
    vec3 air = mix(NIGHT + lights(eye, vec3(ray.x, 0., ray.z), 2.4), heaven(vec3(ray.x, .001, ray.z)) , sky);
    tone = mix(tone, air, smoothstep(14., 130., down) * (sky > .5 ? 1. : .65));
  } else {
    tone = NIGHT + lights(eye, ray, 1.2);
    if (sky > .004) tone = mix(tone, heaven(ray) + lights(eye, ray, 1.2) * .5, sky);
  }

  // ---- the corridor of light: frames that come and go by
  if (corridor > .004) for (int i = 0; i < 14; i++) {
    float z = -float(i) * 1.5 + fract(travel) * 1.5 + .4, t = (z - eye.z) / min(ray.z, -.02);
    if (t <= .02) continue;
    vec2 q = eye.xy + ray.xy * t; float turn = (float(i) - floor(travel)) * .13, s = sin(turn), k = cos(turn);
    q = mat2(k, s, -s, k) * (q - vec2(0, .1)) ;
    float sd = abs(box(q, vec2(1.75, 1.05), .16)), far = exp(-t * .10);
    tone += neon(q) * (smoothstep(.016 + pixel * t, .004, sd) * 1.5 + .035 / (sd + .05)) * far * corridor * smoothstep(.0, 1.1, t);
  }

  // Only the light is softened when it is too strong: the films keep their own colours.
  tone = mix(tone, 1. - exp(-tone * 1.35), smoothstep(.55, 1.3, max(tone.r, max(tone.g, tone.b))) * .75);

  // ---- pictures in a row: the real ones and, between them, the ones that the app makes
  if (cards > .004) for (int i = 8; i >= 0; i--) {
    float made = mod(float(i), 2.), there = (made > .5 ? born : 1.) * cards; if (there < .004) continue;
    vec3 o = eye - vec3(-2.15 + float(i) * .56, .16, -2.35 - float(i) * .34); float s = sin(.92), k = cos(.92);
    vec3 lo = vec3(k * o.x - s * o.z, o.y - made * (1. - born) * .5, s * o.x + k * o.z), lr = vec3(k * ray.x - s * ray.z, ray.y, s * ray.x + k * ray.z);
    float t = -lo.z / lr.z; if (t < .05) continue;
    vec2 h = vec2(.98, .55), q = lo.xy + lr.xy * t; float sd = box(q, h, .05), edge = pixel * t * 1.5;
    float move = float(i) / 8.; vec2 ball = vec2(mix(-.74, .74, move), .30 * sin(move * 3.14159) - .12);
    vec3 pic = film(0, q / h * .5 + .5, log2(max(1., 1280. / (2. * h.x) * pixel * t))) * .62;
    pic += (vec3(1., .93, .72) * smoothstep(.085, .065, length(q - ball)) * 1.3 + vec3(1., .55, .25) * .016 / (length(q - ball) * length(q - ball) + .012));
    if (made > .5) pic = mix(pic, pic * vec3(.55, .95, 1.25) + vec3(0., .03, .07), .75);
    tone = mix(tone, pic, smoothstep(edge, -edge, sd) * there * .96);
    tone += (made > .5 ? CYAN : vec3(.9)) * smoothstep(.012 + edge, .003, abs(sd)) * there * .95;
    tone += (made > .5 ? CYAN : vec3(.0)) * .012 / (abs(sd) + .03) * there * step(0., sd);
  }

  // ---- the screens, the furthest first
  for (int j = 2; j >= 0; j--) {
    float there = shown[j]; if (there < .004) continue;
    vec3 lo, lr; local(j, eye, ray, lo, lr); vec2 h = half_[j].xy;
    if (lo.z <= 0. || lr.z > -.01) continue;
    float t = -lo.z / lr.z; vec2 q = lo.xy + lr.xy * t; float lod = log2(max(1., 640. / h.x * pixel * t)), inside = 0.; vec3 pic = vec3(0);
    if (j == 0 && bezel > .004) {  // only a monitor, on a table
      float body = box(q, h + .035, .03), neck = box(q - vec2(0, -h.y - .12), vec2(.07, .11), .01), foot = box(q - vec2(0, -h.y - .225), vec2(.30, .014), .014), e = pixel * t;
      float solid = max(smoothstep(e, -e, body), max(smoothstep(e, -e, neck), smoothstep(e, -e, foot)));
      tone = mix(tone, vec3(.050, .048, .066) + .05 * smoothstep(.02, .0, abs(body + .004)) + .03 * smoothstep(.3, .0, abs(q.x)) * step(q.y, -h.y), solid * bezel);
    }
    if (j == 0 && relief > .004) {  // what is near comes out of the screen, what is far stays inside
      float front = relief * h.y * .92, behind = -relief * h.y * .55, z0 = front, hit = 0.; const float N = 84.;
      vec2 from = lo.xy + lr.xy * (lo.z - front) / -lr.z, to = lo.xy + lr.xy * (lo.z - behind) / -lr.z, uv;
      float shake = .5 / N, was = 0.;
      for (float s = 0.; s <= 1.; s += 1. / N) {
        float f = min(s + shake, 1.); uv = mix(from, to, f) / h * .5 + .5;
        if (any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1)))) { was = f; continue; }
        float z = mix(front, behind, f), surface = mix(behind, front, depth(uv));
        if (z <= surface && surface - z < (front - behind) * .13) {
          float lo_ = was, hi = f;
          for (int r = 0; r < 4; r++) { float m = (lo_ + hi) * .5; vec2 u = mix(from, to, m) / h * .5 + .5; if (mix(front, behind, m) <= mix(behind, front, depth(u))) hi = m; else lo_ = m; }
          vec2 found = mix(from, to, hi) / h * .5 + .5;
          // a wall between near and far is not in the film: look through it
          if (abs(depth(found + vec2(.003, 0)) - depth(found - vec2(.003, 0))) + abs(depth(found + vec2(0, .005)) - depth(found - vec2(0, .005))) < .16) { uv = found; hit = 1.; break; }
        }
        was = f;
      }
      if (hit < .5) {  // behind a figure there is nothing in the film: the background beside it goes on
        vec2 end = to / h * .5 + .5, begin = from / h * .5 + .5; float most = depth(end) - .12;
        if (all(greaterThan(end, vec2(0))) && all(lessThan(end, vec2(1)))) for (float s = 1.; s <= 18.; s++) {
          vec2 u = clamp(mix(end, begin, s / 18.), vec2(.01), vec2(.99));
          if (depth(u) < most) { u = clamp(u + normalize(begin - end + 1e-5) * .022, vec2(.01), vec2(.99)); pic = film(0, u, 3.5) * mix(1., .86, relief); vec2 rim = min(end, 1. - end); inside = smoothstep(0., .012 + melt * .25, min(rim.x, rim.y)); break; }
        }
      }
      if (hit > .5) {
        vec2 rim = min(uv, 1. - uv); float near = depth(uv);
        pic = film(0, uv, lod) * mix(1., .84 + .22 * near, relief);
        inside = smoothstep(0., .012 + melt * .25, min(rim.x, rim.y));
        // the AI reads it: a line of light goes over the picture and leaves the depth behind it
        float line = scan * 1.5 - .12, past = line - uv.x;
        if (scan > .001 && scan < .999) {
          vec3 map = mix(VIOLET * .25, mix(CYAN, vec3(1., .95, .9), near), near);
          pic = mix(pic, map, smoothstep(.0, .01, past) * smoothstep(.46, .16, past)) + vec3(.7, .95, 1.) * exp(-abs(past) * 130.) * 1.4;
        }
      }
    } else {
      vec2 uv = q / h * .5 + .5, rim = h - abs(q);
      float m = melt * h.y, e = pixel * t;
      inside = min(smoothstep(-e, e + m, rim.x), smoothstep(-e, e + m, rim.y));
      pic = film(j, crop(j, uv), lod);
    }
    tone = mix(tone, pic * (1. + beat * .06), inside * there);
  }

  // ---- the speakers that nobody sees, fixed in the room
  if (around > .004) for (int i = 0; i < 6; i++) {
    vec3 to = spk[i] - eye; float k = dot(to, ray); if (k < .1) continue;
    float r = length(to - ray * k) / (1. + k * .05); vec3 hue = neon(spk[i].xz * .5);
    tone += hue * (.0075 / (r * r + .004)) * around * (.8 + beat * .8) + vec3(1) * smoothstep(.075, .03, r) * around;
    for (int w = 0; w < 3; w++) { float go = fract(time * .42 + float(w) / 3. + float(i) * .17); tone += hue * smoothstep(.014, .0, abs(r - .12 - go * .75)) * (1. - go) * around * .75; }
  }
  tone *= dim;
  color = vec4(tone + (hash(gl_FragCoord.xy + fract(time)) - .5) / 160., 1);
}`;

  function build() {
    const make = (kind, code) => { const s = gl.createShader(kind); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const p = gl.createProgram(), f = make(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(p, make(gl.VERTEX_SHADER, `#version 300 es
void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0, 1); }`));
    gl.attachShader(p, f);
    gl.linkProgram(p);
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
    console.error("tour", gl.getShaderInfoLog(f), gl.getProgramInfoLog(p));
    return null;
  }
  const program = gl && build();
  if (!program) { tour.classList.add("flat"); return; }
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  const places = {}, spot = (n) => places[n] ??= gl.getUniformLocation(program, n);
  "ABCDabcd".split("").forEach((n, i) => gl.uniform1i(spot(n), i));

  // ---- the films: one is loaded only when its part of the tour is near ----
  const films = {};
  const texture = (unit, filter) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([11, 10, 18, 255]));
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    return t;
  };
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  function get(name) {
    if (films[name]) return films[name];
    const v = document.createElement("video"), small = document.createElement("canvas");
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto", src: `${root}filme-${name}.mp4` });
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.className = "reel"; v.setAttribute("aria-hidden", "true"); tour.append(v);
    small.width = 128; small.height = 72;
    return films[name] = { v, small, pen: small.getContext("2d"), big: texture(0, gl.LINEAR_MIPMAP_LINEAR), soft: texture(4, gl.LINEAR_MIPMAP_LINEAR), at: -1, used: 0 };
  }
  function upload(f) {
    if (f.v.readyState < 2 || f.at === f.v.currentTime) return;
    f.at = f.v.currentTime;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.big);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.v); gl.generateMipmap(gl.TEXTURE_2D);
    f.pen.drawImage(f.v, 0, 0, f.v.videoWidth, f.v.videoHeight * 2 / 3, 0, 0, 128, 72);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, f.soft);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.small); gl.generateMipmap(gl.TEXTURE_2D);
  }

  // ---- the parts of the tour. A part holds while its words are still, and changes into the next as they leave ----
  const rest = { ex: 0, ey: 0, ez: .6, yaw: 0, pitch: 0, zoom: .62, sx: 0, sy: .12, sz: -2.6, sw: 1.5, turn: 0, main: 1, left: 0, right: 0, glow: 1, wide: 1, water: 0,
    melt: .1, bezel: 0, ground: -1.25, relief: 0, scan: 0, cards: 0, born: 0, around: 0, beat: 0, corridor: 0, travel: 0, sky: 0, dim: 1, side: 0 };
  const PARTS = [
    { film: "barco", from: { bezel: 1, sw: .60, sy: .02, ground: -.57, glow: .05, wide: .5, melt: 0, ez: .4, zoom: .55 }, to: { sw: .72, ez: .1, glow: .10 } },
    { film: "ilha", from: { sw: 1.55, side: 1, melt: .16, ez: .75 }, to: { ez: .45, wide: 1.25 } },
    { film: "saffron", from: { side: -1, relief: .02, ex: -.5, glow: .55, sw: 1.35, ez: .4, sy: .1 }, to: { relief: 1, scan: 1, ex: .95, glow: .42, ez: .5 } },
    { film: "passaro", from: { side: 0, main: 0, cards: 1, glow: .16, ez: .9, ex: -.35, sy: .5, wide: 1.6 }, to: { born: 1, ex: .35 } },
    { film: "lareira", from: { left: 1, right: 1, sw: 1.12, sz: -3, sy: .18, ez: 1.15, glow: .62, wide: .8, melt: .05 }, to: { ez: .55, sw: 1.22 } },
    { film: "ilha", from: { side: 1, around: 1, sw: .95, sz: -3.1, glow: .34, yaw: -.42, ez: .2, sy: .2 }, to: { yaw: .42 } },
    { film: "bruxa", from: { side: -1, beat: 1, water: 1, sw: 1.35, glow: .95, melt: .22, ez: .6, wide: 1.2 }, to: { ez: .2 } },
    { film: "barco", from: { main: 0, corridor: 1, glow: .02, side: 0, ez: 0, ey: .1, zoom: .8, sw: .55, sx: 1.35, sy: .28, sz: -2.1, turn: -.42, ground: -1.4 }, to: { travel: 9, zoom: 1.0 }, mid: { corridor: 0, travel: 14, sky: 1, main: 1, glow: .5, wide: .7, zoom: .68, melt: .06 } },
    { film: "saffron", from: { main: 0, glow: .30, wide: 2, sw: 1.6, sky: 0, melt: .2 }, to: {} },
    { film: "ilha", from: { sw: 2.2, sz: -2.5, glow: 1.1, wide: 1.6, melt: .3, sy: .55, dim: .9 }, to: { sw: 3.4, sy: .4, dim: .75 } },
  ];
  const stops = [];
  PARTS.forEach((part, i) => {
    const one = { ...rest, ...part.from }, two = { ...one, ...part.to };
    stops.push([i, one]);
    if (part.mid) stops.push([i + .30, two], [i + .46, { ...two, ...part.mid }], [i + .64, { ...two, ...part.mid, ez: -.35 }]);
    else stops.push([i + .5, two]);
  });
  const now = { ...stops[0][1] };
  function wanted(pos) {
    let k = 0; while (k < stops.length - 2 && pos > stops[k + 1][0]) k++;
    const [p, x] = stops[k], [q, y] = stops[k + 1], t = Math.min(Math.max((pos - p) / (q - p), 0), 1), s = t * t * (3 - 2 * t), out = {};
    for (const n in rest) out[n] = x[n] + (y[n] - x[n]) * s;
    if (q - p > .31 && out.travel < x.travel) out.travel = x.travel;  // the corridor is only walked forwards
    return out;
  }

  const sections = [...tour.querySelectorAll("[data-part]")], own = {};  // own: what the visitor chose in each part
  let where = 0, part = 0, A = "barco", B = "barco", mixed = 1, seen = false, quality = 1, pace = 16, last = 0, soft = 0, clock = 0, started = false;
  const goal = [0, 0], look = [0, 0];
  function place() {
    let pos = 0;
    sections.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= 0) pos = i + Math.min(-r.top / r.height, .9999); });
    return pos;
  }
  const filmOf = (i) => own[i]?.film || PARTS[i].film;

  function size() {
    const scale = Math.min(devicePixelRatio || 1, 1.5) * quality, w = Math.max(2, Math.round(canvas.clientWidth * scale)), h = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }

  // ---- the sound: a small song made here, each instrument in its own place around the person ----
  const SPOTS = [[-1.7, .35, -1.9], [1.7, .35, -1.9], [-2.3, .1, .1], [2.3, .1, .1], [-1.5, .5, 1.9], [1.5, .5, 1.9]];
  let audio = null;
  function song() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), out = ctx.createGain(), press = ctx.createDynamicsCompressor();
    out.gain.value = .0001; out.connect(press).connect(ctx.destination);
    const at = SPOTS.map(([x, y, z]) => {
      const p = new PannerNode(ctx, { panningModel: "HRTF", distanceModel: "inverse", refDistance: 1.6, positionX: x, positionY: y, positionZ: z }); p.connect(out); return p;
    });
    const hiss = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate), raw = hiss.getChannelData(0);
    for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
    const note = (to, type, hz, when, long, loud, cut = 4000) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = type; o.frequency.value = hz; f.type = "lowpass"; f.frequency.setValueAtTime(cut, when); f.frequency.exponentialRampToValueAtTime(Math.max(cut * .25, 80), when + long);
      g.gain.setValueAtTime(.0001, when); g.gain.exponentialRampToValueAtTime(loud, when + .012); g.gain.exponentialRampToValueAtTime(.0001, when + long);
      o.connect(f).connect(g).connect(to); o.start(when); o.stop(when + long + .05); return o;
    };
    const noiseHit = (to, when, long, loud, high) => {
      const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = hiss; f.type = "highpass"; f.frequency.value = high;
      g.gain.setValueAtTime(loud, when); g.gain.exponentialRampToValueAtTime(.0001, when + long); s.connect(f).connect(g).connect(to); s.start(when); s.stop(when + long);
    };
    const CHORDS = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 55, 60, 64], [55, 59, 62, 69]], hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const s16 = 60 / 92 / 4, kicks = []; let step = 0, next = ctx.currentTime + .08;
    const timer = setInterval(() => {
      while (next < ctx.currentTime + .25) {
        const s = step % 16, chord = CHORDS[Math.floor(step / 16) % 4];
        if (s === 0 || s === 8 || s === 11) {
          const o = note(out, "sine", 120, next, .42, .85, 900); o.frequency.setValueAtTime(130, next); o.frequency.exponentialRampToValueAtTime(44, next + .16); kicks.push(next);
        }
        if (s === 4 || s === 12) noiseHit(at[1], next, .2, .30, 1500);
        if (s % 2 === 0) noiseHit(at[s % 4 ? 2 : 3], next, .05, .16, 7000);
        if (s === 0 || s === 6 || s === 10) note(out, "triangle", hz(chord[0] - 24), next, .34, .40, 500);
        if (s === 0) chord.forEach((n, i) => note(at[i % 2 ? 4 : 5], "sawtooth", hz(n), next, 2.5, .07, 1500));
        // the bell walks around the person
        note(at[[0, 1, 3, 5, 4, 2][step % 6]], "sine", hz(chord[(step * 3) % 4] + 12 + (step % 8 === 7 ? 12 : 0)), next, .5, .20);
        step++; next += s16;
      }
      while (kicks.length > 12) kicks.shift();
    }, 60);
    return { ctx, out, kicks, stop() { clearInterval(timer); out.gain.setTargetAtTime(.0001, ctx.currentTime, .08); setTimeout(() => ctx.close(), 500); } };
  }
  const buttons = [...tour.querySelectorAll("[data-song]")];
  function play(on) {
    if (on && !audio) { audio = song(); audio.ctx.resume(); }
    if (!on && audio) { audio.stop(); audio = null; }
    for (const b of buttons) { b.setAttribute("aria-pressed", String(!!audio)); b.querySelector("span").textContent = audio ? b.dataset.stop : b.dataset.play; }
  }
  for (const b of buttons) b.addEventListener("click", () => play(!audio));
  document.addEventListener("visibilitychange", () => { if (document.hidden) play(false); });

  for (const b of tour.querySelectorAll("[data-film]")) b.addEventListener("click", () => {
    const i = Number(b.closest("[data-part]").dataset.part);
    (own[i] ??= {}).film = b.dataset.film;
    for (const o of b.parentElement.children) o.setAttribute("aria-pressed", String(o === b));
  });
  for (const b of tour.querySelectorAll("[data-water]")) b.addEventListener("click", () => {
    const o = own[Number(b.closest("[data-part]").dataset.part)] ??= {}; o.water = !o.water; b.setAttribute("aria-pressed", String(o.water));
  });
  addEventListener("pointermove", (e) => { if (seen && !calm) { goal[0] = e.clientX / innerWidth * 2 - 1; goal[1] = 1 - e.clientY / innerHeight * 2; } }, { passive: true });

  const minus = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  function choose(name, dt) {  // the film of the main screen: the new one comes over the old one
    if (name !== B) { if (mixed < .5 && name === A) { [A, B] = [B, A]; mixed = 1 - mixed; } else { A = B; B = name; mixed = 0; } }
    if (get(B).at >= 0 || get(B).v.readyState > 1) mixed = Math.min(mixed + dt / .7, 1);
  }
  function draw(t, dt) {
    const pos = place(), target = wanted(pos), ease = calm ? 1 : 1 - Math.exp(-dt * 7);
    where = pos; part = Math.min(Math.floor(pos + .25), PARTS.length - 1);
    for (const n in now) now[n] += (target[n] - now[n]) * ease;
    for (const i of [0, 1]) look[i] += (goal[i] - look[i]) * (1 - Math.exp(-dt * 4));
    const mine = own[part] || {}, tall = canvas.clientWidth / canvas.clientHeight < .95;
    choose(filmOf(part), dt);
    const three = now.left > .004 || (part >= 3 && part <= 4), need = new Set([A, B]); if (three) need.add("barco").add("bruxa");
    for (const name of need) { const f = get(name); f.used = t; if (f.v.paused && !calm) f.v.play().catch(() => {}); upload(f); }
    for (const n in films) if (!need.has(n) && t - films[n].used > .5 && !films[n].v.paused) films[n].v.pause();
    const coming = PARTS[part + 1]; if (coming) get(coming.film);

    // the beat: of the song if it is playing, else a quiet one of its own
    let beat = 0;
    if (audio) { const n = audio.ctx.currentTime; for (const k of audio.kicks) if (k <= n && n - k < 1) beat = Math.max(beat, Math.exp(-(n - k) * 6)); }
    else if (!calm) { const b = (t * 92 / 60 / 2) % 1; beat = Math.exp(-b * 4) * .55; }
    soft += (beat - soft) * (1 - Math.exp(-dt * 16));
    const inSound = Math.max(now.beat, now.around);
    if (audio) {
      const g = inSound > .25 ? .55 : .0001; audio.out.gain.setTargetAtTime(g, audio.ctx.currentTime, .25);
      if (where < 4.4 || where > 7.2) play(false);
    }

    if (touch && !calm) { goal[0] = Math.sin(t * .55) * .8; goal[1] = Math.sin(t * .4) * .4; }  // without a mouse, the scene looks around by itself
    const sway = calm ? 0 : 1, depth = now.relief, eye = [now.ex + look[0] * (.16 + depth * .62) + Math.sin(t * .35) * .05 * sway * (1 + depth * 3), now.ey + look[1] * (.07 + depth * .22) + Math.sin(t * .27) * .025 * sway, now.ez];
    const aim = [now.sx * .25, now.sy * .55, now.sz], straight = unit(minus(aim, eye));
    const turn = now.yaw + look[0] * (now.around * .55 + .05 + now.sky * .18), tilt = now.pitch + look[1] * .04, yaw = Math.atan2(straight[0], -straight[2]) * (1 - now.sky * .7) + turn, pitch = Math.asin(straight[1]) + tilt + now.sky * .13;
    const ahead = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], right = unit(cross(ahead, [0, 1, 0])), up = cross(right, ahead);
    if (audio) {
      const l = audio.ctx.listener, set = (n, v) => { if (l[n]) l[n].setTargetAtTime(v, audio.ctx.currentTime, .05); };
      if (l.forwardX) { set("forwardX", ahead[0]); set("forwardY", ahead[1]); set("forwardZ", ahead[2]); } else if (l.setOrientation) l.setOrientation(...ahead, 0, 1, 0);
    }

    size();
    gl.viewport(0, 0, canvas.width, canvas.height);
    const one = (n, v) => gl.uniform1f(spot(n), v), three3 = (n, v) => gl.uniform3fv(spot(n), v);
    [A, B, "barco", "bruxa"].forEach((n, i) => {
      const f = films[n] || films[B];
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, f.big); gl.activeTexture(gl.TEXTURE4 + i); gl.bindTexture(gl.TEXTURE_2D, f.soft);
    });
    gl.uniform2f(spot("res"), canvas.width, canvas.height);
    gl.uniform2f(spot("off"), tall ? 0 : now.side * .34, tall ? .32 + now.cards * .08 : .20 - Math.abs(now.side) * .14 + now.cards * .08);
    three3("eye", eye); three3("right", right); three3("up", up); three3("ahead", ahead);
    const sw = now.sw * (1 + now.beat * soft * .035);
    three3("at", [now.sx, now.sy, now.sz, -2.35, now.sy - .02, -2.35, 1.98, now.sy + .10, -2.45]);
    three3("half_", [sw, sw * 9 / 16, now.turn, .98, .42, -.62, .46, .82, .55]);
    three3("shown", [now.main, now.left, now.right]);
    three3("spk", SPOTS.flat());
    one("time", clock); one("zoom", now.zoom * (tall ? .76 + .24 * Math.min(now.left + now.cards + now.around, 1) : 1)); one("cross_", mixed * mixed * (3 - 2 * mixed)); one("beat", soft * Math.max(now.beat, now.around * .6));
    one("water", Math.max(now.water, mine.water ? 1 : 0)); one("travel", now.travel + (calm ? 0 : clock * .35 * now.corridor));
    for (const n of ["glow", "wide", "melt", "bezel", "ground", "relief", "scan", "cards", "born", "around", "corridor", "sky", "dim"]) one(n, now[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!started && get(B).at >= 0) { started = true; tour.classList.add("alive"); }
  }
  function tick(ms) {
    requestAnimationFrame(tick);
    if (!seen || document.hidden) { last = ms; return; }
    const gone = ms - last, dt = Math.min(gone / 1000, .1); last = ms;
    if (!calm) clock += dt;
    // a slower graphics card gets fewer points, never a page that stutters
    if (gone < 250) pace += (dt * 1000 - pace) * .04;  // longer than that, it is the browser resting the page
    if (pace > 27 && quality > .42) { quality *= .85; pace = 18; } else if (pace < 12 && quality < 1) { quality = Math.min(quality * 1.02, 1); }
    draw(ms / 1000, dt);
  }
  new IntersectionObserver((all) => { seen = all[0].isIntersecting; if (!seen) { for (const n in films) films[n].v.pause(); if (audio) play(false); } }, { rootMargin: "25% 0px" }).observe(tour);
  canvas.addEventListener("webglcontextlost", () => { tour.classList.remove("alive"); tour.classList.add("flat"); seen = false; });
  requestAnimationFrame(tick);
})();
