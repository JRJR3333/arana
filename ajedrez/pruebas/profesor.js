// node ajedrez/pruebas/profesor.js — el profesor lee PGN (chess.com, Lichess), analiza con Stockfish y explica los errores
const P = require('../profesor.js'), { spawn } = require('child_process'), path = require('path');
const PGN = `[Event "Live Chess"]
[Site "Chess.com"]
[White "JRJ3333"]
[Black "Rival"]
[Result "0-1"]
[ECO "C50"]

1. e4 {[%clk 0:09:58.4]} e5 {[%clk 0:09:57]} 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5?? (4. Nxd4 exd4) Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1

[Event "Otra"]
[White "A"]
[Black "jrj3333"]
[Result "1-0"]

1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6?? 4. Qxf7# 1-0`;
const fallo = m => { console.log('FALLO:', m); process.exit(1); };
const gs = P.leerPGN(PGN);
if (gs.length !== 2) fallo('esperaba 2 partidas, hay ' + gs.length);
for (const g of gs) if (g.error) fallo(g.error);
if (gs[0].ucis.length !== 14 || gs[1].ucis.length !== 7) fallo('jugadas mal contadas');
if (!gs[0].reloj || gs[0].reloj[0] !== 598.4 || gs[0].reloj[1] !== 597) fallo('reloj [%clk]');
if (P.ladoDe(gs[0].tags, 'jrj3333') !== 0 || P.ladoDe(gs[1].tags, 'JRJ3333') !== 1) fallo('ladoDe');
if (!P.leerPartida('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. 0-0 Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Nb8 10. d4 Nbd7').ucis.length === 20) fallo('enroque 0-0 / Nbd7');
const ch = spawn(process.execPath, [path.join(__dirname, '../stockfish/stockfish-19-lite-single.js')], { stdio: 'pipe' });
const uci = P.crearUCI(s => ch.stdin.write(s + '\n'));
let buf = ''; ch.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { uci.recibir(buf.slice(0, i)); buf = buf.slice(i + 1); } });
(async () => {
  const t = setTimeout(() => fallo('Stockfish no responde'), 120000);
  await uci.iniciar();
  const a = await P.analizar(gs[0], uci, { lado: 0, depth: 10, opciones: true });
  const b = await P.analizar(gs[1], uci, { lado: 1, depth: 10, opciones: true });
  clearTimeout(t); ch.kill();
  for (const [n, r] of [['1', a], ['2', b]]) {
    console.log(`partida ${n}: precisión ${r.resumen[0].precision}% / ${r.resumen[1].precision}%`);
    for (const j of r.jugadas.filter(j => j.texto)) console.log(`  ${j.num}${j.lado ? '…' : '.'} ${P.sanES(j.san)} → ${P.TIPO[j.tipo].txt} (${j.caida}) [${j.causa}] ${j.texto}`);
  }
  const cf7 = a.jugadas[8];
  if (cf7.tipo !== 'grave' || cf7.uci !== 'e5f7') fallo('5.Nxf7 debería ser un error grave');
  const nf6 = b.jugadas[5];
  if (nf6.tipo !== 'grave' || nf6.causa !== 'mate-permitido') fallo('3…Nf6 debería ser error grave que permite mate');
  // un cambio de damas a medias no es perder la dama (0.65.0): …Dxc3 Cxc3
  if (P.materialTras('r1b1kbnr/ppp2ppp/2p5/4P3/1q6/2QB4/PPP2PPP/RNB1K2R b KQkq - 0 7', ['b4c3'], 1, 0) !== P.material(new (require('../motor.js').Pos)('r1b1kbnr/ppp2ppp/2p5/4P3/1q6/2QB4/PPP2PPP/RNB1K2R b KQkq - 0 7'), 0)) fallo('materialTras corta a mitad de un cambio');
  // los vídeos en 3D: cada error y la partida entera dan un guion con jugadas legales, voz y tiempos
  const E = require('../clases/tres/errores.js'), G = require('../clases/tres/guion.js');
  const tiempos = F => { const es = G.construir(F), { total } = G.cronometrar(es, x => ({ archivo: x, dur: x.length / 14 })); if (!(total > 5)) fallo('guion 3D sin duración'); return es; };
  for (const [r, l] of [[a, 0], [b, 1]]) { tiempos(E.guionPartida(r, l, { elo: 1476 })); for (const j of r.jugadas.filter(j => j.texto)) tiempos(E.guionError(j)); }
  // 0.70.0: explicar no pregunta («¿qué harías?» solo en los puzles), y cada jugada buena lleva su idea
  const dicho = F => F.escenas.flatMap(e => e.golpes.map(g => g.voz)).join(' ');
  for (const [r, l] of [[a, 0], [b, 1]]) for (const F of [E.guionPartida(r, l, { elo: 1476 }), ...r.jugadas.filter(j => j.texto).map(j => E.guionError(j))]) if (/harías|jugarías|¿la ves/i.test(dicho(F)) || F.escenas.some(e => e.golpes.some(g => g.pausa))) fallo('una explicación no debe preguntar: ' + dicho(F));
  if (!(nf6.opciones && nf6.opciones.length && nf6.opciones[0].uci === nf6.mejor)) fallo('faltan las opciones buenas de 3…Cf6');
  if (!/La idea es .*mate|La idea es .*rey/.test(dicho(E.guionError(nf6))) || !/Tu jugada permitía el mate/.test(dicho(E.guionError(nf6)))) fallo('3…Cf6: falta la idea de la jugada buena: ' + dicho(E.guionError(nf6)));
  if (!/¿Qué jugada harías\?/.test(dicho(E.guionPuzles([Object.assign({}, nf6, { opciones: nf6.opciones.slice(0, 1) })], 1, 'A')))) fallo('el puzle no pregunta');
  const I = require('../ideas.js'), id = (f, u, pv, o) => I.ideas(f, u, pv || [u], o).map(x => x.k).join(' ');
  if (!/enroque/.test(id('r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', 'e1g1'))) fallo('idea: enroque');
  if (!/^ataca( |$)/.test(id('r3k3/8/8/3N4/8/8/8/4K3 w - - 0 30', 'd5c7')) && !/ataca|jaque/.test(id('r3k3/8/8/3N4/8/8/8/4K3 w - - 0 30', 'd5c7'))) fallo('idea: doble');
  if (I.cubre(new (require('../motor.js').Pos)('4k3/5n2/8/8/8/8/4r3/6K1 b - - 0 1'), 20, 101)) fallo('la torre de e2 no defiende f7');
  if (!tiempos(E.guionError(nf6)).some(e => e.golpes.some(g => g.movs.some(m => m.mate)))) fallo('el vídeo 3D de 3…Nf6 debería enseñar el mate');
  console.log('profesor: bien');
})();
