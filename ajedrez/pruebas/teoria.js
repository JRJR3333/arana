// Prueba de la teoría del profesor: node ajedrez/pruebas/teoria.js [--sf]
// Cada tema tiene jugadas legales, señales bien escritas, prácticas que se pueden resolver, y su vídeo (.json y .m4a) al día.
// Con --sf, además, Stockfish comprueba las jugadas marcadas como buenas o malas y las prácticas (tarda un par de minutos).
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), A = path.join(__dirname, '..');
const M = require(A + '/motor.js'), P = require(A + '/profesor.js'), G = require(A + '/clases/tres/guion.js'), T = require(A + '/teoria/temas.js');
let fallos = 0; const mal = m => { fallos++; console.log('✗', m); };
const jugar = (pos, s) => { const ls = M.legal(pos), q = s.split(' ')[0].replace(/[+#]/g, ''), m = ls.find(x => M.san(pos, x, ls).replace(/[+#]/g, '') === q); if (!m) throw new Error(`jugada ilegal ${s} en ${pos.fen()}`); const san = M.san(pos, m, ls); if (/#/.test(s) !== /#/.test(san)) throw new Error(`${s} debería escribirse ${san}`); pos.make(m); return m; };
const inicio = p => { const pos = new M.Pos(T.esFen(p) ? p : undefined); if (!T.esFen(p)) for (const s of T.jugadas(p)) jugar(pos, s); return pos; };
const mapas = [], marcadas = [], pract = [], ids = new Set(), DIR = A + '/teoria/', sinVideo = process.argv.includes('--sin-video');
for (const t of T.TEMAS) {
  if (ids.has(t.id)) mal(`${t.id}: repetido`); ids.add(t.id);
  if (!T.GRUPOS.some(g => g.id === t.grupo)) mal(`${t.id}: grupo desconocido`);
  if (!t.escenas && !t.clase) mal(`${t.id}: sin escenas ni clase`);
  try {
    if (t.escenas) {
      if (t.resumen.length !== 3) mal(`${t.id}: el resumen tiene tres ideas`);
      const E = G.construir(T.guion(t, M));
      for (const e of E) { const pos = new M.Pos(e.fen); for (const g of e.golpes) for (const m of g.movs) { if (m.nota) marcadas.push({ id: t.id, fen: pos.fen(), san: m.san, u: m.u, nota: m.nota }); pos.make(M.parseUci(pos, m.u)); } }
      if (!sinVideo) {
        if (!fs.existsSync(DIR + t.id + '.m4a')) mal(`${t.id}: falta el audio (node ajedrez/teoria/hacer.js ${t.id})`);
        const C = JSON.parse(fs.readFileSync(DIR + t.id + '.json', 'utf8'));
        if (JSON.stringify(E.map(e => [e.fen, e.titulo, e.fijate, e.moves])) !== JSON.stringify(C.escenas.map(e => [e.fen, e.titulo, e.fijate, e.moves]))) mal(`${t.id}: el vídeo no coincide con el tema (vuelva a ejecutar hacer.js ${t.id})`);
      }
    }
    for (const p of t.practicas) {
      const pos = inicio(p.pos), yo = p.yo == null ? pos.side : p.yo; pract.push({ id: t.id, p, fen: pos.fen(), yo });
      if (p.haz === 'linea') { const s = T.jugadas(p.sol); let k = 0; for (const x of s) { const mia = pos.side === yo; jugar(pos, x); if (mia) k++; } if (!k) mal(`${t.id}: práctica sin jugadas suyas`); if (pos.side === yo) mal(`${t.id}: «${p.t}» acaba con una jugada del rival`); }
      else if (!['mate', 'corona', 'tablas'].includes(p.haz)) mal(`${t.id}: práctica «${p.haz}»`);
    }
    if (t.mapa) {
      const vals = []; mapas.push({ id: t.id, yo: t.yo, vals });
      for (const [j, pct, valor, quiere, linea, haz] of t.mapa.filas) {
        const pos = inicio(t.mapa.base); if (pos.side === t.yo) mal(`${t.id}: en el mapa tiene que tocarle al rival`);
        if (T.jugadas(linea)[0] !== j) mal(`${t.id}: la línea del mapa no empieza por ${j}`); if (!['mejor', 'normal', 'floja'].includes(valor) || !(pct >= 0) || !quiere || !haz) mal(`${t.id}: fila del mapa incompleta (${j})`);
        T.jugadas(linea).forEach((s, i) => { jugar(pos, s); if (i === 0) vals.push({ j, valor, fen: pos.fen() }); }); vals[vals.length - 1].fin = pos.fen(); vals[vals.length - 1].finLado = pos.side;
      }
    }
  } catch (e) { mal(`${t.id}: ${e.message}`); }
}
const fin = () => { console.log(fallos ? `${fallos} fallos` : `Teoría bien: ${T.TEMAS.length} temas, ${pract.length} prácticas, ${marcadas.length} jugadas con nota.`); process.exit(fallos ? 1 : 0); };
if (!process.argv.includes('--sf')) fin();
(async () => {
  const ch = spawn(process.execPath, [A + '/stockfish/stockfish-19-lite-single.js'], { stdio: 'pipe' }), u = P.crearUCI(s => ch.stdin.write(s + '\n')); let buf = '';
  ch.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { u.recibir(buf.slice(0, i)); buf = buf.slice(i + 1); } });
  await u.iniciar(); const memo = {};
  // valoración para el que mueve en fen
  const val = async fen => { if (memo[fen] == null) { const p = new M.Pos(fen), f = M.fin(p); if (f) memo[fen] = f.motivo === 'mate' ? -10000 : 0; else { const e = await u.evaluar(fen, 16); memo[fen] = e.mate != null ? (e.mate > 0 ? 10000 - e.mate : -10000 - e.mate) : e.cp; } } return memo[fen]; };
  const tras = async (fen, uci) => { const p = new M.Pos(fen); p.make(M.parseUci(p, uci)); return -(await val(p.fen())); };
  for (const m of marcadas) {
    const a = await val(m.fen), d = await tras(m.fen, m.u), pa = P.ganarPct(Math.max(-2000, Math.min(2000, a))), pd = P.ganarPct(Math.max(-2000, Math.min(2000, d))), c = pa - pd;
    if (m.nota[0] === '!' && m.nota !== '!?' ? c > 6 : /^\?\?$/.test(m.nota) ? c < 12 : m.nota === '?' ? c < 5 : false) mal(`${m.id}: ${m.san}${m.nota} va de ${a} a ${d}  (${m.fen})`);
  }
  for (const { id, p, fen, yo } of pract) {
    const pos = new M.Pos(fen), v = await val(fen);
    if (p.haz === 'linea') for (const x of T.jugadas(p.sol)) { const f = pos.fen(), mia = pos.side === yo, m = jugar(pos, x); if (mia) { const a = await val(f), d = -(await val(pos.fen())); if (P.ganarPct(Math.max(-2000, Math.min(2000, a))) - P.ganarPct(Math.max(-2000, Math.min(2000, d))) > 6) mal(`${id}: en «${p.t}», ${x} no es buena: de ${a} a ${d}`); } }
    else console.log(`  ${id} · ${p.haz} · ${p.t}: ${v}`);
  }
  // el mapa: ninguna respuesta «floja» puede ser mejor para el rival que una «mejor», y nuestra línea no puede dejarnos peor que -0,6
  for (const { id, yo, vals } of mapas) {
    for (const x of vals) { x.v = await val(x.fen); const f = await val(x.fin); x.f = x.finLado === yo ? f : -f; if (x.f < -60) mal(`${id}: la línea del mapa contra ${x.j} nos deja en ${x.f}`); }
    console.log(`  ${id} · mapa: ${vals.map(x => `${x.j} ${x.valor} ${x.v}→${x.f}`).join(' · ')}`);
    const m = Math.max(...vals.filter(x => x.valor === 'mejor').map(x => x.v)), fl = Math.min(...vals.filter(x => x.valor === 'floja').map(x => x.v)); if (fl < m) mal(`${id}: una «floja» (${fl}) sale mejor que una «mejor» (${m})`);
  }
  ch.kill(); fin();
})();
