/* Convierte un guion 3D (formato: 3) en una clase con todos los tiempos puestos. Se llama desde ../hacer.js.

   El guion: { n, tema, titulo, nombre, yo: 0 blancas | 1 negras, formato: 3, escenas: [escena…] }
   Escena: { truco: 'TRUCO 1', titulo (corto, grande), fijate (la regla para recordar, máx. ~55 letras), tono: 'v' bien | 'r' error | '',
             pre: [jugadas hasta la posición], golpes: [golpe…] }
   Golpe (una o dos frases; cuanto más corto, más ritmo):
     voz       lo que dice y lo que sale en los subtítulos. Las casillas se escriben «e5» (la voz dice «e cinco»). Dentro del texto:
                 |palabra  → en esa palabra se hace la siguiente jugada de «an»
                 *palabra  → en esa palabra sale el siguiente grupo de «senala» (flecha, casilla o rótulo)
     an        jugadas en SAN; con nota detrás de un espacio: 'Qb8+ !!', 'Nxe5 ??', 'h3 !'
     senala    [[…], …]  cada grupo es una lista de: 'c4-f7 g' (flecha), 'f7 r' (casilla), 'f7 r ¡Sin defensa!' (casilla con rótulo).
               Colores: g verde (bien), r roja (peligro), o naranja (idea), a azul (protege). Si hay menos * que grupos, el resto sale al empezar.
     mira      ['e8'] casillas que no se apagan ·  apaga: false para no apagar nada
     cam       'general' | 'medio' (lo normal) | 'cerca' | 'arriba'
     pausa     segundos para pensar, con cuenta atrás ·  lista: [['Jaques', 'explicación'], …] la chuleta del final, una por cada * */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync, spawn } = require('child_process');
const DIR = path.join(__dirname, '..'), AJ = path.join(DIR, '..'), M = require(path.join(AJ, 'motor.js'));
const FPS = 30, DUR_MOV = .55, RESPIRO = .22;   // DUR_MOV, igual que en clase3d.js
const NUM = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
const hablado = s => s.replace(/[|*]/g, '').replace(/\b([a-h])([1-8])\b/g, (m, a, b) => a + ' ' + NUM[b]);
const limpio = s => s.replace(/[+#!?]/g, ''), CAS = '[a-h][1-8]';

function linea(sans, fen) {
  const pos = new M.Pos(fen), out = [];
  for (const x of sans) {
    const [s, nota] = x.trim().split(/\s+/), ls = M.legal(pos), m = ls.find(y => limpio(M.san(pos, y, ls)) === limpio(s)); if (!m) throw new Error(`Jugada ilegal ${s} en ${pos.fen()}`);
    if (nota && !/^(!!|!|\?|\?\?)$/.test(nota)) throw new Error(`Nota mal escrita: ${x}`);
    const san = M.san(pos, m, ls), lado = pos.fen().split(' ')[1]; out.push({ u: M.uci(m), san, lado, nota: nota || '', jaque: /[+#]/.test(san), mate: /#/.test(san) }); pos.make(m);
  }
  return { movs: out, fen: pos.fen() };
}
function senal(txt, donde) {
  let m = txt.match(new RegExp(`^(${CAS})-(${CAS}) ([groa])$`)); if (m) return { tipo: 'flecha', de: m[1], a: m[2], c: m[3] };
  m = txt.match(new RegExp(`^(${CAS}) ([groa])(?: (.+))?$`)); if (m) { if (m[3] && m[3].length > 26) throw new Error(`${donde}: rótulo muy largo «${m[3]}» (máx. 26 letras)`); return { tipo: 'casilla', s: m[1], c: m[2], txt: m[3] || '' }; }
  throw new Error(`${donde}: señal mal escrita «${txt}»`);
}
/* El guion con las jugadas comprobadas y sin tiempos */
function construir(F) {
  return F.escenas.map((o, i) => {
    const D = `Escena ${i + 1}`; if (!o.titulo || !(o.golpes || []).length) throw new Error(`${D}: falta título o golpes`);
    if ((o.fijate || '').length > 62) throw new Error(`${D}: «fijate» muy largo (${o.fijate.length} letras, máx. 62)`);
    const pre = linea(o.pre || []); let fen = pre.fen; const ini = fen;
    const golpes = o.golpes.map((g, j) => {
      const DD = `${D}, golpe ${j + 1}`; if (!g.voz) throw new Error(`${DD}: falta la voz`);
      const l = linea(g.an || [], fen); fen = l.fen; const nb = (g.voz.match(/\|/g) || []).length, na = (g.voz.match(/\*/g) || []).length, grupos = (g.senala || []).map(x => [].concat(x).map(y => senal(y, DD)));
      if (nb !== l.movs.length) throw new Error(`${DD}: ${l.movs.length} jugadas y ${nb} marcas |`);
      if (na > (g.lista ? g.lista.length : grupos.length)) throw new Error(`${DD}: sobran marcas *`);
      return { voz: g.voz, movs: l.movs, grupos, mira: g.mira || [], apaga: g.apaga, cam: g.cam || '', pausa: g.pausa || 0, lista: g.lista || null };
    });
    return { i, truco: o.truco || '', titulo: o.titulo, fijate: o.fijate || '', tono: o.tono || '', fen: ini, fin: fen.split(' ')[0], ult: pre.movs.length ? pre.movs[pre.movs.length - 1].u : null, golpes, moves: golpes.flatMap(g => g.movs.map(m => m.u)) };
  });
}
/* La voz, frase a frase (así se sabe cuándo empieza cada una), y con ella los tiempos de palabras, jugadas y señales */
const frases = s => s.match(/[^.!?…]+[.!?…]+[»"]?\s*|[^.!?…]+$/g).map(x => x.trim()).filter(Boolean);
function cronometrar(E, decir) {
  let t = 0; const audios = [], sonidos = [];
  for (const e of E) {
    e.t = t; sonidos.push({ t, k: 'cambio' }); let primero = true;
    for (const g of e.golpes) {
      g.t = t; let v = t + (primero ? (e.i ? .55 : .3) : .05); primero = false; const pal = [], tm = [], ts = [];
      for (const f of frases(g.voz)) {
        const { archivo, dur } = decir(hablado(f)); audios.push({ t: v, archivo });
        const ws = f.split(/\s+/), peso = ws.map(w => hablado(w).replace(/[^\p{L}\p{N} ]/gu, '').length + 1.2 + (/[,;:]$/.test(w) ? 3.5 : 0)), tot = peso.reduce((a, b) => a + b, 0); let x = v + .04; const util = dur - .1;
        ws.forEach((w, i) => { const d = util * peso[i] / tot; if (w.includes('|')) tm.push(x); if (w.includes('*')) ts.push(x); pal.push({ x: w.replace(/[|*]/g, ''), t: +x.toFixed(2), f: +(x + d).toFixed(2) }); x += d; });
        v += dur + RESPIRO;
      }
      // jugadas: en su palabra, pero nunca antes de que acabe la anterior
      let libre = g.t + .1; g.movs.forEach((m, i) => { m.t = +Math.max(libre, tm[i] - .1).toFixed(2); libre = m.t + DUR_MOV + .2; sonidos.push({ t: m.t + DUR_MOV * .85, k: m.mate ? 'mate' : m.jaque ? 'jaque' : /x/.test(m.san) ? 'captura' : 'pieza' }); if (m.nota) sonidos.push({ t: m.t + DUR_MOV + .1, k: m.nota[0] === '?' ? 'mal' : 'bien' }); });
      const fj = g.movs.length ? g.movs[g.movs.length - 1].t + DUR_MOV : 0, sobran = g.grupos.length - ts.length;
      const cuando = i => i < sobran ? (g.movs.length ? fj + .1 : g.t + .5 + i * .3) : ts[i - sobran]; g.flechas = []; g.marcas = []; g.etiquetas = [];
      g.grupos.forEach((q, i) => { const tq = +cuando(i).toFixed(2); sonidos.push({ t: tq, k: 'senal' }); q.forEach(s => { if (s.tipo === 'flecha') g.flechas.push({ de: s.de, a: s.a, c: s.c, t: tq }); else { g.marcas.push({ s: s.s, c: s.c, t: tq }); if (s.txt) g.etiquetas.push({ s: s.s, c: s.c, txt: s.txt, t: tq }); } }); });
      if (g.lista) g.lista = g.lista.map(([txt, sub], i) => { const q = +(ts[i] == null ? g.t + .4 + i * .5 : ts[i]).toFixed(2); sonidos.push({ t: q, k: 'bien' }); return { txt, sub: sub || '', t: q }; });
      const fin = Math.max(v, libre + .15, ...g.flechas.map(f => f.t + 1), ...g.etiquetas.map(f => f.t + 1.2)); g.dur = +(fin - g.t + g.pausa).toFixed(2);
      for (let k = Math.ceil(g.pausa) - 1; k >= 0 && g.pausa; k--) sonidos.push({ t: g.t + g.dur - k - 1, k: 'tic' });
      // subtítulos en grupos de 2 a 5 palabras
      g.grupos = []; let gr = []; for (const w of pal) { if (gr.length && gr.reduce((a, q) => a + q.x.length + 1, 0) + w.x.length > 23) { g.grupos.push(gr); gr = []; } gr.push(w); const l = gr.reduce((a, q) => a + q.x.length + 1, 0); if (/[.!?…]$/.test(w.x) || (/[,;:]$/.test(w.x) && l > 12)) { g.grupos.push(gr); gr = []; } } if (gr.length) g.grupos.push(gr);
      g.grupos.forEach((q, i) => { const a = g.grupos[i - 1]; if (q.length === 1 && a && a.length > 2 && !/[.!?…,;:]$/.test(a[a.length - 1].x)) q.unshift(a.pop()); });   // que no quede una palabra suelta
      delete g.voz; t = +(g.t + g.dur).toFixed(2);
    }
    const u = e.golpes[e.golpes.length - 1]; u.dur = +(u.dur + (e.golpes.some(g => g.movs.some(m => m.mate)) ? .7 : .25)).toFixed(2); t = +(u.t + u.dur).toFixed(2); e.dur = +(t - e.t).toFixed(2);
  }
  return { total: +(t + .6).toFixed(2), audios, sonidos };
}
const PIPER = `import sys, json, wave
try: from piper_tts import PiperVoice, SynthesisConfig
except ImportError: from piper import PiperVoice, SynthesisConfig
v = PiperVoice.load(sys.argv[1]); c = SynthesisConfig(length_scale=0.96)
for x in json.load(sys.stdin):
    with wave.open(x['crudo'], 'wb') as w: v.synthesize_wav(x['txt'], w, syn_config=c)`;
async function hacer(F, resto, { voz, dur }) {
  const nn = String(F.n).padStart(2, '0'), E = construir(F), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clase3d-')), modelo = voz(); let k = 0;
  // --prueba: sin voz, con duraciones calculadas, para ver los dibujos al momento
  const prueba = resto.includes('--prueba'), hechos = {};
  if (!prueba) {   // todas las frases de una vez: el modelo de voz solo se carga una vez
    const lista = [...new Set(E.flatMap(e => e.golpes.flatMap(g => frases(g.voz).map(hablado))))].map(txt => ({ txt, crudo: path.join(tmp, `c${k}.wav`), w: path.join(tmp, `v${k++}.wav`) }));
    execFileSync('python3', ['-c', PIPER, modelo], { input: JSON.stringify(lista), stdio: ['pipe', 'ignore', 'inherit'] });
    const sil = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03';
    for (const x of lista) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', x.crudo, '-af', `${sil},areverse,${sil},areverse`, x.w]); hechos[x.txt] = { archivo: x.w, dur: dur(x.w) }; }
  }
  const decir = txt => prueba ? { archivo: null, dur: txt.length / 14 } : hechos[txt];
  const { total, audios, sonidos } = cronometrar(E, decir); E[E.length - 1].dur = +(total - E[E.length - 1].t).toFixed(2);
  const C = { formato: 3, n: F.n, tema: F.tema, titulo: F.titulo, nombre: F.nombre, yo: F.yo, duracion: total, escenas: E };
  const iv = resto.indexOf('--video'), fotos = resto.indexOf('--fotos');
  if (fotos >= 0) await grabar(C, { tiempos: resto[fotos + 1].split(',').map(Number), carpeta: resto[fotos + 2] });
  if (prueba) { fs.writeFileSync(path.join(os.tmpdir(), `clase${nn}-prueba.json`), JSON.stringify(C)); console.log(`Prueba: ${E.length} escenas, unos ${total} s`); fs.rmSync(tmp, { recursive: true, force: true }); return null; }
  const m4a = path.join(DIR, nn + '.m4a'); require('./sonido.js').mezclar({ audios, sonidos, total, tmp, salida: m4a, musica: F.musica !== false });
  fs.writeFileSync(path.join(DIR, nn + '.json'), JSON.stringify(C));
  if (iv >= 0) { await grabar(C, { salida: path.resolve(resto[iv + 1]), m4a, tmp }); console.log('Vídeo:', resto[iv + 1]); }
  fs.rmSync(tmp, { recursive: true, force: true }); return C;
}
/* Graba con Chromium (Playwright): varias páginas a la vez, un trozo cada una */
async function grabar(C, { salida, m4a, tmp, tiempos, carpeta }) {
  const tipos = { '.js': 'text/javascript', '.html': 'text/html' }, srv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><canvas id="cv" width="1080" height="1920"></canvas>'); } const f = path.join(__dirname, path.basename(q.url)); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', tipos[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(f)); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/`;
  const { chromium } = require('playwright'), abrir = async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.error('Página:', e.message)); p.on('console', m => { if (m.type() === 'error') console.error('Página:', m.text()); }); await p.goto(url);
    await p.evaluate(async C => { const { Clase3D } = await import('/clase3d.js'); const cv = document.getElementById('cv'); window.__c = Clase3D(cv, C); window.__foto = t => { __c.draw(t); return cv.toDataURL('image/jpeg', .93).split(',')[1]; }; }, C); return [b, p]; };
  try {
    if (tiempos) { fs.mkdirSync(carpeta, { recursive: true }); const [b, p] = await abrir(); for (const t of tiempos) fs.writeFileSync(path.join(carpeta, `t${String(t).padStart(6, '0')}.jpg`), Buffer.from(await p.evaluate(t => __foto(t), t), 'base64')); await b.close(); return; }
    const n = Math.ceil(C.duracion * FPS), hilos = Math.max(1, Math.min(4, os.cpus().length)), partes = await Promise.all(Array.from({ length: hilos }, async (_, h) => {
      const a = Math.floor(n * h / hilos), z = Math.floor(n * (h + 1) / hilos), mp4 = path.join(tmp, `p${h}.mp4`), [b, p] = await abrir();
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-threads', '1', mp4], { stdio: ['pipe', 'ignore', 'inherit'] }), fin = new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()));
      for (let i = a; i < z; i++) { const d = Buffer.from(await p.evaluate(t => __foto(t), i / FPS), 'base64'); if (!ff.stdin.write(d)) await new Promise(ok => ff.stdin.once('drain', ok)); if (!h && i % 150 === 0) console.log(`Grabando… ${Math.round(100 * (i - a) / (z - a))}%`); }
      ff.stdin.end(); await fin; await b.close(); return mp4;
    }));
    const l = path.join(tmp, 'partes.txt'); fs.writeFileSync(l, partes.map(p => `file '${p}'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, '-i', m4a, '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', salida]);
  } finally { srv.close(); }
}
module.exports = { construir, cronometrar, hacer, grabar };
