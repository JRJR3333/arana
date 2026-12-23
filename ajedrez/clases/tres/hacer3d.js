/* Convierte un guion 3D (formato: 3) en una clase, con su voz y su vídeo. Se llama desde ../hacer.js.
   Cómo se escribe un guion: arriba de guion.js. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync, spawn } = require('child_process');
const DIR = path.join(__dirname, '..'), { construir, cronometrar, frasesDe } = require('./guion.js');
const FPS = 30;
const PIPER = `import sys, json, wave
try: from piper_tts import PiperVoice, SynthesisConfig
except ImportError: from piper import PiperVoice, SynthesisConfig
v = PiperVoice.load(sys.argv[1]); c = SynthesisConfig(length_scale=0.96)
for x in json.load(sys.stdin):
    with wave.open(x['crudo'], 'wb') as w: v.synthesize_wav(x['txt'], w, syn_config=c)`;
/* suelto: un vídeo que no es una clase (partida.js); no escribe nada en clases/. carpeta: dónde se escribe (la teoría, en teoria/) */
async function hacer(F, resto, { voz, dur, suelto, carpeta }) {
  const nn = String(F.n).padStart(2, '0'), E = construir(F), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clase3d-')), modelo = voz(); let k = 0;
  // --prueba: sin voz, con duraciones calculadas, para ver los dibujos al momento
  const prueba = resto.includes('--prueba'), hechos = {};
  if (!prueba) {   // todas las frases de una vez: el modelo de voz solo se carga una vez
    const lista = frasesDe(E).map(txt => ({ txt, crudo: path.join(tmp, `c${k}.wav`), w: path.join(tmp, `v${k++}.wav`) }));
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
  const m4a = path.join(suelto ? tmp : carpeta || DIR, nn + '.m4a'); require('./sonido.js').mezclar({ audios, sonidos, total, tmp, salida: m4a, musica: F.musica !== false });
  if (!suelto) fs.writeFileSync(path.join(carpeta || DIR, nn + '.json'), JSON.stringify(C));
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
