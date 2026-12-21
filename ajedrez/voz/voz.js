/* La voz de los vídeos del profesor (0.62.0, lo pidió Juan: «la voz 1 para todos los vídeos»).
   Piper con la voz española carlfm (x-low, 16 kHz), todo en el aparato: piper_phonemize (espeak-ng) pasa el texto a fonemas
   y onnxruntime-web hace la voz. La primera vez descarga unos 57 MB (luego los guarda sw.js y funciona sin internet).
   Uso: const v = await VozPiper.cargar(base, progreso); const buf = await v.audio(texto, ctxAudio)  → AudioBuffer */
(function (root) {
'use strict';
let cargando = null;
function script(src) {
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('No carga ' + src)); document.head.appendChild(s); });
}
// Descarga con progreso (para el modelo de 28 MB)
async function bajar(url, prog) {
  const r = await fetch(url); if (!r.ok) throw new Error('No descarga la voz (' + r.status + ').');
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !total || !prog) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), trozos = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; trozos.push(value); n += value.length; prog(n / total); }
  const out = new Uint8Array(n); let o = 0; for (const t of trozos) { out.set(t, o); o += t.length; } return out;
}
function Voz(ort, sesion, cfg, base) {
  const cache = new Map();
  // texto → ids de fonemas (piper_phonemize se crea en cada llamada: su main() solo corre una vez)
  const fonemas = texto => new Promise((ok, no) => {
    root.createPiperPhonemize({
      print: d => { try { ok(JSON.parse(d).phoneme_ids); } catch (e) { no(e); } },
      printErr: m => { if (!/^\s*$/.test(m)) console.warn('piper:', m); },
      locateFile: u => base + u
    }).then(m => m.callMain(['-l', cfg.espeak.voice, '--input', JSON.stringify([{ text: texto }]), '--espeak_data', '/espeak-ng-data'])).catch(no);
  });
  const trozos = t => {
    const s = String(t).replace(/\s+/g, ' ').trim(); if (!s) return [];
    const fr = s.match(/[^.!?…:;]+[.!?…:;]*\s*/g) || [s], out = []; let cur = '';
    for (const f of fr) { if ((cur + f).length > 240 && cur) { out.push(cur.trim()); cur = ''; } cur += f; }
    if (cur.trim()) out.push(cur.trim()); return out;
  };
  this.muestras = 0;
  /* PCM (Float32Array, 16 kHz) de un texto; lo ya dicho se guarda */
  this.pcm = async (texto, velocidad) => {
    const k = (velocidad || 1) + '|' + texto; if (cache.has(k)) return cache.get(k);
    const partes = [];
    for (const t of trozos(texto)) {
      const ids = await fonemas(t);
      const feeds = {
        input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)])),
        scales: new ort.Tensor('float32', Float32Array.from([cfg.inference.noise_scale, cfg.inference.length_scale / (velocidad || 1), cfg.inference.noise_w]))
      };
      if (Object.keys(cfg.speaker_id_map || {}).length) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]));
      const r = await sesion.run(feeds); partes.push(r.output.data);
      partes.push(new Float32Array(Math.round(cfg.audio.sample_rate * 0.18)));   // un respiro entre frases
    }
    const n = partes.reduce((a, p) => a + p.length, 0), pcm = new Float32Array(n); let o = 0;
    for (const p of partes) { pcm.set(p, o); o += p.length; }
    if (cache.size > 60) cache.delete(cache.keys().next().value);
    cache.set(k, pcm); return pcm;
  };
  this.frecuencia = cfg.audio.sample_rate;
  this.audio = async (texto, ctx, velocidad) => {
    const pcm = await this.pcm(texto, velocidad), b = ctx.createBuffer(1, Math.max(1, pcm.length), cfg.audio.sample_rate);
    b.copyToChannel(pcm, 0); return b;
  };
}
/* base: carpeta con los archivos de la voz (terminada en «/»). progreso(0..1) mientras descarga */
function cargar(base, progreso) {
  if (cargando) return cargando;
  cargando = (async () => {
    if (!root.ort) await script(base + 'ort.wasm.min.js');
    if (!root.createPiperPhonemize) await script(base + 'piper_phonemize.js');
    const ort = root.ort;
    ort.env.wasm.wasmPaths = base; ort.env.wasm.numThreads = 1;   // GitHub Pages no da las cabeceras para varios hilos
    const cfg = await (await fetch(base + 'es-carlfm-x-low.onnx.json')).json();
    const modelo = await bajar(base + 'es-carlfm-x-low.onnx', progreso);
    const sesion = await ort.InferenceSession.create(modelo, { executionProviders: ['wasm'] });
    return new Voz(ort, sesion, cfg, base);
  })();
  cargando.catch(() => { cargando = null; });
  return cargando;
}
root.VozPiper = { cargar };
})(typeof self !== 'undefined' ? self : this);
