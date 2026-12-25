// The page: the room of the screen mode, the panel of the VR mode, and what to do with them.
import { room, GLOWS, SCENES, SHAPES } from "./sala.js";
import { sound } from "./som.js";

const one = (q, e = document) => e.querySelector(q), all = (q, e = document) => [...e.querySelectorAll(q)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const main = one("main"), files = main.dataset.casa, films = main.dataset.filmes, pt = document.documentElement.lang.startsWith("pt"), names = main.dataset.janelas.split("|");
const tall = matchMedia("(max-width: 820px), (max-aspect-ratio: 1)"), keep = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
let moving = keep.get("move") ? keep.get("move") === "1" : !matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- what goes on by itself: little plays that any touch ends ----
const play = { now: null, start(g) { this.stop(); this.now = g; }, stop() { this.now?.return?.(); this.now = null; for (const h of all(".mao")) h.classList.remove("vista", "aperta"); }, step(dt) { if (this.now && this.now.next(dt).done) { this.now = null; for (const h of all(".mao")) h.classList.remove("vista", "aperta"); } } };
function* wait(t) { while (t > 0) t -= yield; }
function* along(t, f) { let at = 0; f(0); while (at < t) { at += yield; const k = Math.min(at / t, 1); f(k * k * (3 - 2 * k)); } }
const hand = (el, x, y, press) => { el.classList.add("vista"); el.classList.toggle("aperta", !!press); el.style.transform = `translate(${x}px, ${y}px)`; };

// ---- the room ----
const canvas = one("#sala"), stage = one(".palco"), r = canvas && room(canvas, films), song = sound(files, 34.28570833333333), mine = one("#mao");
const SITE = { HALO: 1.0, REACH: .95, TINT: .85, BORDER: .035, AMBIENT: .8, SPREAD: .45, FOLLOW: .9, ADAPT: .75, DARKNESS: .6, OPEN: 0, MIXED: 0 };
const now = { scene: "", light: 2, dark: .45, film: "lareira", deep: .75, place: 1, dance: 2, many: 3, shape: 0, layout: 0, hour: 0 };
let W = 1, H = 1, grabbed = null, dragged = null, touched = false, mouse = [.5, .5];

const only = s => { r.screens.forEach((v, i) => { v.windows = null; Object.assign(v.to, i ? { on: 0 } : { yaw: 0, pitch: 0, far: 2.6, wide: 2.6, shape: 16 / 9, curve: .35, on: 1, ...s }); }); };
const SCENES_OF = {
  abre() { only({}); r.film("ilha"); r.glow = SITE; r.want.seen = .75; r.want.deep = .35; r.want.wiggle = .35; },
  luz() { only({ wide: 2.4 }); r.film(now.film); r.glow = GLOWS[now.light]; r.want.bright = now.light !== 0 ? .8 : now.film === "lareira" ? .85 : .34; r.want.seen = .08 + now.dark * 1.2; r.want.deep = 0; },
  fundo() { only({ wide: 2.9, curve: 0 }); r.film("passaro"); r.glow = { ...SITE, HALO: .7 }; r.want.seen = .35; r.want.deep = now.deep * 1.5; r.want.wiggle = 1; },
  som() { only({ wide: 2.0, far: 2.5 }); r.film("bruxa"); r.glow = SITE; r.want.seen = .55; r.want.deep = .3; },
  musica() { only({ wide: 2.4 }); r.film("saffron"); r.glow = { ...GLOWS[3], AMBIENT: 1.2 }; r.want.bright = .8; r.want.seen = .5; r.want.deep = 0; },
  telas() { r.film("barco"); r.glow = { ...SITE, HALO: .55, AMBIENT: .35, BORDER: 0 }; r.want.seen = .8; r.want.deep = 0; lay(); },
  dia() { HOURS[now.hour](); },
};
const HOURS = [
  () => { r.film("ilha"); r.glow = { ...SITE, HALO: .3, AMBIENT: .15, BORDER: 0 }; r.want.seen = 1.5; r.want.deep = 0; now.many = 3; now.layout = 0; lay([0, 0, 0]); },
  () => { only({ wide: 3.7, shape: 64 / 27, curve: .9, far: 2.3 }); r.film("passaro"); r.glow = SITE; r.want.seen = .5; r.want.deep = .5; },
  () => { only({ wide: 3.0, pitch: .62, far: 2.6 }); r.film("lareira"); r.glow = GLOWS[3]; r.want.bright = .8; r.want.seen = .10; r.want.pitch = .56; r.want.deep = .3; },
  () => { only({ wide: .6, far: 1.5, pitch: -.2, yaw: -.25 }); r.film("barco"); r.glow = SITE; r.want.seen = .02; },
];
function set(name) {
  if (name === now.scene) return;
  now.scene = name; play.stop(); Object.assign(r.want, { yaw: 0, pitch: 0, wiggle: 0, bright: 1, deep: 0 }); r.dance = name === "musica" ? now.dance : 0;
  SCENES_OF[name](); fit(false);
  if (moving && PLAYS[name] && !touched) play.start(PLAYS[name]());
}

// ---- windows on the screens ----
const paint = kind => { // drawn here: a picture of each window
  const c = document.createElement("canvas"), g = c.getContext("2d"), [w, h] = kind === 3 ? [620, 400] : kind === 4 ? [900, 548] : [860, 600]; c.width = w; c.height = h;
  const font = (s, b = 500, i = "") => g.font = `${i} ${b} ${s}px "Exo 2", sans-serif`, box = (x, y, a, b, k, q = 10) => { g.fillStyle = k; g.beginPath(); g.roundRect(x, y, a, b, q); g.fill(); }, say = (t, x, y, k = "#fff") => { g.fillStyle = k; g.fillText(t, x, y); };
  const light = kind < 2, bar = 42; box(0, 0, w, h, light ? "#f7f4ee" : "#17142a", 0); box(0, 0, w, bar, light ? "#e6e0d6" : "#241f3d", 0); font(19, 700); say(names[kind], 18, 28, light ? "#3a3450" : "#e8e2ff");
  g.strokeStyle = light ? "#5a5470" : "#b9b0dc"; g.lineWidth = 2; g.beginPath(); g.moveTo(w - 28, 15); g.lineTo(w - 16, 27); g.moveTo(w - 16, 15); g.lineTo(w - 28, 27); g.moveTo(w - 66, 21); g.lineTo(w - 54, 21); g.stroke();
  if (kind === 0) { const sky = g.createLinearGradient(0, bar, 0, 330); sky.addColorStop(0, "#3b2a7a"); sky.addColorStop(.6, "#e2688a"); sky.addColorStop(1, "#ffc48a"); g.fillStyle = sky; g.fillRect(0, bar, w, 288); g.fillStyle = "#fff3d8"; g.beginPath(); g.arc(610, 236, 44, 0, 7); g.fill();
    for (const [k, y, a] of [["#7a3a78", 260, 0], ["#4a2566", 285, 2], ["#2a1748", 310, 4]]) { g.fillStyle = k; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= w; x += 20) g.lineTo(x, y - 34 * Math.sin(x / 110 + a) - 14 * Math.sin(x / 37 + a)); g.lineTo(w, 330); g.fill(); }
    font(44, 800, "italic"); say(pt ? "Trilhas para o fim de semana" : "Trails for the weekend", 34, 392, "#1d1730"); font(22); say(pt ? "Três caminhos curtos, com vista e sem pressa." : "Three short walks, good views, no hurry.", 34, 430, "#544c6e"); for (let i = 0; i < 3; i++) box(34 + i * 268, 458, 252, 116, ["#d9e6ff", "#ffe2cf", "#dff3dc"][i], 14); }
  if (kind === 1) { font(34, 800, "italic"); say(pt ? "Lista de hoje" : "Today", 34, 100, "#1d1730"); font(24); (pt ? ["Mandar o orçamento", "Revisar as fotos da viagem", "Ligar para a Bia às 15h", "Comprar café", "Escolher o filme de hoje"] : ["Send the quote", "Go through the trip photos", "Call Bia at 3 pm", "Buy coffee", "Pick tonight's film"]).forEach((t, i) => { box(36, 134 + i * 62, 30, 30, i < 2 ? "#6a4dff" : "#d9d2c6", 8); if (i < 2) { g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(43, 149 + i * 62); g.lineTo(49, 156 + i * 62); g.lineTo(60, 142 + i * 62); g.stroke(); } say(t, 84, 158 + i * 62, i < 2 ? "#9a93a8" : "#2b2540"); }); }
  if (kind === 2) { [["Ana", pt ? "vamos ver o filme às 22h?" : "film at 10 tonight?"], ["Leo", pt ? "bora, eu levo a pipoca" : "I'm in, bringing popcorn"], ["Bia", pt ? "vocês moram em cidades diferentes" : "you live in different cities"], ["Leo", pt ? "cada um com a sua, então" : "one bowl each, then"]].forEach(([a, t], i) => { const y = 74 + i * 112, k = ["#ff7a59", "#46c2ff", "#c08bff", "#46c2ff"][i]; g.fillStyle = k; g.beginPath(); g.arc(60, y + 34, 28, 0, 7); g.fill(); font(26, 700); say(a[0], 51, y + 43, "#120d20"); font(21, 700); say(a, 108, y + 22, k); font(24); say(t, 108, y + 56, "#eae5fb"); }); box(30, h - 72, w - 60, 48, "#2c2648", 14); font(21); say(pt ? "Escrever mensagem" : "Write a message", 52, h - 41, "#9d94c0"); }
  if (kind === 3) { const k = g.createLinearGradient(30, 70, 290, 330); k.addColorStop(0, "#ff5fa2"); k.addColorStop(1, "#5a3dff"); box(34, 78, 230, 230, k, 20); g.fillStyle = "#fff"; g.beginPath(); g.arc(149, 193, 42, 0, 7); g.fill(); g.fillStyle = "#17142a"; g.beginPath(); g.moveTo(138, 172); g.lineTo(170, 193); g.lineTo(138, 214); g.fill(); font(31, 800, "italic"); say("Quarto Aceso", 296, 150); font(21); say("After Display", 296, 184, "#b9b0dc"); box(296, 236, 288, 8, "#3a335c", 4); box(296, 236, 120, 8, "#ff5fa2", 4); for (let i = 0; i < 34; i++) { const b = 8 + 34 * Math.abs(Math.sin(i * 1.9) * Math.sin(i * .37)); box(34 + i * 16.300, 366 - b / 2, 8, b, "#5b4fa0", 3); } }
  return c; };
let made = null;
const windows = () => made ||= [0, 1, 2, 3].map(k => { const c = paint(k); return { t: r.picture(c), w: c.width, h: c.height, on: k === 0 ? 1 : k === 3 ? 0 : 2, x: [.5, .60, .5, .28][k], y: [.47, .5, .48, .70][k] }; }).concat({ t: "film", w: 1160, h: 652, on: 0, x: .54, y: .44 });
const wallpaper = () => { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 640; c.height = 360; const k = g.createLinearGradient(0, 0, 640, 360); k.addColorStop(0, "#2b1a5e"); k.addColorStop(.55, "#6a2f7c"); k.addColorStop(1, "#d8625c"); g.fillStyle = k; g.fillRect(0, 0, 640, 360); for (const [x, y, s, a] of [[500, 40, 260, .18], [120, 330, 300, .16], [330, 200, 160, .08]]) { const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgb(255 190 140 / ${a})`); q.addColorStop(1, "rgb(255 190 140 / 0)"); g.fillStyle = q; g.fillRect(0, 0, 640, 360); } return c; };
const space = s => s.to.shape >= 1 ? [1080 * s.to.shape, 1080] : [1080, 1080 / s.to.shape];
const placed = (o, s) => { const [w, h] = space(s), k = Math.min(1.42, w * .94 / o.w, h * .9 / o.h), a = o.w * k / w, b = o.h * k / h; return { t: o.t, x: clamp(o.x, a / 2 + .01, .99 - a / 2) - a / 2, y: clamp(o.y, b / 2 + .01, .97 - b / 2) - b / 2, w: a, h: b, round: 14, alpha: 1, part: [0, 0, 1, 1] }; };
function lay(shapes) {
  if (!made) { windows(); r.wallpaper = wallpaper(); }
  const n = now.many, kinds = shapes || (n === 1 ? [now.shape] : n === 2 ? [now.shape, 0] : [now.shape, now.layout === 0 && !now.shape ? 3 : 0, 0]), shape = i => [16 / 9, 64 / 27, 1, 9 / 16][kinds[i]];
  const deg = Math.PI / 180, high = i => shape(i) >= 1.5 ? 1.02 : shape(i) === 1 ? 1.25 : 1.6, far = 3.6, half = i => Math.atan(high(i) * shape(i) / 2 / far), gap = 2.4 * deg, up = now.layout === 2 ? .60 : 0;
  r.screens.forEach((s, i) => { const on = i < n; s.windows = () => made.filter(o => o.on === i || (o.on >= n && i === 0)).map(o => placed(o, s)); let yaw = 0, pitch = up;
    if (now.layout === 1) { if (i === 1) pitch = up + Math.atan(1.10 / far); if (i === 2) yaw = half(0) + gap + half(2); } else { if (i === 1) yaw = -(half(0) + gap + half(1)); if (i === 2) yaw = half(0) + gap + half(2); if (n === 2 && i === 1) yaw = half(0) + gap + half(1); }
    Object.assign(s.to, { yaw, pitch, far, shape: shape(i), wide: high(i) * shape(i), curve: .15, on: on ? 1 : 0 }); });
  if (now.layout === 1 && n === 3) for (const s of r.screens) s.to.yaw -= half(2) * .8;
  const on = r.screens.slice(0, n), side = (s, k) => Math.tan(s.to.yaw + k * Math.atan(s.to.wide / 2 / far)); now.span = [Math.min(...on.map(s => side(s, -1))), Math.max(...on.map(s => side(s, 1)))];
  r.want.pitch = now.layout === 2 ? .54 : now.layout === 1 ? .16 : 0; fit(false);
}

// ---- how the picture fits the page ----
function fit(size = true) {
  if (!r) return;
  if (size) { W = stage.clientWidth; H = stage.clientHeight; const dense = Math.min(devicePixelRatio || 1, tall.matches ? 2 : 1.5); r.fit(W, H, Math.min(dense, 2000 / W)); }
  const wide = now.scene === "telas" || (now.scene === "dia" && now.hour === 0), small = tall.matches;
  r.want.up = small ? -.10 : 0;
  if (!wide) { r.want.aside = small ? 0 : .30; r.want.zoom = small ? .98 : clamp(W / H * .57, .60, 1.02); return; }
  // several screens: all of them between the words and the edge of the page
  const [lo, hi] = now.span, L = small ? -.94 : Math.max(2 * 540 / W - 1, -.35), R = .96, base = Math.max(.6, .6 * H / W), tx = Math.max((hi - lo) / (R - L), .62 * W / H, now.layout === 1 ? .72 * W / H : 0);
  r.want.zoom = base / (tx * H / W); r.want.aside = (L + R) / 2 - (lo + hi) / 2 / tx;
}

// ---- the plays ----
function* swing(points, press = true) { const s = r.screens[0]; yield* wait(1.2); const from = r.project(r.ray(W / 2 + r.want.aside * W / 2, H / 2)) || [W / 2, H / 2];
  try { yield* along(.7, k => { const c = middle(s); hand(mine, c[0] + (1 - k) * 60, c[1] + (1 - k) * 120 + 30, false); }); s.held = press; let yaw = s.to.yaw, pitch = s.to.pitch, far = s.to.far;
    for (const [a, b, c, t] of points) { const y = yaw, p = pitch, f = far; yield* along(t, k => { s.to.yaw = yaw = y + (a - y) * k; s.to.pitch = pitch = p + (b - p) * k; s.to.far = far = f + (c - f) * k; const m = middle(s); hand(mine, m[0], m[1] + 30, true); }); yield* wait(.35); }
    s.held = false; yield* wait(.3); } finally { s.held = false; } }
const middle = s => { const c = Math.cos(s.pitch); return r.project([Math.sin(s.yaw) * c * s.far, Math.sin(s.pitch) * s.far, -Math.cos(s.yaw) * c * s.far]) || [W / 2, H / 2]; };
const PLAYS = {
  *abre() { while (true) { yield* swing([[.34, .10, 2.6, 1.4], [-.16, -.04, 2.0, 1.7], [0, 0, 2.6, 1.3]]); yield* wait(3.5); } },
  *som() { yield* swing([[.62, .02, 2.5, 2.2], [-.42, .02, 2.5, 2.8], [0, 0, 2.5, 1.6]]); },
  *telas() { yield* wait(1.6); const o = made[4], at = () => { const s = r.screens[o.on], c = r.corners(s); if (!c.every(Boolean)) return null; const p = placed(o, s), u = p.x + p.w / 2, v = p.y + .03; const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return mix(mix(c[0], c[1], u), mix(c[3], c[2], u), v); };
    const show = press => { const p = at(); if (p) hand(mine, ...p, press); };
    yield* along(.6, () => show(false)); yield* along(1.0, k => { o.x = .54 + k * .46; show(true); }); o.on = 2; yield* along(1.0, k => { o.x = k * .5; show(true); }); yield* wait(1.6); yield* along(1.0, k => { o.x = .5 - k * .5; show(true); }); o.on = 0; yield* along(1.0, k => { o.x = 1 - k * .46; show(true); }); yield* wait(.3); },
};

// ---- the hand of the visitor ----
const at = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
const over = (x, y) => { const h = r.hit(x, y); if (!h) return null; if (h.s.windows) { const list = made.filter(o => o.on === h.i || (o.on >= now.many && h.i === 0)); for (let k = list.length; k--;) { const p = placed(list[k], h.s), v = 1 - h.v; if (h.u >= p.x && h.u <= p.x + p.w && v >= p.y && v <= p.y + p.h) return { ...h, window: list[k], du: h.u - p.x - p.w / 2, dv: v - p.y - p.h / 2 }; } } return h; };
const angles = d => { const n = Math.hypot(...d); return [Math.atan2(d[0], -d[2]), Math.asin(d[1] / n)]; };
if (r) {
  canvas.addEventListener("touchstart", e => { const [x, y] = at(e.touches[0]); if (e.touches.length === 1 && r.hit(x, y)) e.preventDefault(); }, { passive: false });
  canvas.addEventListener("pointerdown", e => { if (e.button) return; const [x, y] = at(e), h = over(x, y); touched = true; play.stop(); try { canvas.setPointerCapture(e.pointerId); } catch { }
    if (h?.window) { dragged = h; const i = made.indexOf(h.window); if (h.window.on >= now.many) h.window.on = 0; made.push(...made.splice(i, 1)); } else if (h) { const [a, b] = angles(r.ray(x, y)); grabbed = { s: h.s, yaw: h.s.to.yaw - a, pitch: h.s.to.pitch - b }; h.s.held = true; } else grabbed = { look: true, x, y, yaw: r.want.yaw, pitch: r.want.pitch };
    canvas.classList.add("pega"); });
  canvas.addEventListener("pointermove", e => { const [x, y] = at(e); mouse = [x / W, y / H];
    if (dragged) { const h = r.hit(x, y); if (h) { dragged.window.on = h.i; dragged.window.x = h.u - dragged.du; dragged.window.y = 1 - h.v - dragged.dv; } }
    else if (grabbed?.look) { r.want.yaw = clamp(grabbed.yaw - (x - grabbed.x) * .0016, -1.1, 1.1); r.want.pitch = clamp(grabbed.pitch + (y - grabbed.y) * .0012, -.5, .7); }
    else if (grabbed) { const [a, b] = angles(r.ray(x, y)); grabbed.s.to.yaw = clamp(a + grabbed.yaw, -1.7, 1.7); grabbed.s.to.pitch = clamp(b + grabbed.pitch, -.55, .9); }
    else canvas.classList.toggle("anda", !r.hit(x, y)); });
  const drop = () => { if (grabbed?.s) grabbed.s.held = false; grabbed = dragged = null; canvas.classList.remove("pega"); };
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", drop);
  canvas.addEventListener("wheel", e => { if (!grabbed?.s) return; e.preventDefault(); grabbed.s.to.far = clamp(grabbed.s.to.far * (1 + e.deltaY * .0008), 1.3, 3.6); }, { passive: false });
} else { stage.style.cssText = `background: #1a0f18 url(${films}cartao.jpg) center / cover`; canvas.hidden = true; }

// ---- the buttons ----
const chosen = { luz: v => { now.light = +v; }, filme: v => { now.film = v; }, lugar: v => { now.place = +v; song.scene(SCENES[now.place]); if (!song.on) sing(true); }, danca: v => { now.dance = +v; r.dance = now.scene === "musica" ? now.dance : 0; }, quantas: v => { now.many = +v + 1; }, formato: v => { now.shape = +v; }, arruma: v => { now.layout = +v; },
  hora: v => { now.hour = +v; all("[data-hora]").forEach((p, i) => p.hidden = i !== now.hour); one("#vai").hidden = now.hour !== 3; Object.assign(r.want, { yaw: 0, pitch: 0, bright: 1, wiggle: 0 }); } };
for (const g of all("[data-escolha]")) g.addEventListener("click", e => { const b = e.target.closest("button"); if (!b || !r) return; for (const o of all("button", g)) o.setAttribute("aria-pressed", o === b); touched = true; play.stop(); chosen[g.dataset.escolha](b.value); if (["luz", "filme", "quantas", "formato", "arruma", "hora"].includes(g.dataset.escolha) && now.scene) { SCENES_OF[now.scene](); fit(false); } });
for (const i of all("[data-regua]")) i.addEventListener("input", () => { const v = i.value / 100; if (!r) return; if (i.dataset.regua === "quarto") { now.dark = v; r.want.seen = .08 + v * 1.2; } if (i.dataset.regua === "fundo") { now.deep = v; r.want.deep = v * 1.5; } });
one("#mapa").addEventListener("click", e => { const b = e.currentTarget, on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); b.textContent = on ? b.dataset.desliga : b.dataset.liga; if (r) r.want.map = on ? 1 : 0; });
async function sing(on) { for (const b of all("[data-som]")) { b.setAttribute("aria-pressed", on); one("span", b).textContent = on ? b.dataset.desliga : b.dataset.liga; } song.scene(SCENES[now.place]); try { await song.play(on); } catch (e) { console.error(e); } }
for (const b of all("[data-som]")) b.addEventListener("click", () => sing(!song.on));
const move = one("#move"), tell = () => { move.textContent = moving ? move.dataset.para : move.dataset.liga; document.body.classList.toggle("parado", !moving); if (!r) return; moving ? r.video.play().catch(() => { }) : r.video.pause(); if (!moving) play.stop(); };
move.addEventListener("click", () => { moving = !moving; keep.set("move", moving ? "1" : "0"); touched = false; tell(); if (moving && r && PLAYS[now.scene]) play.start(PLAYS[now.scene]()); });

// ---- the VR mode: the panel itself ----
const world = one("#vr"), pane = one("#painel"), hint = one("#dica"), note = one("#recado"), theirs = one("#mao2"), tasks = all(".missoes button");
const fala = one("#vr .fala"); let aside = 0, vr = null, opening = false, PW = 1, PH = 1, press = false, quiet = 0, said = 0;
const look = () => { const s = vr.state(); s[5] > 0 && s[3] < 1 && s[7] < 0 ? vr.look(s[0] > .5 ? .16 : .19, s[11] >= 0 ? -.36 : -.24) : s[4] > 0 ? vr.look(0, -.03) : vr.look(0, -.13); };
function fitVr() { PW = pane.clientWidth; PH = pane.clientHeight; const d = Math.min(Math.min(devicePixelRatio || 1, 2) * 1.2, 2200 / PW); vr.size(PW, PH, Math.round(PW * d), Math.round(PH * d), aside = tall.matches ? 0 : (fala.offsetLeft + fala.offsetWidth) / PW); }
async function openVr() { opening = true; try { const { open } = await import("./painel.js"); vr = await open(pane, files + "painel/", pt, { say: t => { note.textContent = t; note.classList.add("vista"); said = 3; } }); fitVr(); hint.textContent = hint.dataset.pronto; vr.look(0, -.13); vr.key("U"); }
  catch (e) { console.warn(e); pane.hidden = true; hint.hidden = true; one(".sem").hidden = false; } }
const spot = (w, a, b) => vr.where(w, a, b);
function* go(w, a, b, t = .8) { let from = theirs.at || [PW * .7, PH * .85]; yield* along(t, k => { const p = spot(w, a, b); if (!p) return; const x = from[0] + (p[0] - from[0]) * k, y = from[1] + (p[1] - from[1]) * k; theirs.at = [x, y]; hand(theirs, x, y, false); vr.hand(x, y, false); }); }
function* click(w, a, b) { yield* go(w, a, b); const [x, y] = theirs.at; hand(theirs, x, y, true); vr.hand(x, y, true); yield* wait(.14); vr.hand(x, y, false); hand(theirs, x, y, false); yield* wait(.4); }
const S = i => vr.state()[i];
function* carryTo(w, a, b, t = 1.1) { let [x, y] = theirs.at; const p = spot(w, a, b), c = x, d = y; vr.hand(x, y, true); hand(theirs, x, y, true); yield* wait(.15); if (p) yield* along(t, k => { x = c + (p[0] - c) * k; y = d + (p[1] - d) * k; theirs.at = [x, y]; hand(theirs, x, y, true); vr.hand(x, y, true); }); yield* wait(.2); vr.hand(x, y, false); hand(theirs, x, y, false); yield* wait(.3); }
function* arm() { if (S(3)) { vr.key("M"); yield* wait(.4); } if (S(0) < .5) { vr.key("U"); yield* wait(.9); } }
function* oneScreen() { if (S(4) < 1) { yield* arm(); yield* click("wrist", .692, .631); yield* click("wrist", .575, .211); if (S(4) < 1) vr.key("1"); yield* wait(.8); } }
function* onArm() { if (S(5) > 0) return; yield* oneScreen(); yield* go("pc0", .5, .45); let [x, y] = theirs.at; vr.hand(x, y, true); hand(theirs, x, y, true); yield* wait(.2); const w = PW * (1 + aside) / 2 + PH * .11, h = PH * .75, a = x, b = y; yield* along(1.6, k => { x = a + (w - a) * k; y = b + (h - b) * k; theirs.at = [x, y]; hand(theirs, x, y, true); vr.hand(x, y, true); }); yield* wait(.5); vr.hand(x, y, false); hand(theirs, x, y, false); yield* wait(.3); if (S(5) < 1) vr.key("E"); vr.key("u"); yield* wait(1); }
const SHOWS = [
  function* () { if (S(0) > .5) { vr.key("u"); yield* wait(.8); } vr.key("U"); yield* wait(1.2); },
  null,  // building the panel has a guide of its own
  oneScreen, onArm,
  function* () { yield* onArm(); if (S(11) < 0) vr.key("X"); yield* wait(1.2); },
  function* () { if (S(0) > .5) { vr.key("u"); yield* wait(.5); } vr.key("c"); yield* wait(3); },
];
const DONE = [s => s[0] > .9, s => s[24] > 0 && s[24] !== 11 && !s[22], s => s[4] > 0, s => s[5] > 0, s => s[11] >= 0 || s[13] > 0, s => s[9] === 2];

// ---- the guide of the panel: it says what to touch, one thing at a time, and lends a hand to whoever stops ----
const guide = one("#guia"), ring = one("i", guide), words = one("p", guide), dots = one("span", guide), LINES = guide.dataset.linhas.split("|");
const led = { on: false, had: null, step: -1, idle: 0, mine: false, over: 0, tries: 0 };
function lead(on) { led.on = on; led.had = null; led.step = -1; led.idle = led.over = led.tries = 0; led.mine = false; guide.classList.remove("vista"); if (on) { vr.key("0"); setTimeout(() => led.on && vr.key("U"), 500); } }
const pieces = (s, kind) => Object.keys(s).filter(n => n.startsWith(kind));
// What is next comes from how the panel is now: whoever does it in another order, or by themselves, is never sent back.
function next(all, s) {
  if (!s[22]) return all.customize ? [0, "customize", 1] : all["tab.settings"] ? [0, "tab.settings", 1] : null;
  const on = pieces(all, "kind:").filter(n => all[n][4] === 1); if (!on.length) return null; led.had ??= on;
  const chips = pieces(all, "chip:"), off = chips.find(n => all[n][4] === 0 && !/use$/.test(n)), more = s[24] - s[16];
  if (more < 5) { if (off) return [2, chips.includes("chip:op.watts") && more === 4 && all["chip:op.watts"][4] === 0 ? "chip:op.watts" : off, 1]; const g = ["gpu", "cpu", "ram"].map(n => "piece:" + n).find(n => all[n] && !all[n][4]); if (g) return [1, g, 1]; }
  if (!on.some(n => !led.had.includes(n))) { const k = ["volume", "mic", "net", "play"].map(n => "kind:" + n).find(n => all[n]?.[4] === 0); if (k) return [3, k, -1]; }
  return [4, "done", 1];
}
function* point(name, t = .8) { const from = theirs.at || [PW * .8, PH * .85]; yield* along(t, k => { const p = vr.spots()[name]; if (!p) return; const x = from[0] + (p[0] - from[0]) * k, y = from[1] + (p[1] - from[1]) * k; theirs.at = [x, y]; hand(theirs, x, y, false); vr.hand(x, y, false); }); }
function* help(name) {
  yield* point(name); const [x, y] = theirs.at;
  if (name.startsWith("kind:")) yield* carryTo("wrist-edit", .36, .47); else { hand(theirs, x, y, true); vr.hand(x, y, true); yield* wait(.14); vr.hand(x, y, false); hand(theirs, x, y, false); yield* wait(.35); }
}
function guiding(dt) {
  if (!led.on) return; const s = vr.state(), all = vr.spots();
  if (led.over) { const p = spot("wrist", .75, .01); if (p) guide.style.transform = `translate(${p[0]}px, ${p[1] - 14}px)`; guide.classList.toggle("vista", !!p); if ((led.over += dt) > 5) lead(false); return; }
  if (led.had && !s[22]) { if (DONE[1](s)) { led.over = .01; dots.dataset.n = 5; words.textContent = LINES[5]; guide.classList.add("feito", "cima"); guide.style.setProperty("--x", "0px"); guide.style.setProperty("--y", "0px"); return; } }
  const now_ = next(all, s); if (!now_) { guide.classList.remove("vista"); return; }
  const [step, name, side] = now_, [x, y, w, h] = all[name], key = step + name; guide.classList.remove("feito");
  if (led.key !== key) { led.key = key; led.idle = 0; led.tries = 0; words.textContent = LINES[name === "customize" ? 6 : step]; dots.dataset.n = step; }
  guide.classList.add("vista"); guide.classList.toggle("longe", !!press && led.mine); guide.classList.toggle("cima", side < 0);
  guide.style.transform = `translate(${x}px, ${y}px)`; ring.style.width = w + 12 + "px"; ring.style.height = h + 12 + "px";
  const half = words.parentNode.offsetWidth / 2, left = tall.matches ? 10 : fala.offsetLeft + fala.offsetWidth + 12; guide.style.setProperty("--x", clamp(x, left + half, PW - 12 - half) - x + "px"); guide.style.setProperty("--y", (h / 2 + 16) * side + "px");
  if (play.now || press) { led.idle = 0; return; }
  if ((led.idle += dt) > (led.mine ? 7 : led.step === step ? .5 : 1.7) && led.tries < 3) { led.idle = 0; led.tries++; led.step = step; play.start(help(name)); }
}
tasks.forEach((b, i) => b.addEventListener("click", () => { if (!vr) return; play.stop(); release(); tasks.forEach(o => o.classList.toggle("agora", o === b)); theirs.at = null; lead(!SHOWS[i]); if (SHOWS[i]) play.start(SHOWS[i]()); if (tall.matches) pane.scrollIntoView({ block: "center" }); }));
one("#volta").addEventListener("click", () => { if (!vr) return; play.stop(); release(); lead(false); vr.key("0"); for (const b of tasks) b.classList.remove("feita", "agora"); setTimeout(() => vr.key("U"), 500); });
const inside = e => { const b = pane.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
function release() { if (press && vr) vr.hand(...press, false); press = false; pane.classList.remove("pega"); }
pane.addEventListener("touchstart", e => { if (!vr) return; const [x, y] = inside(e.touches[0]); vr.hand(x, y, false); vr.frame(.001); if (vr.state()[12]) e.preventDefault(); }, { passive: false });
pane.addEventListener("pointerdown", e => { if (!vr || e.button) return; play.stop(); led.mine = true; led.idle = led.tries = 0; try { pane.setPointerCapture(e.pointerId); } catch { } press = inside(e); vr.hand(...press, false); vr.frame(.001); vr.hand(...press, true); pane.classList.add("pega"); });
pane.addEventListener("pointermove", e => { if (!vr) return; const p = inside(e); if (press) press = p; else if (play.now) return; vr.hand(...p, !!press); });
for (const n of ["pointerup", "pointercancel"]) pane.addEventListener(n, release);

// ---- the test of the resolution ----
const bench = one("#prova"), bars = one("#barras"), result = one("#ideal"), sharp = one("#nitidez").getContext("2d"), picture = new Image(); let testing = null, tried = [];
const cost = p => { const k = one('[data-regua="peso"]').value / 100; return 2.2 + k * 2.2 + (p / 100) ** 2 * (1.6 + k * 9.5); }, LIMIT = 11.1;
function draw(p) { if (!picture.complete || !picture.naturalWidth) return; const c = document.createElement("canvas"), k = p / 200; c.width = Math.max(2, 1120 * k * k * .9 | 0); c.height = Math.max(2, 560 * k * k * .9 | 0); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(picture, 0, picture.naturalHeight * .12, picture.naturalWidth, picture.naturalWidth / 2, 0, 0, c.width, c.height); sharp.imageSmoothingEnabled = true; sharp.drawImage(c, 0, 0, 1120, 560); }
function bar(p) { const t = cost(p), b = document.createElement("div"), over = t > LIMIT; b.className = "barra" + (over ? " passou" : ""); b.style.setProperty("--alto", "0px"); b.innerHTML = `<i></i><span>${p}%<br><small>${t.toFixed(1).replace(".", pt ? "," : ".")} ms</small></span>`; bars.append(b); void b.offsetWidth; b.style.setProperty("--alto", Math.min(t / LIMIT * 64, 140) + "px"); tried.push({ p, b, over }); draw(p); result.textContent = `${p}%: ${over ? bench.dataset.passou : bench.dataset.cabe}`; }
function* tests() { for (const o of tried) o.b.remove(); tried = []; const b = one("#testar"); b.textContent = b.closest("#prova").dataset.testando; const try_ = function* (p) { bar(p); yield* wait(.95); return cost(p) <= LIMIT; };
  let low = 50, high = 0; yield* try_(50); if (yield* try_(100)) { low = 100; if (yield* try_(200)) low = 200; else high = 200; } else high = 100;
  while (high && high - low > 10 && tried.length < 6) { const p = Math.round((low + high) / 10) * 5; if (yield* try_(p)) low = p; else high = p; }
  const best = tried.find(o => o.p === low); best.b.classList.add("melhor"); draw(low); result.textContent = bench.dataset.ideal.replace("{0}", low); b.textContent = bench.dataset.teste; }
const test = () => { testing = tests(); }; picture.onload = () => draw(100); picture.src = files + "nitido.webp"; one("#testar").addEventListener("click", test);
one('[data-regua="peso"]').addEventListener("change", () => { if (tried.length) test(); }); let tested = false;

// ---- everything, frame by frame ----
const parts = all(".cena"), modes = all(".modos a"), radar = one(".alvo"), head = one(".cabeca"); let last = 0, tint = 0;
const near = (e, more = 0) => { const b = e.getBoundingClientRect(); return b.bottom > -more && b.top < innerHeight + more; };
function step(dt) {
  play.step(dt);
  if (testing?.next(dt).done) testing = null;
  if (r && near(stage)) {
    const line = tall.matches ? innerHeight * .74 : innerHeight * .5, here = parts.findLast(p => p.getBoundingClientRect().top <= line) || parts[0]; set(here.dataset.cena);
    const s = r.screens[0], free = !grabbed && !dragged; r.want.head = now.scene === "fundo" ? [(mouse[0] - .5) * .9, (.5 - mouse[1]) * .4, 0] : [(mouse[0] - .5) * .16, (.5 - mouse[1]) * .07, 0]; r.beat = song.beat; song.place(r.look.yaw, s.yaw, s.far, s.wide);
    r.frame(dt, moving || song.on);
    const deg = a => a * 57.2958; radar.setAttribute("transform", `rotate(${deg(s.yaw).toFixed(1)})`); head.setAttribute("transform", `rotate(${deg(r.look.yaw).toFixed(1)})`);
    if ((tint += dt) > .4) { tint = 0; const c = r.colour(); document.documentElement.style.setProperty("--luz", c.map(v => Math.round(v * .82 + 46)).join(" ")); }
  }
  document.documentElement.style.setProperty("--bate", song.beat.kick.toFixed(2));
  if (!vr && !opening && near(world, innerHeight * .8)) openVr();
  if (vr && near(world)) { if (r && r.video.readyState > 1) { if (!near(stage)) r.film("barco"); vr.show(r.video); } if (!press) look(); vr.frame(Math.min(dt, .05)); guiding(dt); const s = vr.state(); tasks.forEach((b, i) => { if (DONE[i](s) && near(world, -innerHeight * .3)) b.classList.add("feita"); }); const then = play.now || led.on ? null : tasks.find(b => !b.classList.contains("feita")); tasks.forEach(b => b.classList.toggle("depois", b === then)); }
  if (said > 0 && (said -= dt) <= 0) note.classList.remove("vista");
  if (!tested && near(bars, -innerHeight * .25)) { tested = true; test(); }
  const inVr = world.getBoundingClientRect().top < innerHeight * .5; document.body.classList.toggle("no-vr", inVr); modes.forEach((m, i) => i === +inVr ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current"));
}
const loop = t => { const dt = clamp((t - last) / 1000, .001, .05); last = t; step(dt); requestAnimationFrame(loop); };
new ResizeObserver(() => fit()).observe(stage); new ResizeObserver(() => vr && fitVr()).observe(pane);
document.addEventListener("visibilitychange", () => { if (document.hidden && song.on) sing(false); });
fit(); if (r) { set("abre"); r.want && Object.assign(r.look, r.want, { head: [0, 0, 0] }); } tell(); one("#sala").focus?.();
if (location.hash === "#teste") window.casa = { step: n => { for (let i = 0; i < n; i++) step(1 / 60); }, r, song, now, play, get vr() { return vr; } };
requestAnimationFrame(loop);
