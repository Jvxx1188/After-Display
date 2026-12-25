// The sound of the app (quest/app/src/space.h, compiled for the browser), and its ear for the bass (beat.h).
const WORKLET = `const NEEDS = { sinf: Math.sin, cosf: Math.cos, acosf: Math.acos, powf: Math.pow };
registerProcessor("sala", class extends AudioWorkletProcessor {
  constructor(o) { super(); this.x = new WebAssembly.Instance(new WebAssembly.Module(o.processorOptions), { env: NEEDS }).exports; this.at = this.x.start(); this.n = 0;
    this.port.onmessage = ({ data: [what, ...v] }) => this.x[what](...v); }
  process([sound], [out]) { const x = this.x; if (!out[0]) return true; const n = out[0].length, b = new Int16Array(x.memory.buffer, this.at, n * 2), a = sound[0], c = sound[1] || a;
    for (let i = 0; i < n; i++) b[i * 2] = a ? Math.max(-1, Math.min(1, a[i])) * 32767 : 0, b[i * 2 + 1] = a ? Math.max(-1, Math.min(1, c[i])) * 32767 : 0;
    x.process(n); for (let i = 0; i < n; i++) out[0][i] = b[i * 2] / 32768, (out[1] || out[0])[i] = b[i * 2 + 1] / 32768;
    if (++this.n % 5 === 0) this.port.postMessage([x.kick(), x.bass()]); return true; } });`;
const KNOBS = ["PLACED", "AROUND", "BASS", "REFLECT", "REVERB", "TAIL", "ECHO"];
export function sound(files, length) {
  let ctx, node, song, level, ready; const beat = { kick: 0, bass: 0 }, last = { scene: null, place: null };
  const say = (...a) => node?.port.postMessage(a);
  const load = () => ready ||= (async () => {
    ctx = new AudioContext({ sampleRate: 48000, latencyHint: "interactive" }); ctx.resume();
    const [code, music] = await Promise.all([fetch(files + "som.wasm").then(r => r.arrayBuffer()), fetch(files + "musica.m4a").then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)),
      ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" })))]);
    node = new AudioWorkletNode(ctx, "sala", { outputChannelCount: [2], processorOptions: code }); node.port.onmessage = ({ data }) => { [beat.kick, beat.bass] = data; };
    level = ctx.createGain(); level.gain.value = 0; song = ctx.createBufferSource(); Object.assign(song, { buffer: music, loop: true, loopStart: 1, loopEnd: 1 + length }); song.connect(level).connect(node).connect(ctx.destination); song.start(0, 1);
    if (last.scene) api.scene(last.scene); if (last.place) say("place", ...last.place);
  })();
  const api = { beat, on: false,
    async play(on) { api.on = on; if (on) { await load(); await ctx.resume(); } if (level) { level.gain.cancelScheduledValues(ctx.currentTime); level.gain.setTargetAtTime(api.on ? .55 : 0, ctx.currentTime, .08); if (!api.on) setTimeout(() => { if (!api.on) ctx.suspend(), beat.kick = beat.bass = 0; }, 500); } return api.on; },
    scene(s) { last.scene = s; KNOBS.forEach((k, i) => say("turn", i, s[k])); },
    place(head, side, far, wide) { const p = [head, side, far, wide]; if (last.place && p.every((v, i) => Math.abs(v - last.place[i]) < .004)) return; last.place = p; say("place", ...p); } };
  return api;
}
