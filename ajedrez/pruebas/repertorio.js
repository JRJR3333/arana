// node ajedrez/pruebas/repertorio.js [--stockfish [profundidad]]
// El repertorio: jugadas legales, notas bien escritas, una sola respuesta de Juan por posición y, con --stockfish, que ninguna jugada suya sea mala.
'use strict';
const path = require('path'), { spawn } = require('child_process');
const M = require('../motor.js'), P = require('../profesor.js'), { APERTURAS, leerLinea } = require('../repertorio/lineas.js');
let fallos = 0; const mal = m => { fallos++; console.log('✗', m); };
const { epd } = require('../repertorio/entreno.js');
const ids = new Set(), posiciones = new Map(); let nl = 0;
for (const a of APERTURAS) {
  if (ids.has(a.id)) mal('id repetido: ' + a.id); ids.add(a.id);
  const resp = new Map(), usos = new Set();
  for (const [nombre, txt] of a.lineas) {
    nl++; const pos = new M.Pos(M.INICIO); let L; try { L = leerLinea(txt); } catch (e) { mal(`${a.id} · ${nombre}: ${e.message}`); continue; }
    let ruta = '';
    for (const j of L) {
      const ls = M.legal(pos), m = ls.find(x => M.san(pos, x, ls) === j.san), k = epd(pos), fen = pos.fen();
      if (!m) { mal(`${a.id} · ${nombre}: ${j.san} no es legal o está mal escrita tras ${ruta}`); break; }
      ruta += ' ' + j.san;
      const suya = pos.side === a.color;
      if (suya) { if (resp.has(k) && resp.get(k) !== j.san) mal(`${a.id} · ${nombre}: dos respuestas en la misma posición (${resp.get(k)} y ${j.san}) tras${ruta}`); resp.set(k, j.san); }
      pos.make(m); j.uci = M.uci(m);
      if (suya) posiciones.set(k + j.uci, { a, nombre, ruta, fen, fenD: pos.fen(), uci: j.uci });
      for (const f of j.flechas) if (f[0] === f[1]) mal(`${a.id}: flecha vacía`);
    }
    if (pos.side === a.color) { /* la línea acaba con el rival: se puede, pero la última jugada debería ser de Juan */ const ult = L[L.length - 1]; if (!ult.nota && a.color === 0) console.log(`  aviso: ${a.id} · ${nombre} acaba con jugada del rival`); }
    if (usos.has(ruta)) mal(`${a.id}: línea repetida ${nombre}`); usos.add(ruta);
  }
}
console.log(`${APERTURAS.length} aperturas, ${nl} líneas, ${posiciones.size} jugadas de Juan.`);
// el repaso, la comparación con partidas y el guion del vídeo de cada línea
{
  const R = require('../repertorio/entreno.js'), G = require('../clases/tres/guion.js'), aps = APERTURAS.map(R.preparar), T = {};
  for (const a of aps) for (const l of a.lineas) try { const E = G.construir(R.guionLinea(a, l)), v = E.flatMap(e => e.golpes.map(g => g.voz)).join(' '); if (/…|undefined|%|\b[CATDR]x?[a-h][1-8]/.test(v)) mal(`vídeo ${a.id} · ${l.nombre}: ${v.match(/.{0,20}(…|undefined|%|\b[CATDR]x?[a-h][1-8]).{0,20}/)[0]}`); } catch (e) { mal(`vídeo ${a.id} · ${l.nombre}: ${e.message}`); }
  for (const a of aps) try { if (a.mapa.length < 3 || a.otras.length < 2) mal(`${a.id}: falta qué estudiar`); const v = G.construir(R.guionResumen(a)).flatMap(e => e.golpes.map(g => g.voz)).join(' '); if (/…|undefined|%|\b[CATDR]x?[a-h][1-8]/.test(v)) mal(`resumen ${a.id}: ${v.match(/.{0,20}(…|undefined|%|\b[CATDR]x?[a-h][1-8]).{0,20}/)[0]}`); } catch (e) { mal(`resumen ${a.id}: ${e.message}`); }
  // los vídeos: ni cortos ni de más de 10 minutos, y sus errores (errores.js) legales y de posiciones que siguen en el repertorio
  const datos = require('../repertorio/errores.js'), dura = F => { const E = G.construir(F); return G.cronometrar(E, t => ({ archivo: '', dur: .3 + t.length * .066 })).total / 60; }, enUso = new Set(aps.flatMap(a => a.lineas.flatMap(l => l.jugadas.map(j => (j.suya ? 's' : 'r') + j.epd)))); let con = 0, min = 99, max = 0;
  for (const a of aps) for (const F of [...a.lineas.map(l => R.guionLinea(a, l)), R.guionResumen(a)]) { const m = dura(F); min = Math.min(min, m); max = Math.max(max, m); if (m > 10 || m < 1.5) mal(`vídeo ${a.id} · ${F.nombre}: ${m.toFixed(1)} minutos`); if (F.escenas.some(e => e.truco === 'ERROR TÍPICO')) con++; }
  for (const [k, v] of Object.entries(datos.errores)) { if (!enUso.has(k)) { mal(`errores.js: sobra ${k}; vuelve a hacer sacar-errores.js`); break; } for (const e of v) { const q = new M.Pos(k.slice(1) + ' - 0 1'); for (const u of [e.u, ...e.pv]) { const m = M.parseUci(q, u); if (!m) { mal(`errores.js: ${u} no es legal en ${k}`); break; } q.make(m); } } }
  console.log(`Vídeos de ${min.toFixed(1)} a ${max.toFixed(1)} minutos; ${con} con errores típicos.`);
  const ck = aps.find(a => a.id === 'carokann'), l = ck.lineas[0], js = l.jugadas.filter(j => j.suya), t0 = 1e12, D = 864e5;
  if (R.empieza(l, T) !== 1 || !R.estadoLinea(l, T, t0).nueva) mal('una línea nueva empieza en la primera jugada de Juan');
  for (const j of js) { R.anotar(T, l, j, true, t0); R.anotar(T, l, j, true, t0 + 1000); }
  if (R.estadoLinea(l, T, t0 + D / 2).toca || !R.estadoLinea(l, T, t0 + 2 * D).toca || R.estadoLinea(l, T, t0).pct !== 33) mal('repaso: acertar hoy toca mañana, y dos aciertos el mismo día cuentan uno');
  R.anotar(T, l, js[2], false, t0 + 5000); if (!R.estadoLinea(l, T, t0 + 6000).toca) mal('repaso: un fallo vuelve a tocar enseguida');
  const c = R.comparar(aps, [{ lado: 1, puntos: 0, sans: 'e4 c6 d4 d5 e5 c5 c3 Nc6 Nf3 Bg4 Be2'.split(' ') }, { lado: 1, puntos: 1, sans: 'd4 d5 c4 e6 Nc3 Nf6 a3'.split(' ') }, { lado: 0, puntos: 1, sans: 'e4 e5 d4 exd4'.split(' ') }]);
  if (c.sale.length !== 2 || !c.sale.some(x => x.jugada === 'Bg4' && x.toca[0] === 'cxd4') || c.nuevo.length !== 1 || c.nuevo[0].jugada !== 'a3') mal('comparar partidas: ' + JSON.stringify(c.sale.map(x => x.jugada)) + JSON.stringify(c.nuevo.map(x => x.jugada)));
  if (R.leerSuya('1. e4 c6 2. Cf3 d5 3.exd5 cxd5 4. d4 Ag4').join(' ') !== 'e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4') mal('leer una línea en español');
}
const i = process.argv.indexOf('--stockfish');
if (i < 0) { console.log(fallos ? fallos + ' fallos' : 'repertorio: bien'); process.exit(fallos ? 1 : 0); }
(async () => {
  const prof = +process.argv[i + 1] || 16, todas = [...posiciones.values()], N = Math.max(1, require('os').cpus().length - 1);
  const val = e => e.mate != null ? (e.mate > 0 ? 9999 : -9999) : e.cp; let k = 0; const out = [];
  await Promise.all(Array.from({ length: N }, async () => {
    const ch = spawn(process.execPath, [path.join(__dirname, '../stockfish/stockfish-19-lite-single.js')], { stdio: 'pipe' }), u = P.crearUCI(s => ch.stdin.write(s + '\n'));
    let b = ''; ch.stdout.on('data', d => { b += d; let q; while ((q = b.indexOf('\n')) >= 0) { u.recibir(b.slice(0, q)); b = b.slice(q + 1); } });
    await u.iniciar();
    while (k < todas.length) { const p = todas[k++], e1 = await u.evaluar(p.fen, prof), fin = M.fin(new M.Pos(p.fenD)), e2 = fin ? { cp: 0 } : await u.evaluar(p.fenD, prof); out.push({ ...p, antes: val(e1), tras: -val(e2), mejor: e1.pv.slice(0, 3).join(' ') }); }
    ch.kill();
  }));
  const linea = p => `${p.a.id} · ${p.nombre}:${p.ruta.split(' ').slice(-5).join(' ')}  ${p.antes} → ${p.tras}  (mejor ${p.mejor})`;
  for (const p of out.sort((a, b) => (b.antes - b.tras) - (a.antes - a.tras))) { const c = p.antes - p.tras; if ((c >= 90 && p.tras < 250) || p.tras < -110) mal(linea(p)); else if ((c >= 45 && p.tras < 250) || p.tras < -80) console.log('  revisar:', linea(p)); }
  console.log(fallos ? fallos + ' fallos' : 'repertorio: bien con Stockfish'); process.exit(fallos ? 1 : 0);
})();
