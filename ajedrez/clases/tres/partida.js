/* Graba en 3D los errores de una partida de Juan, desde el ordenador:
     node ajedrez/clases/tres/partida.js JRJ3333 [--ritmo rapid] [--salto 0] [--depth 13] --video salida.mp4
     node ajedrez/clases/tres/partida.js --pgn partida.pgn --yo JRJ3333 --video salida.mp4
   --salto 1 es la penúltima partida. --puzles: en vez de explicar los errores, los pone como puzles. Con --prueba --fotos 3,12.5 carpeta saca fotogramas sin voz. */
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), P = require('../../profesor.js'), E = require('./errores.js'), { hacer } = require('./hacer3d.js'), { voz, dur } = require('../hacer.js');
const ar = process.argv.slice(2), op = (k, d) => { const i = ar.indexOf('--' + k); return i < 0 ? d : ar[i + 1]; };
(async () => {
  let pgn, yo = op('yo'), elo = null;
  if (op('pgn')) pgn = fs.readFileSync(op('pgn'), 'utf8');
  else { yo = ar[0]; const r = op('ritmo'), gs = (await P.partidasChessCom(yo, 60)).filter(g => !r || g.ritmo === r), g = gs[+op('salto', 0)]; if (!g) throw new Error('No hay partidas de ' + yo); pgn = g.pgn; elo = await P.estadisticasChessCom(yo).then(s => s.ritmos.rapid && s.ritmos.rapid.elo).catch(() => null); }
  const g = P.leerPGN(pgn)[0]; if (g.error) throw new Error(g.error); const lado = Math.max(0, P.ladoDe(g.tags, yo));
  const ch = spawn(process.execPath, [path.join(__dirname, '../../stockfish/stockfish-19-lite-single.js')]), u = P.crearUCI(s => ch.stdin.write(s + '\n')); let b = '';
  ch.stdout.on('data', d => { b += d; let i; while ((i = b.indexOf('\n')) >= 0) { u.recibir(b.slice(0, i)); b = b.slice(i + 1); } });
  await u.iniciar(); const an = await P.analizar(g, u, { lado, depth: +op('depth', 13), opciones: true }); ch.kill();
  elo = elo || P.eloDe(g.tags, lado); const rival = lado ? g.tags.White : g.tags.Black, F = ar.includes('--puzles') ? E.guionPuzles(an.jugadas.filter(j => j.texto).map(j => Object.assign({ previa: j.i ? g.ucis[j.i - 1] : null }, j)), lado, rival) : E.guionPartida(an, lado, { elo, nivel: P.nivel(elo) });
  if (!F) throw new Error('En esta partida no hay ningún puzle claro.');
  for (const e of F.escenas) { console.log(`— ${e.truco} · ${e.titulo}`); e.golpes.forEach(x => console.log('   ', x.voz)); }
  await hacer(F, ar, { voz, dur, suelto: true });
})().catch(e => { console.error(e.message || e); process.exit(1); });
