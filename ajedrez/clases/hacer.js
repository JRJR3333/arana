// Hace una clase del profesor: node ajedrez/clases/hacer.js ajedrez/clases/fuentes/NN-tema.js [--video salida.mp4]
// 1) comprueba las jugadas con motor.js, 2) pone la voz (Piper, voz es-carlfm-x-low, la que eligió Juan),
// 3) escribe clases/NN.json y clases/NN.m4a y la apunta en clases/indice.json, 4) con --video graba el .mp4 con Chromium (Playwright).
// Desde la 0.64.0 las clases nuevas son en 3D: el guion lleva «formato: 3» y se escribe como explica tres/guion.js.
// Necesita python3 con piper-tts (pip install piper-tts) y ffmpeg. La voz se descarga sola de GitHub la primera vez.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const DIR = __dirname, M = require(path.join(DIR, '..', 'motor.js'));
const VOZ_URL = 'https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-es-carlfm-x-low.tar.gz';
const VOZ_DIR = process.env.ARANA_VOZ_DIR || path.join(os.homedir(), '.arana-voz'), VOZ = path.join(VOZ_DIR, 'es-carlfm-x-low.onnx');
const limpio = s => s.replace(/[+#!?]/g, '');
function linea(sans, fen) {
  const pos = new M.Pos(fen), ucis = [], fens = [pos.fen()], out = [];
  for (const s of sans) { const ls = M.legal(pos), m = ls.find(x => limpio(M.san(pos, x, ls)) === limpio(s)); if (!m) throw new Error(`Jugada ilegal ${s} en ${pos.fen()}`); ucis.push(M.uci(m)); out.push(M.san(pos, m, ls)); pos.make(m); fens.push(pos.fen()); }
  return { ucis, fens, sans: out };
}
const CASILLA = /^[a-h][1-8]$/;
function construir(F) {
  if (F.formato === 3) return require('./tres/hacer3d.js').construir(F);
  return F.escenas.map((o, i) => {
    const pre = linea(o.pre || []), fen = pre.fens[pre.fens.length - 1], an = linea(o.an || [], fen);
    for (const [a, b, c] of o.flechas || []) if (!CASILLA.test(a) || !CASILLA.test(b) || !/^[gro]$/.test(c)) throw new Error(`Escena ${i}: flecha mal escrita ${a} ${b} ${c}`);
    for (const m of o.marcas || []) if (!CASILLA.test(m)) throw new Error(`Escena ${i}: casilla mal escrita ${m}`);
    if (!o.voz || !o.titulo) throw new Error(`Escena ${i}: falta título o voz`);
    return { titulo: o.titulo, texto: o.texto || '', voz: o.voz, presans: pre.sans, fen, ult: pre.ucis[pre.ucis.length - 1] || null, moves: an.ucis, sans: an.sans,
      flechas: o.flechas || [], marcas: o.marcas || [], tono: o.tono || '', pausa: o.pausa || 0, min: o.min || 0 };
  });
}
function voz() {
  if (fs.existsSync(VOZ)) return VOZ;
  fs.mkdirSync(VOZ_DIR, { recursive: true }); const tgz = path.join(VOZ_DIR, 'voz.tar.gz');
  execFileSync('curl', ['-sSL', '-o', tgz, VOZ_URL]); execFileSync('tar', ['xzf', tgz, '-C', VOZ_DIR]); fs.unlinkSync(tgz); return VOZ;
}
const dur = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
// La pone (o la cambia) en clases/indice.json
function apuntar(C) {
  const nn = String(C.n).padStart(2, '0');
  const idxF = path.join(DIR, 'indice.json'), idx = fs.existsSync(idxF) ? JSON.parse(fs.readFileSync(idxF, 'utf8')) : [];
  const item = { n: C.n, tema: C.tema, titulo: C.titulo, nombre: C.nombre, duracion: C.duracion, fecha: new Date().toISOString().slice(0, 10) }; if (C.formato) item.formato = C.formato;
  const k = idx.findIndex(x => x.n === C.n); if (k >= 0) idx[k] = Object.assign(idx[k], item, { fecha: idx[k].fecha }); else idx.push(item); idx.sort((a, b) => a.n - b.n);
  fs.writeFileSync(idxF, JSON.stringify(idx, null, 1) + '\n');
  console.log(`Clase ${nn}: ${C.escenas.length} escenas, ${C.duracion} s → ${nn}.json y ${nn}.m4a`);
}
async function main() {
  const [, , fuente, ...resto] = process.argv; if (!fuente) { console.error('Uso: node hacer.js fuentes/NN-tema.js [--video salida.mp4]'); process.exit(1); }
  const F = require(path.resolve(fuente));
  if (F.formato === 3) { const C3 = await require('./tres/hacer3d.js').hacer(F, resto, { voz, dur }); if (C3) apuntar(C3); return; }
  const nn = String(F.n).padStart(2, '0'), C = { n: F.n, tema: F.tema, titulo: F.titulo, nombre: F.nombre, yo: F.yo, rival: F.rival, juan: F.juan, reloj: F.reloj || '10:00', escenas: construir(F) };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clase-')), modelo = voz();
  C.escenas.forEach((e, i) => { const w = path.join(tmp, i + '.wav'); execFileSync('python3', ['-m', 'piper', '-m', modelo, '-f', w, '--sentence-silence', '0.25'], { input: e.voz, stdio: ['pipe', 'ignore', 'ignore'] }); e.vozDur = +dur(w).toFixed(3); });
  // la voz de cada escena empieza RETRASO_VOZ segundos después de la escena (igual que en dibujo.js)
  const { tiempos, RETRASO_VOZ } = require('./dibujo.js').ClaseAjedrez, TOTAL = tiempos(C);
  const ins = [], fil = []; C.escenas.forEach((e, i) => { ins.push('-i', path.join(tmp, i + '.wav')); const ms = Math.round((e.t + RETRASO_VOZ) * 1000); fil.push(`[${i}]adelay=${ms}|${ms}[a${i}]`); });
  const mezcla = fil.join(';') + ';' + C.escenas.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${C.escenas.length}:normalize=0,apad,atrim=0:${TOTAL.toFixed(2)}[out]`;
  const m4a = path.join(DIR, nn + '.m4a'); execFileSync('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', mezcla, '-map', '[out]', '-ac', '1', '-c:a', 'aac', '-b:a', '24k', m4a]);
  C.duracion = +TOTAL.toFixed(1); for (const e of C.escenas) { delete e.t; delete e.dur; }
  fs.writeFileSync(path.join(DIR, nn + '.json'), JSON.stringify(C));
  apuntar(C);
  const iv = resto.indexOf('--video'); if (iv >= 0) await video(C, resto[iv + 1] || path.join(tmp, nn + '.mp4'), m4a, tmp);
  fs.rmSync(tmp, { recursive: true, force: true });
}
async function video(C, salida, m4a, tmp) {
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  const js = f => fs.readFileSync(path.join(DIR, f), 'utf8');
  await p.setContent(`<canvas id="cv" width="720" height="1280"></canvas><script>${js('../piezas.js')}<\/script><script>${js('dibujo.js')}<\/script><script>window.CLASE=${JSON.stringify(C)};window.__c=ClaseAjedrez.Clase(document.getElementById('cv'),CLASE)<\/script>`);
  await p.waitForFunction(() => __c.listo()); const T = await p.evaluate(() => __c.TOTAL), fr = path.join(tmp, 'fr'); fs.mkdirSync(fr);
  for (let i = 0, n = Math.ceil(T * 30); i < n; i++) { const d = await p.evaluate(t => { __c.draw(t); return document.getElementById('cv').toDataURL('image/jpeg', .9); }, i / 30); fs.writeFileSync(path.join(fr, String(i).padStart(5, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', path.join(fr, '%05d.jpg'), '-i', m4a, '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-shortest', '-movflags', '+faststart', salida]);
  console.log('Vídeo:', salida);
}
module.exports = { construir, linea, voz, dur };
if (require.main === module) main().catch(e => { console.error(e.message || e); process.exit(1); });
