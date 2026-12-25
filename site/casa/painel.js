// The panel of the VR mode, the one of the headset, in a <canvas>. Its C++ asks for OpenGL ES 3; this gives it WebGL 2.
export async function open(canvas, base, portuguese, on = {}) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) throw Error("webgl2");
  const names = ["ui/text.png", "ui/icons.png", "ui/text.json", "ui/icons.json", "keyboard/text.png", "keyboard/text.json"], files = {};
  let done = 0;
  const [code] = await Promise.all([fetch(base + "painel.wasm").then(r => r.arrayBuffer()),
    ...names.map(async n => { files[n] = new Uint8Array(await (await fetch(base + n)).arrayBuffer()); on.progress?.(++done / (names.length + 1)); })]);
  let x, U8, I32, F32;
  const views = () => { if (U8?.buffer !== x.memory.buffer) U8 = new Uint8Array(x.memory.buffer), I32 = new Int32Array(x.memory.buffer), F32 = new Float32Array(x.memory.buffer); };
  const text = (p, n) => { views(); if (n === undefined) for (n = 0; U8[p + n]; n++); return new TextDecoder().decode(U8.slice(p, p + n)); };
  const things = [null], keep = o => things.push(o) - 1, places = new Map();
  let program = null;
  const make = f => (n, p) => { for (let i = 0; i < n; i++) { const id = keep(gl[f]()); views(); I32[(p >> 2) + i] = id; } };
  const kill = f => (n, p) => { views(); for (let i = 0; i < n; i++) { const id = I32[(p >> 2) + i]; gl[f](things[id]); things[id] = null; } };
  const tell = (what, id, name, p) => { const v = gl[what](things[id], name); views(); I32[p >> 2] = +v; };
  const words = (what, id, room, len, p) => { const t = new TextEncoder().encode(gl[what](things[id]) || "").slice(0, room - 1); views(); U8.set(t, p); U8[p + t.length] = 0; };
  const floats = (p, n) => { views(); return F32.subarray(p >> 2, (p >> 2) + n); };
  const env = {
    glActiveTexture: a => gl.activeTexture(a), glAttachShader: (p, s) => gl.attachShader(things[p], things[s]),
    glBindBuffer: (t, b) => gl.bindBuffer(t, things[b]), glBindFramebuffer: (t, b) => gl.bindFramebuffer(t, things[b]), glBindRenderbuffer: (t, b) => gl.bindRenderbuffer(t, things[b]),
    glBindTexture: (t, b) => gl.bindTexture(t, things[b]), glBindVertexArray: b => gl.bindVertexArray(things[b]), glBlendColor: (...a) => gl.blendColor(...a), glBlendFunc: (a, b) => gl.blendFunc(a, b), glBlendFuncSeparate: (...a) => gl.blendFuncSeparate(...a),
    glBufferData: (t, n, p, u) => { views(); p ? gl.bufferData(t, U8.subarray(p, p + n), u) : gl.bufferData(t, n, u); }, glBufferSubData: (t, o, n, p) => { views(); gl.bufferSubData(t, o, U8.subarray(p, p + n)); },
    glCheckFramebufferStatus: t => gl.checkFramebufferStatus(t), glClear: a => gl.clear(a), glClearColor: (...a) => gl.clearColor(...a), glCompileShader: s => gl.compileShader(things[s]),
    glCreateProgram: () => keep(gl.createProgram()), glCreateShader: t => keep(gl.createShader(t)),
    glDeleteFramebuffers: kill("deleteFramebuffer"), glDeleteRenderbuffers: kill("deleteRenderbuffer"), glDeleteTextures: kill("deleteTexture"), glDeleteProgram: p => gl.deleteProgram(things[p]), glDeleteShader: s => gl.deleteShader(things[s]),
    glDepthFunc: a => gl.depthFunc(a), glDepthMask: a => gl.depthMask(!!a), glDisable: a => gl.disable(a), glEnable: a => gl.enable(a), glIsEnabled: a => +gl.isEnabled(a), glColorMask: (...a) => gl.colorMask(...a.map(Boolean)),
    glDrawArrays: (...a) => gl.drawArrays(...a), glDrawArraysInstanced: (...a) => gl.drawArraysInstanced(...a), glDrawElements: (m, n, t, o) => gl.drawElements(m, n, t, o),
    glEnableVertexAttribArray: i => gl.enableVertexAttribArray(i), glVertexAttribPointer: (i, n, t, z, s, o) => gl.vertexAttribPointer(i, n, t, !!z, s, o), glVertexAttribDivisor: (i, d) => gl.vertexAttribDivisor(i, d),
    glFlush: () => {}, glFramebufferRenderbuffer: (a, b, c, r) => gl.framebufferRenderbuffer(a, b, c, things[r]), glFramebufferTexture2D: (a, b, c, t, l) => gl.framebufferTexture2D(a, b, c, things[t], l),
    glGenBuffers: make("createBuffer"), glGenFramebuffers: make("createFramebuffer"), glGenRenderbuffers: make("createRenderbuffer"), glGenTextures: make("createTexture"), glGenVertexArrays: make("createVertexArray"), glGenerateMipmap: t => gl.generateMipmap(t),
    glBeginQuery: () => {}, glEndQuery: () => {}, glGenQueries: (n, p) => { views(); I32.fill(0, p >> 2, (p >> 2) + n); }, glGetQueryObjectuiv: (q, n, p) => { views(); I32[p >> 2] = 0; },
    glGetError: () => 0, glGetString: () => 0, glGetStringi: () => 0,
    glGetIntegerv: (n, p) => { const v = gl.getParameter(n); views(); if (v == null) I32[p >> 2] = 0; else if (typeof v == "object" && v.length === undefined) I32[p >> 2] = Math.max(things.indexOf(v), 0); else if (v.length) I32.set(v, p >> 2); else I32[p >> 2] = +v; },
    glGetProgramiv: (id, n, p) => tell("getProgramParameter", id, n, p), glGetShaderiv: (id, n, p) => tell("getShaderParameter", id, n, p),
    glGetProgramInfoLog: (id, n, l, p) => words("getProgramInfoLog", id, n, l, p), glGetShaderInfoLog: (id, n, l, p) => words("getShaderInfoLog", id, n, l, p),
    glGetUniformLocation: (id, p) => { const name = text(p), key = id + name; if (!places.has(key)) { const at = gl.getUniformLocation(things[id], name); places.set(key, at ? keep(at) : -1); } return places.get(key); },
    glInvalidateFramebuffer: () => {}, glLinkProgram: p => gl.linkProgram(things[p]), glPixelStorei: (a, b) => gl.pixelStorei(a, b), glRenderbufferStorage: (...a) => gl.renderbufferStorage(...a), glScissor: (...a) => gl.scissor(...a),
    glShaderSource: (s, n, p) => { views(); gl.shaderSource(things[s], text(I32[p >> 2]).replace("#version 310 es", "#version 300 es\nprecision highp sampler2DArray;")); },
    glTexParameterf: (t, n, v) => { if (n != 0x84FE) gl.texParameterf(t, n, v); else { const e = gl.getExtension("EXT_texture_filter_anisotropic"); e && gl.texParameterf(t, n, v); } }, glTexParameteri: (...a) => gl.texParameteri(...a),
    glTexStorage2D: (...a) => gl.texStorage2D(...a), glTexSubImage2D: (t, l, a, b, w, h, f, y, p) => { views(); gl.texSubImage2D(t, l, a, b, w, h, f, y, U8.subarray(p, p + w * h * (f == gl.RED ? 1 : 4))); },
    glUniform1f: (u, a) => gl.uniform1f(things[u], a), glUniform1i: (u, a) => gl.uniform1i(things[u], a), glUniform2f: (u, ...a) => gl.uniform2f(things[u], ...a), glUniform3f: (u, ...a) => gl.uniform3f(things[u], ...a), glUniform4f: (u, ...a) => gl.uniform4f(things[u], ...a),
    glUniform4fv: (u, n, p) => gl.uniform4fv(things[u], floats(p, n * 4)), glUniformMatrix3fv: (u, n, t, p) => gl.uniformMatrix3fv(things[u], !!t, floats(p, n * 9)), glUniformMatrix4fv: (u, n, t, p) => gl.uniformMatrix4fv(things[u], !!t, floats(p, n * 16)),
    glUseProgram: p => gl.useProgram(things[p]), glViewport: (...a) => gl.viewport(...a),
    sinf: Math.sin, cosf: Math.cos, tanf: Math.tan, acosf: Math.acos, asinf: Math.asin, atanf: Math.atan, atan2f: Math.atan2, expf: Math.exp, powf: Math.pow, logf: Math.log, log2f: Math.log2, log10f: Math.log10, fmodf: (a, b) => a % b, exp2f: a => 2 ** a, tanhf: Math.tanh, cbrtf: Math.cbrt,
    sin: Math.sin, cos: Math.cos, exp: Math.exp, pow: Math.pow, log: Math.log, fmod: (a, b) => a % b,
    js_log: (p, n) => console.warn("painel:", text(p, n)), js_say: (p, n) => on.say?.(text(p, n)), js_now: () => performance.now(), js_pow10: n => 10 ** n,
    js_time: p => { const d = new Date; views(); I32.set([d.getFullYear() - 1900, d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds(), d.getDay()], p >> 2); },
    js_file: (p, n, to) => { const f = files[text(p, n)]; if (!f) return -1; if (to) views(), U8.set(f, to); return f.length; },
  };
  const module = await WebAssembly.compile(code);
  for (const i of WebAssembly.Module.imports(module)) if (!env[i.name]) throw Error("falta " + i.name);
  x = (await WebAssembly.instantiate(module, { env })).exports;
  views();
  const wrong = x.start(portuguese ? 1 : 0);
  if (wrong) throw Error("start " + wrong);
  on.progress?.(1);
  // The film that the first screen shows: the video itself.
  const film = gl.createTexture(), number = keep(film);
  gl.bindTexture(gl.TEXTURE_2D, film);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 8, 14, 255]));
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  x.film(number);
  const name = x.memory_for(64);
  return {
    gl, state: () => { views(); const p = x.state() >> 2; return F32.subarray(p, p + 32); },
    size(w, h, rw, rh, aside) { canvas.width = rw; canvas.height = rh; x.size(w, h, rw, rh, aside); },
    show(video) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, film); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, video); },
    frame: t => x.frame(t), key: c => x.key(c.charCodeAt(0)), look: (yaw, pitch) => x.look(yaw, pitch), hand: (a, b, down) => x.hand(a, b, down ? 1 : 0), language: pt => x.language(pt ? 1 : 0),
    // What the windows have now, each with where it is, its size, and whether it is on (-1: there is no room for it).
    spots() { const at = x.spots(); views(); const all = {}; for (const line of new TextDecoder().decode(U8.subarray(at, U8.indexOf(0, at))).split("\n")) { const [n, ...v] = line.split("\t"); if (v.length) all[n] = v.map(Number); } return all; },
    where(window, a, b) { const t = new TextEncoder().encode(window); views(); U8.set(t, name); if (!x.where(name, t.length, a, b)) return null; const s = this.state(); return [s[30], s[31]]; },
  };
}
