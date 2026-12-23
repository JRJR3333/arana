/* La voz de los vídeos del profesor (0.72.0: la eligió Juan el 2026-12-23, «Mejor chico», para todos los vídeos; antes era Piper carlfm).
   Supertonic 2, estilo 7 (un chico, con ritmo de TikTok), 44,1 kHz, todo en el aparato con onnxruntime-web.
   La primera vez descarga unos 105 MB (luego los guarda sw.js y funciona sin internet). El ordenador usa los mismos archivos: ../clases/tres/voz.py
   Uso: const v = await VozProfesor.cargar(base, progreso); const buf = await v.audio(texto, ctxAudio)  → AudioBuffer */
(function (root) {
'use strict';
const ESTILO = 7, VELOCIDAD = 1, PASOS = 5;   // la del ordenador da 8 pasos; con 5 suena casi igual y no hace esperar
const MODELOS = { duration_predictor: 1.5, text_encoder: 27.4, vector_estimator: 40.7, vocoder: 26 };   // y cuánto pesa cada uno, en MB
let cargando = null;
function script(src) {
  if (!root.document) { importScripts(src); return Promise.resolve(); }
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('No carga ' + src)); document.head.appendChild(s); });
}
// Descarga con progreso (para los modelos)
async function bajar(url, prog) {
  const r = await fetch(url); if (!r.ok) throw new Error('No descarga la voz (' + r.status + ').');
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !total || !prog) return new Uint8Array(await r.arrayBuffer());
  const rd = r.body.getReader(), trozos = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; trozos.push(value); n += value.length; prog(n / total); }
  const out = new Uint8Array(n); let o = 0; for (const t of trozos) { out.set(t, o); o += t.length; } return out;
}
function Voz(ort, S, cfg, indice, estilo) {
  const cache = new Map(), T = ort.Tensor, F = (d, s) => new T('float32', d, s), HZ = cfg.ae.sample_rate, TROZO = cfg.ae.base_chunk_size * cfg.ttl.chunk_compress_factor, CANALES = cfg.ttl.latent_dim * cfg.ttl.chunk_compress_factor;
  // texto → letras del modelo (sin fonemas: lee el español tal cual, con las tildes sueltas)
  const letras = t => { t = t.normalize('NFKD').replace(/[«»“”"()\[\]_|/#*]/g, ' ').replace(/[–—]/g, '-').replace(/…/g, '...').replace(/\s+([,.;:!?])/g, '$1').replace(/\s+/g, ' ').trim(); if (!/[.!?;:,]$/.test(t)) t += '.'; return BigInt64Array.from(`<es>${t}</es>`, c => BigInt(indice[c.charCodeAt(0)] ?? -1)).filter(x => x >= 0n); };
  const normal = n => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = Math.sqrt(-2 * Math.log(Math.max(1e-4, Math.random()))) * Math.cos(2 * Math.PI * Math.random()); return a; };
  const trozos = t => {
    const s = String(t).replace(/\s+/g, ' ').trim(); if (!s) return [];
    const fr = s.match(/[^.!?…:;]+[.!?…:;]*\s*/g) || [s], out = []; let cur = '';
    for (const f of fr) { if ((cur + f).length > 240 && cur) { out.push(cur.trim()); cur = ''; } cur += f; }
    if (cur.trim()) out.push(cur.trim()); return out;
  };
  const decir = async (texto, velocidad) => {
    const l = letras(texto), n = l.length, text_ids = new T('int64', l, [1, n]), text_mask = F(new Float32Array(n).fill(1), [1, 1, n]);
    const d = (await S.duration_predictor.run({ text_ids, style_dp: estilo.dp, text_mask })).duration.data[0] / velocidad, muestras = Math.floor(d * HZ), L = Math.ceil(muestras / TROZO);
    const text_emb = (await S.text_encoder.run({ text_ids, style_ttl: estilo.ttl, text_mask })).text_emb, latent_mask = F(new Float32Array(L).fill(1), [1, 1, L]);
    let x = F(normal(CANALES * L), [1, CANALES, L]);
    for (let i = 0; i < PASOS; i++) x = (await S.vector_estimator.run({ noisy_latent: x, text_emb, style_ttl: estilo.ttl, latent_mask, text_mask, current_step: F(Float32Array.of(i), [1]), total_step: F(Float32Array.of(PASOS), [1]) })).denoised_latent;
    return (await S.vocoder.run({ latent: x })).wav_tts.data.slice(0, muestras);
  };
  /* PCM (Float32Array, 44,1 kHz) de un texto; lo ya dicho se guarda */
  this.pcm = async (texto, velocidad) => {
    const k = (velocidad || 1) + '|' + texto; if (cache.has(k)) return cache.get(k);
    const partes = [];
    for (const t of trozos(texto)) partes.push(await decir(t, VELOCIDAD * (velocidad || 1)), new Float32Array(Math.round(HZ * .18)));   // un respiro entre frases
    const n = partes.reduce((a, p) => a + p.length, 0), pcm = new Float32Array(n); let o = 0;
    for (const p of partes) { pcm.set(p, o); o += p.length; }
    if (cache.size > 60) cache.delete(cache.keys().next().value);
    cache.set(k, pcm); return pcm;
  };
  this.frecuencia = HZ;
  this.audio = async (texto, ctx, velocidad) => {
    const pcm = await this.pcm(texto, velocidad), b = ctx.createBuffer(1, Math.max(1, pcm.length), HZ);
    b.copyToChannel(pcm, 0); return b;
  };
}
/* base: carpeta con los archivos de la voz (terminada en «/»). progreso(0..1) mientras descarga */
async function cargarAqui(base, progreso) {
  if (!root.ort) await script(base + 'ort.wasm.min.js');
  const ort = root.ort, S = {}, total = Object.values(MODELOS).reduce((a, b) => a + b, 0); let antes = 0;
  ort.env.wasm.wasmPaths = base; ort.env.wasm.numThreads = 1;   // GitHub Pages no da las cabeceras para varios hilos
  const [cfg, indice, voces] = await Promise.all([bajar(base + 'tts.json').then(x => JSON.parse(new TextDecoder().decode(x))), bajar(base + 'unicode_indexer.bin').then(x => new Int32Array(x.buffer)), bajar(base + 'voice.bin')]);
  // voice.bin: seis enteros de 64 bits (voces, 50, 256, voces, 8, 16) y los números de todas las voces
  const cab = new DataView(voces.buffer), [n, a, b, , c, d] = [0, 1, 2, 3, 4, 5].map(i => cab.getInt32(i * 8, true)), nums = new Float32Array(voces.buffer, 48), tt = a * b, dp = c * d;
  const estilo = { ttl: new ort.Tensor('float32', nums.slice(ESTILO * tt, (ESTILO + 1) * tt), [1, a, b]), dp: new ort.Tensor('float32', nums.slice(n * tt + ESTILO * dp, n * tt + (ESTILO + 1) * dp), [1, c, d]) };
  for (const [k, peso] of Object.entries(MODELOS)) {   // de uno en uno: menos memoria a la vez
    S[k] = await ort.InferenceSession.create(await bajar(base + k + '.int8.onnx', progreso && (f => progreso((antes + f * peso) / total))), { executionProviders: ['wasm'] }); antes += peso;
  }
  return new Voz(ort, S, cfg, indice, estilo);
}
/* La misma voz, en un hilo aparte (obrero.js). pcm(texto, velocidad, luego): lo que va con «luego» espera a lo que se está viendo */
function VozEnHilo(w, frecuencia) {
  const cache = new Map(), cola = []; let ocupada = null, n = 1;
  const siguiente = () => { if (ocupada || !cola.length) return; const i = cola.findIndex(x => !x.luego); ocupada = cola.splice(i < 0 ? 0 : i, 1)[0]; ocupada.id = ++n; w.postMessage({ id: n, texto: ocupada.texto, velocidad: ocupada.velocidad }); };
  w.onmessage = e => { const o = ocupada; if (!o || e.data.id !== o.id) return; ocupada = null; if (e.data.error) { cache.delete(o.k); o.no(new Error(e.data.error)); } else o.ok(e.data.pcm); siguiente(); };
  this.frecuencia = frecuencia; this.enHilo = true;
  this.pcm = (texto, velocidad, luego) => {
    const k = (velocidad || 1) + '|' + texto, ya = cache.get(k); if (ya) { cache.delete(k); cache.set(k, ya); if (!luego) { const o = cola.find(x => x.k === k); if (o) o.luego = false; } return ya; }
    const p = new Promise((ok, no) => cola.push({ k, texto, velocidad, luego: !!luego, ok, no })); p.catch(() => {});
    cache.set(k, p); if (cache.size > 220) { const v = cache.keys().next().value; if (!cola.some(x => x.k === v) && (!ocupada || ocupada.k !== v)) cache.delete(v); }
    siguiente(); return p;
  };
  this.audio = async (texto, ctx, velocidad) => { const pcm = await this.pcm(texto, velocidad), b = ctx.createBuffer(1, Math.max(1, pcm.length), frecuencia); b.copyToChannel(pcm, 0); return b; };
}
function enHilo(base, progreso) {
  return new Promise((ok, no) => {
    const w = new Worker(base + 'obrero.js'), mal = e => { w.terminate(); no(e); };
    w.onerror = e => { if (e.preventDefault) e.preventDefault(); mal(new Error(e.message || 'el hilo de la voz no arranca')); };
    w.onmessage = e => { const d = e.data; if (d.progreso != null) { if (progreso) progreso(d.progreso); } else if (d.error) mal(new Error(d.error)); else ok(new VozEnHilo(w, d.frecuencia)); };
    w.postMessage({ id: 1, base });
  });
}
const avisan = new Set();
function cargar(base, progreso) {
  if (progreso) avisan.add(progreso);
  if (cargando) return cargando;
  const url = new URL(base, location.href).href, avisa = f => avisan.forEach(x => x(f));
  cargando = enHilo(url, avisa).catch(e => { console.warn('voz en su hilo:', e && e.message); return cargarAqui(url, avisa); });
  cargando.then(() => avisan.clear(), () => { avisan.clear(); cargando = null; });
  return cargando;
}
root.VozProfesor = { cargar, cargarAqui };
})(typeof self !== 'undefined' ? self : this);
