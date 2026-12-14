// The room of the first page: the film on a curved screen, and everything around lit by it alone.
// Drawn exactly over the .screen box of the page. The app does much more than this, on the headset.
(() => {
  const film = document.getElementById("film"), poster = document.getElementById("poster"), canvas = document.getElementById("room");
  const stage = document.getElementById("stage"), stop = document.getElementById("stop");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const name = () => { stop.textContent = film.paused ? stop.dataset.play : stop.dataset.stop; };
  stop.addEventListener("click", () => (film.paused ? film.play() : film.pause()));
  film.addEventListener("play", name);
  film.addEventListener("pause", name);
  // It plays from the start. Where the browser does not let it (saving battery), the first touch does.
  const start = () => film.play().catch(() => addEventListener("pointerdown", (e) => { if (e.target !== stop) film.play().catch(() => {}); }, { once: true }));
  start();
  name();

  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;  // the picture and the film of the page stay as they are

  // Metres, with the eyes at 0. Whoever looks from the side sees the room move behind the screen.
  const common = `#version 300 es
precision highp float;
uniform sampler2D film, light;
uniform vec2 middle, page; uniform float metre; uniform vec3 eye;
out vec4 color;
const float FAR = 2.4, WIDE = 3.2, HIGH = 1.8, ROUND = 3.4, FLOOR = -1.12, WALL = -4.6;
vec3 way(vec2 at) { return normalize(vec3((at - middle) * metre, -FAR) - eye); }
// Where a ray touches the screen: 0..1 from the left and from the top; z: whether it does.
vec3 touch(vec3 o, vec3 d) {
  float oz = o.z + FAR - ROUND, a = d.x * d.x + d.z * d.z, b = o.x * d.x + oz * d.z, c = o.x * o.x + oz * oz - ROUND * ROUND, r = b * b - a * c;
  if (r < 0.) return vec3(0);
  float t = (-b + sqrt(r)) / a;
  vec3 p = o + d * t;
  vec2 uv = vec2(atan(p.x, -(p.z + FAR - ROUND)) * ROUND / WIDE + .5, .5 - p.y / HIGH);
  return vec3(uv, t > 0. && p.z < 0. ? 1. : 0.);
}
float soft(vec2 uv, float by) { vec2 e = smoothstep(vec2(0), vec2(by * HIGH / WIDE, by), min(uv, 1. - uv)); return e.x * e.y; }
vec3 linear(vec3 c) { return c * c * (c * .35 + .65); }
`;
  const roomText = common + `
void main() {
  vec3 d = way(gl_FragCoord.xy), sum = vec3(0);
  float down = d.y < 0. ? (FLOOR - eye.y) / d.y : 1e9, back = (WALL - eye.z) / d.z;
  bool ground = down < back;
  vec3 p = eye + d * min(down, back);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 8; x++) {
    vec2 uv = (vec2(x, y) + .5) / vec2(8, 4);
    float turn = (uv.x - .5) * WIDE / ROUND;
    vec3 q = vec3(ROUND * sin(turn), (.5 - uv.y) * HIGH, -FAR + ROUND * (1. - cos(turn))), v = q - p;
    float r = dot(v, v);
    vec3 c = linear(textureLod(film, uv, 7.).rgb);
    c = max(mix(vec3(dot(c, vec3(.3, .5, .2))), c, 1.5), 0.);
    sum += ground ? c * max(v.y, 0.) / (r * sqrt(r) + .12) * .55 : c * (.16 / (dot(v.xy, v.xy) + .10) + .5 / (dot(v.xy, v.xy) + 1.6));
  }
  color = vec4(sqrt(clamp(sum / 32. * 2.3, 0., 1.)), 1);
}`;
  const sceneText = common + `
void main() {
  vec3 d = way(gl_FragCoord.xy), c = texture(light, gl_FragCoord.xy / page).rgb;
  c *= c;
  if (d.y < 0.) {
    float t = (FLOOR - eye.y) / d.y;
    vec3 p = eye + d * t;
    if (p.z > WALL) {  // a polished floor: the screen again, softer the further it is from it
      vec3 up = vec3(d.x, -d.y, d.z), hit = touch(p, up);
      float far = length(p - vec3(0, FLOOR, -FAR)), shine = .10 + .55 * pow(1. - clamp(-d.y, 0., 1.), 4.);
      vec3 mirror = vec3(0);
      for (int i = 0; i < 6; i++) {
        vec2 off = vec2(float(i % 3) - 1., float(i / 3) - .5) * .045;
        mirror += linear(textureLod(film, clamp(hit.xy + off, 0., 1.), 4.4).rgb) * soft(hit.xy + off, .3);
      }
      c += mirror / 6. * hit.z * shine * smoothstep(3.6, .6, far);
    }
  }
  vec3 on = touch(eye, d);
  if (on.z > 0. && all(greaterThan(on.xy, vec2(0))) && all(lessThan(on.xy, vec2(1)))) c = mix(c, linear(texture(film, on.xy).rgb), soft(on.xy, .13));
  c += vec3(.0035, .003, .0075);
  c *= smoothstep(0., .34, gl_FragCoord.y / page.y) * .93 + .07;   // the page goes on below, in the dark
  c = pow(c, vec3(.4545));
  c = mix(vec3(.043, .039, .071), c, smoothstep(0., .12, gl_FragCoord.y / page.y));
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  color = vec4(c + (grain - .5) / 255., 1);
}`;
  function program(text) {
    const made = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0, 1); }"], [gl.FRAGMENT_SHADER, text]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    return made;
  }
  function texture(filter) {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    return made;
  }
  let room, scene;
  try { room = program(roomText); scene = program(sceneText); } catch (problem) { console.error(problem); return; }
  // The film goes through a canvas of 1024 x 512, so that its smaller copies end in 8 x 4 patches of light.
  const small = document.createElement("canvas"), pen = small.getContext("2d");
  small.width = 1024; small.height = 512;
  const picture = texture(gl.LINEAR_MIPMAP_LINEAR), light = texture(gl.LINEAR), target = gl.createFramebuffer();
  const CALM = 6;  // the light has no detail: drawn this many times smaller
  let wide = 0, high = 0, fresh = true, seen = true, last = 0, eye = [0, 0], goal = [0, 0];

  function size() {
    const dots = Math.min(devicePixelRatio || 1, 1.5);
    wide = Math.round(stage.clientWidth * dots); high = Math.round(stage.clientHeight * dots);
    canvas.width = wide; canvas.height = high;
    gl.bindTexture(gl.TEXTURE_2D, light);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, Math.ceil(wide / CALM), Math.ceil(high / CALM), 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, light, 0);
    fresh = true;
  }
  function pass(one, into, w, h, scale) {
    const all = stage.getBoundingClientRect(), box = document.getElementById("screen").getBoundingClientRect(), dots = w / all.width;
    const set = (what, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(one, what), ...v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, into);
    gl.viewport(0, 0, w, h);
    gl.useProgram(one);
    set("middle", (box.left + box.width / 2 - all.left) * dots, (all.bottom - box.top - box.height / 2) * dots);
    set("page", w, h);
    set("metre", 1.8 / (box.height * dots));
    set("eye", eye[0], eye[1], 0);
    gl.uniform1i(gl.getUniformLocation(one, "film"), 0);
    gl.uniform1i(gl.getUniformLocation(one, "light"), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw() {
    const from = film.readyState > 1 ? film : poster.complete && poster.naturalWidth ? poster : null;
    if (!from) return false;
    pen.drawImage(from, 0, 0, small.width, small.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, small);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, null);
    pass(room, target, Math.ceil(wide / CALM), Math.ceil(high / CALM));
    gl.bindTexture(gl.TEXTURE_2D, light);
    pass(scene, null, wide, high);
    gl.activeTexture(gl.TEXTURE0);
    stage.classList.add("lit");
    return true;
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (!seen || now - last < 30) return;
    const moving = !film.paused || Math.abs(goal[0] - eye[0]) + Math.abs(goal[1] - eye[1]) > .002;
    if (!moving && !fresh) return;
    const step = Math.min((now - last) / 400, 1), sway = film.paused ? 0 : Math.sin(now / 5200) * .12;
    eye[0] += (goal[0] + sway - eye[0]) * step;
    eye[1] += (goal[1] - eye[1]) * step;
    last = now;
    if (draw()) fresh = false;
  }
  if (!calm) addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") goal = [(e.clientX / innerWidth - .5) * .9, (.5 - e.clientY / innerHeight) * .3]; });
  film.addEventListener("loadeddata", () => { fresh = true; });
  poster.addEventListener("load", () => { fresh = true; });
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver((all) => { seen = all[0].isIntersecting; }).observe(stage);
  size();
  requestAnimationFrame(tick);
})();
