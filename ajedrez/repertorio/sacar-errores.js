// node ajedrez/repertorio/sacar-errores.js partidas.json[.gz] [profundidad]  →  ajedrez/repertorio/errores.js
// Lo que cuentan los vídeos además de las notas (0.73.0): en cada posición del repertorio, qué jugadas malas se han hecho de verdad en
// las partidas de Juan (él o sus rivales, que son de su nivel), cuánto cuestan y cómo se castigan según Stockfish; y cómo puede
// seguir cada línea. partidas.json es una lista con el «pgn» de cada partida de chess.com. Si cambian las líneas, se vuelve a hacer.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { spawn } = require('child_process');
const M = require('../motor.js'), P = require('../profesor.js'), R = require('./entreno.js'), I = require('../ideas.js'), { APERTURAS } = require('./lineas.js');
const [archivo, prof] = [process.argv[2], +process.argv[3] || 16], YO = 'JRJ3333';
const crudo = fs.readFileSync(archivo), juegos = JSON.parse(/\.gz$/.test(archivo) ? zlib.gunzipSync(crudo) : crudo);
const aps = APERTURAS.map(R.preparar), pos = new Map();   // epd → { fen, suya, buenas: jugadas del repertorio, veces: { uci: [total, de Juan] } }
for (const a of aps) for (const l of a.lineas) for (const j of l.jugadas) { const k = (j.suya ? 's' : 'r') + j.epd, x = pos.get(k) || pos.set(k, { k, epd: j.epd, fen: j.fen, suya: j.suya, buenas: new Set(), veces: {} }).get(k); x.buenas.add(j.uci); }
const porEpd = new Map(); for (const x of pos.values()) (porEpd.get(x.epd) || porEpd.set(x.epd, []).get(x.epd)).push(x);
let n = 0;
for (const g of juegos) {
  const p = P.leerPGN(g.pgn)[0]; if (!p || p.error || !p.ucis || /SetUp/.test(g.pgn)) continue; n++;
  const lado = Math.max(0, P.ladoDe(p.tags, YO)), q = new M.Pos(M.INICIO);
  for (let i = 0; i < Math.min(p.ucis.length, 30); i++) { const m = M.parseUci(q, p.ucis[i]); if (!m) break; for (const x of porEpd.get(R.epd(q)) || []) { const v = x.veces[p.ucis[i]] || (x.veces[p.ucis[i]] = [0, 0]); v[0]++; if (q.side === lado) v[1]++; } q.make(m); }
}
console.log(`${n} partidas, ${pos.size} posiciones.`);
const val = e => e.mate != null ? (e.mate > 0 ? 3000 : -3000) : e.cp;
/* Jugadas que «salen solas»: comer algo o sacar una pieza; sirven cuando en sus partidas no hay ningún error en esa posición */
const natural = (q, m) => { const t = q.b[M.mFrom(m)] & 7; return ((m >> 17) & 3) || ((t === 2 || t === 3) && M.mFrom(m) >> 4 === (q.side ? 7 : 0)); };
async function mirar(u, x) {
  const base = val(await u.evaluar(x.fen, prof)), out = [], q = new M.Pos(x.fen);
  const una = async (uci, v) => {
    const d = new M.Pos(x.fen), m = M.parseUci(d, uci); d.make(m); if (M.fin(d)) return;
    const e = await u.evaluar(d.fen(), prof), pierde = base + val(e); if (pierde < (x.suya ? 80 : 110) || e.pv.length < 1) return;
    if (!v[0] && e.pv[0].slice(2, 4) === uci.slice(2, 4)) return;   // dejarse una pieza sin más no enseña nada
    out.push({ u: uci, n: v[0], yo: v[1], cp: Math.min(3000, pierde), queda: -val(e), mate: e.mate > 0 ? e.mate : 0, pv: e.pv.slice(0, 6) });
  };
  for (const [uci, v] of Object.entries(x.veces).filter(([u]) => !x.buenas.has(u)).sort((a, b) => b[1][0] - a[1][0]).slice(0, 7)) await una(uci, v);
  if (x.suya && !out.length) for (const m of M.legal(q).filter(m => natural(q, m) && !x.buenas.has(M.uci(m)) && !x.veces[M.uci(m)]).slice(0, 14)) { await una(M.uci(m), [0, 0]); }
  // primero lo que más puntos ha costado en total; de las inventadas, solo si son graves
  return out.filter(e => e.n || e.cp >= 180).sort((a, b) => (b.n + .2) * Math.min(b.cp, 500) - (a.n + .2) * Math.min(a.cp, 500)).slice(0, 2);
}
(async () => {
  const todas = [...pos.values()], finales = [...new Map(aps.flatMap(a => a.lineas.map(l => { const j = l.jugadas[l.jugadas.length - 1]; return [R.epd(new M.Pos(j.fenD)), j.fenD]; }))).entries()];
  const E = {}, S = {}; let i = 0, f = 0;
  await Promise.all(Array.from({ length: Math.max(1, require('os').cpus().length - 1) }, async () => {
    const ch = spawn(process.execPath, [path.join(__dirname, '../stockfish/stockfish-19-lite-single.js')], { stdio: 'pipe' }), u = P.crearUCI(s => ch.stdin.write(s + '\n')); let b = '';
    ch.stdout.on('data', d => { b += d; let q; while ((q = b.indexOf('\n')) >= 0) { u.recibir(b.slice(0, q)); b = b.slice(q + 1); } }); await u.iniciar();
    while (i < todas.length) { const x = todas[i++], r = await mirar(u, x); if (r.length) E[x.k] = r; if (i % 50 === 0) console.log(i, '/', todas.length); }
    while (f < finales.length) { const [k, fen] = finales[f++], e = await u.evaluar(fen, prof + 2); if (e.pv && e.pv.length) S[k] = { cp: val(e), pv: e.pv.slice(0, 6) }; }
    ch.kill();
  }));
  const orden = o => '{\n' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(o[k])).join(',\n') + '\n}';
  fs.writeFileSync(path.join(__dirname, 'errores.js'), `/* Hecho con sacar-errores.js (no se toca a mano): ${n} partidas, Stockfish a profundidad ${prof}.
   errores: 's' + posición si le toca a Juan, 'r' + posición si le toca al rival → [{ u: jugada, n: veces, yo: de Juan, cp: lo que pierde, queda: cómo queda quien la hace, mate, pv: el castigo }]
   sigue: posición final de una línea → { cp: para quien mueve, pv } */
(function (root) {
'use strict';
const D = { errores: ${orden(E)}, sigue: ${orden(S)} };
if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.RepertorioErrores = D;
})(typeof self !== 'undefined' ? self : this);
`);
  console.log(Object.keys(E).length, 'posiciones con errores,', Object.keys(S).length, 'finales.');
})();
