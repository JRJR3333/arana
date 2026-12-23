// node ajedrez/pruebas/partidas.js — traer las partidas de chess.com por meses, sin repetir los cerrados, y contar por periodo (sin internet)
const D = require('../partidas.js');
const fallo = m => { console.log('FALLO:', m); process.exit(1); };
const hoy = Math.floor(Date.now() / 1000), d = new Date(), base = 'https://api.chess.com/pub/player/yo/games';
const mes = k => { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - k, 1)); return `${base}/${x.getUTCFullYear()}/${String(x.getUTCMonth() + 1).padStart(2, '0')}`; };
const partida = (id, fin, blancas, res, eco) => ({ url: 'u' + id, rules: 'chess', time_class: 'rapid', end_time: fin, white: { username: blancas ? 'Yo' : 'Otro', rating: 1476, result: res === '1-0' ? 'win' : res === '0-1' ? 'resigned' : 'agreed' }, black: { username: blancas ? 'Otro' : 'Yo', rating: 1400, result: res === '0-1' ? 'win' : res === '1-0' ? 'resigned' : 'agreed' },
  eco: 'https://www.chess.com/openings/' + eco, pgn: `[Result "${res}"]\n[ECO "C45"]\n[Link "https://x/${id}"]\n\n1. e4 e5 ${res}` });
const M = {}; M[mes(0)] = [partida(1, hoy - 60, true, '1-0', 'Scotch-Game-Classical-Variation-5.Nxc6-bxc6'), Object.assign(partida(9, hoy, true, '1-0', 'x'), { rules: 'chess960' })];
M[mes(4)] = [partida(2, hoy - 120 * 86400, false, '1-0', 'Caro-Kann-Defense-Advance-Variation')]; M[mes(30)] = [partida(3, hoy - 900 * 86400, false, '1/2-1/2', 'Caro-Kann-Defense')];
let pedidos = [], freno = false;
const red = async u => { pedidos.push(u); if (freno) return { ok: false, status: 429 }; return { ok: true, status: 200, json: async () => /archives$/.test(u) ? { archives: Object.keys(M).sort() } : { games: M[u] } }; };
const op = id => ({ desde: D.desdeDe(id), fetch: red, pausa: 0 });
(async () => {
  let r = await D.sincronizar('Yo', op('7')); if (r.nuevas !== 1 || !r.completo) fallo('7 días: ' + JSON.stringify(r));
  if (pedidos.includes(mes(30))) fallo('pide meses que no hacen falta');
  r = await D.sincronizar('yo ', op('todo')); if (r.nuevas !== 2) fallo('siempre: ' + JSON.stringify(r));
  pedidos = []; r = await D.sincronizar('Yo', op('todo')); if (r.nuevas || pedidos.length !== 2) fallo('vuelve a pedir meses cerrados: ' + pedidos);
  M[mes(0)].push(partida(4, hoy - 10, false, '0-1', 'Undefined')); r = await D.sincronizar('Yo', op('7')); if (r.nuevas !== 1) fallo('no ve la partida nueva');
  freno = true; try { await D.sincronizar('Yo', op('7')); fallo('no avisa del freno'); } catch (e) { if (!(e instanceof D.Freno)) fallo(e.message); } freno = false;
  for (const [id, n] of [['7', 2], ['90', 2], ['365', 3], ['todo', 4]]) { const l = await D.lista({ desde: D.desdeDe(id), usuario: 'YO' }); if (l.length !== n) fallo(`periodo ${id}: ${l.length}, esperaba ${n}`); }
  const R = D.resumen(await D.lista({ usuario: 'yo' }));
  if (R.total.g !== 2 || R.total.t !== 1 || R.total.p !== 1 || R.aperturas[0][0].nombre !== 'Escocesa' || R.aperturas[1][0].nombre !== 'Caro-Kann' || R.aperturas[1][0].n !== 2) fallo('resumen ' + JSON.stringify(R));
  if (!/1\. e4/.test(await D.pgn('u1'))) fallo('pgn'); if (await D.alDia('Yo', { fetch: red }) !== null) fallo('alDia repite el mismo día');
  console.log('partidas: bien');
})();
