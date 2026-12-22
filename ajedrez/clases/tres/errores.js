/* Los vídeos en 3D de los errores de Juan (0.65.0, lo pidió él): convierte un error que encontró profesor.js
   en escenas de guion.js. Todo lo que dice sale del análisis de Stockfish o se comprueba aquí con motor.js. */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports, M = NODE ? require('../../motor.js') : root.AjedrezMotor, P = NODE ? require('../../profesor.js') : root.Profesor;
const TITULO = { 'mate-permitido': 'Cuidado con el mate', 'mate-perdido': 'Tenías mate', 'pieza-colgada': 'Dejas una pieza', 'material-perdido': 'No viste su amenaza', 'captura-perdida': 'Había una pieza gratis', 'tactica-perdida': 'Había una táctica', posicion: 'Había algo mejor' };
const FIJATE = {
  'mate-permitido': 'Antes de mover: ¿qué jaques me puede dar él?', 'mate-perdido': 'Si su rey está expuesto, mira todos los jaques.', 'pieza-colgada': 'Antes de soltar la pieza: ¿quién la defiende?',
  'material-perdido': 'Su última jugada esconde una idea: búscala.', 'captura-perdida': 'En cada jugada: ¿tiene alguna pieza sin defensa?', 'tactica-perdida': 'Jaques, capturas y amenazas, en ese orden.', posicion: 'Compara dos jugadas antes de elegir.'
};
const tipo = (pos, s) => pos.b[s] & 7, cas = M.sqName, puntos = n => n + (n === 1 ? ' punto' : ' puntos'), su = (t, x) => `${x} ${P.NOMBRE[t]}`, mayus = s => s[0].toUpperCase() + s.slice(1);
// El que acaba de comer en esa casilla, ¿puede ser comido? (si no, la pieza no tenía defensa)
function defendida(fen, uci) { const p = new M.Pos(fen), m = M.parseUci(p, uci); p.make(m); return M.legal(p).some(x => M.mTo(x) === M.mTo(m)); }
// Las piezas del rival (no peones) que ataca la pieza que acaba de llegar a «sq»; con jaque no se mira
function ataca(fen, sq) {
  const p = new M.Pos(fen); if (M.inCheck(p)) return []; const f = fen.split(' '); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-';
  try { const q = new M.Pos(f.join(' ')), v = new Set(); for (const m of M.legal(q)) if (M.mFrom(m) === sq && tipo(q, M.mTo(m)) > 1) v.add(M.mTo(m)); return [...v].map(s => ({ s, t: tipo(q, s) })).sort((a, b) => b.t - a.t).slice(0, 2); } catch (e) { return []; }
}
/* Una línea de jugadas, dicha: «caballo a f3, y dama come en e4», con su marca | en cada una */
function linea(fen, ucis) {
  const p = new M.Pos(fen), an = [], d = []; let mate = false;
  for (const u of ucis) { const m = M.parseUci(p, u); if (!m) break; const s = P.decir(p, m); d.push('|' + s.replace(/, jaque mate$/, '').replace(/, jaque$/, ', jaque')); if (/mate$/.test(s)) mate = true; an.push(u); p.make(m); }
  return { an, mate, fen: p.fen(), txt: d.length > 1 ? d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1] : d[0] || '' };
}
const mitad = l => { const out = []; for (let i = 0; i < l.length; i += 2) out.push(l.slice(i, i + 2)); return out; };
/* Los golpes de una línea larga, de dos en dos jugadas para que dé tiempo a verlas */
function golpesLinea(fen, ucis, prefijo, notaFin) {
  const g = []; let f = fen; mitad(ucis).forEach((par, k) => { const l = linea(f, par); if (!l.an.length) return; if (l.mate && notaFin) l.an[l.an.length - 1] += ' ' + notaFin; g.push({ voz: `${k ? 'Luego, ' : prefijo}${l.txt}.${l.mate ? ' ¡Jaque mate!' : ''}`, an: l.an, cam: 'medio' }); f = l.fen; }); return g;
}
function escenasError(j, etiqueta) {
  const T = P.TIPO[j.tipo], c = j.causa, quien = j.lado ? 'negras' : 'blancas', pos = new M.Pos(j.fen), m = M.parseUci(pos, j.uci), mejor = j.mejor && j.mejor !== j.uci ? M.parseUci(pos, j.mejor) : 0, resp = j.respuesta || [];
  const antes = P.comoVa(j.cpAntes, j.lado), tras = P.comoVa(j.cpDespues, j.lado), perdiste = ['mate-perdido', 'captura-perdida', 'tactica-perdida'].includes(c);
  const A = { truco: etiqueta || T.txt.toUpperCase(), titulo: TITULO[c], fijate: FIJATE[c], tono: 'r', desde: j.fen, ult: j.previa || null, golpes: [] }, a = A.golpes;
  a.push({ voz: `Jugada ${j.num}. Juegas con ${quien}. ¿Qué harías tú?`, cam: 'general', pausa: 3 });
  a.push({ voz: `Jugaste |${P.decir(pos, m)}. ${{ grave: 'Es un error grave.', error: 'Es un error.', imprecision: 'Es una imprecisión.' }[j.tipo]}`, an: [`${j.uci} ${T.marca}`], cam: 'medio' });
  if (j.apuro) a.push({ voz: `${Math.round(j.reloj) === 1 ? 'Te quedaba solo 1 segundo' : `Te quedaban solo ${Math.round(j.reloj)} segundos`}. Con prisa se ven menos cosas.`, cam: 'medio' });
  else if (j.deprisa) a.push({ voz: `La jugaste muy deprisa. Con un momento más, quizá lo ves.`, cam: 'medio' });
  if (!perdiste && resp.length) {
    const d = new M.Pos(j.fenDespues), r = M.parseUci(d, resp[0]), de = cas(M.mFrom(r)), al = cas(M.mTo(r)), pz = tipo(d, M.mTo(r)), quienMueve = su(tipo(d, M.mFrom(r)), 'su');
    if (c === 'mate-permitido') {
      const n = j.evDespues.mate, rey = cas(buscarRey(d, j.lado));
      a.push({ voz: `Mira *tu rey. Tu rival tiene mate en ${n}.`, senala: [n === 1 ? [`${de}-${al} r`, `${rey} r ¡Peligro!`] : [`${rey} r ¡Peligro!`]], cam: 'cerca' });
      if (n <= 4) a.push(...golpesLinea(j.fenDespues, resp.slice(0, n * 2 - 1), 'Tu rival juega ', '!!'));
      else a.push(...golpesLinea(j.fenDespues, resp.slice(0, 2), 'Empieza así: '), { voz: 'Y el mate ya no se puede parar.', cam: 'general' });
    } else if (c === 'pieza-colgada' && pz) {
      const def = defendida(j.fenDespues, resp[0]);
      a.push({ voz: `Fíjate: *${quienMueve} ataca ${su(pz, 'tu')} de ${al}.${def ? '' : ' Y nadie lo defiende.'}`.replace('lo defiende', pz === 4 || pz === 5 ? 'la defiende' : 'lo defiende'), senala: [[`${de}-${al} r`, `${al} r ${def ? 'Atacada' : '¡Sin defensa!'}`.replace('Atacada', pz === 4 || pz === 5 ? 'Atacada' : 'Atacado')]], cam: 'cerca' });
      a.push(...golpesLinea(j.fenDespues, resp.slice(0, 2), 'Tu rival contesta: '));
      if (j.perdido >= 1) a.push({ voz: `En pocas jugadas pierdes ${puntos(j.perdido)} de material.`, cam: 'general' });
    } else {
      a.push({ voz: `Tu rival tiene esta idea: *${P.decir(d, r)}.`, senala: [[`${de}-${al} r`, `${al} r`]], cam: 'medio' });
      if (c === 'material-perdido') { let n = 2; const m0 = P.material(pos, j.lado); while (n < Math.min(6, resp.length) && m0 - P.materialTras(j.fenDespues, resp.slice(0, n), n, j.lado) < j.perdido) n++;   // hasta que se vea la pérdida, con el cambio de piezas entero
        while (n < Math.min(8, resp.length) && /x/.test(M.sanLista(j.fenDespues, resp.slice(0, n + 1))[n])) n++;
        a.push(...golpesLinea(j.fenDespues, resp.slice(0, n), 'Sigue así: ')); a.push({ voz: `Y pierdes ${puntos(j.perdido)} de material.`, cam: 'general' }); }
    }
    if (c === 'posicion' || antes !== tras) a.push({ voz: antes !== tras ? `Estabas ${antes}. Ahora estás ${tras}.` : 'No pierdes piezas, pero tu posición es un poco peor.', cam: 'general' });
  }
  const out = [A]; if (!mejor) return out;
  const B = { truco: 'LO BUENO', titulo: 'Mejor: ' + j.laMejor, fijate: FIJATE[c], tono: 'v', desde: j.fen, ult: j.previa || null, golpes: [] }, b = B.golpes, lm = j.lineaMejor || [];
  if (perdiste) B.titulo = c === 'mate-perdido' ? `Mate en ${j.evAntes.mate}` : 'La jugada buena';
  if (c === 'mate-perdido') b.push({ voz: `Había mate en ${j.evAntes.mate}. ¿Lo ves ahora?`, cam: 'general', pausa: 4 });
  else if (c === 'tactica-perdida') b.push({ voz: 'Había una jugada que ganaba material. ¿La ves?', cam: 'general', pausa: 4 });
  else if (c === 'captura-perdida') { const s = M.mTo(mejor), t = tipo(pos, s), def = defendida(j.fen, j.mejor); if (t) b.push({ voz: `Mira *${su(t, 'su')} de ${cas(s)}. ${def ? 'Podías ganar material comiendo ahí.' : 'Estaba sin defensa.'}`, senala: [[`${cas(M.mFrom(mejor))}-${cas(s)} g`, `${cas(s)} g ${def ? '¡Aquí!' : '¡Sin defensa!'}`]], cam: 'cerca' }); }
  if (c === 'mate-perdido' && j.evAntes.mate <= 4) { b.push(...golpesLinea(j.fen, lm.slice(0, j.evAntes.mate * 2 - 1), 'Empieza con ', '!!')); if (b[1] && !/ !!$/.test(b[1].an[0])) b[1].an[0] += ' !'; }
  else {
    b.push({ voz: `Lo mejor era |${P.decir(pos, mejor)}.`, an: [`${j.mejor} !`], cam: 'medio' });
    const p2 = new M.Pos(j.fen); p2.make(M.parseUci(p2, j.mejor)); const s = M.mTo(mejor), at = ataca(p2.fen(), s);
    if (at.length) b.push({ voz: `Desde ahí ataca *${su(at[0].t, 'su')} de ${cas(at[0].s)}${at[1] ? `, y también *${su(at[1].t, 'su')} de ${cas(at[1].s)}` : ''}.`, senala: at.map(x => [`${cas(s)}-${cas(x.s)} g`, `${cas(x.s)} g`]), cam: 'cerca' });
    if (c === 'tactica-perdida' || c === 'captura-perdida') { b.push(...golpesLinea(p2.fen(), lm.slice(1, c === 'tactica-perdida' ? 4 : 2), 'Y sigue: ')); if (j.ganable >= 2) b.push({ voz: `Ganabas ${puntos(j.ganable)} de material.`, cam: 'general' }); }
  }
  b.push({ voz: j.consejo, cam: 'general' }); out.push(B); return out;
}
function buscarRey(pos, lado) { for (let s = 0; s < 128; s++) if (!(s & 0x88) && (pos.b[s] & 7) === 6 && pos.b[s] >> 3 === lado) return s; return 0; }
const cerrar = (escenas, lado, titulo, nombre) => ({ formato: 3, n: 0, tema: 'Tus errores', titulo, nombre: nombre || titulo, yo: lado, escenas });
function guionError(j) { return cerrar(escenasError(j), j.lado, `Jugada ${j.num}`); }
/* El vídeo de una partida: cómo fue, los errores que más cuentan para su nivel, y qué mirar la próxima vez */
function guionPartida(an, lado, opc) {
  const o = opc || {}, niv = o.nivel || P.NIVELES[1], rep = o.repetidos || {}, nHist = o.nHist || 0, tags = an.partida.tags || {}, mi = an.resumen[lado], rival = String((lado ? tags.White : tags.Black) || 'tu rival').slice(0, 18), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const js = P.elegir(an, lado, niv, rep).video, E = [], ultimo = an.jugadas[an.jugadas.length - 1];
  const datos = [[`Precisión ${mi.precision}%`, 'Cuanto más cerca de 100, mejor'], [pl(mi.grave, 'error grave', 'errores graves'), mi.error ? `y ${pl(mi.error, 'error', 'errores')} más` : 'Los que más cuentan']]; if (o.elo) datos.push([`Tu Elo: ${o.elo}`, 'En partidas rápidas']);
  E.push({ truco: 'TU PARTIDA', titulo: `Contra ${rival}`, desde: ultimo ? ultimo.fenDespues : an.partida.fen0, golpes: [{ voz: `Vamos a ver tu partida contra ${rival}. *Precisión: ${mi.precision} por ciento. *${mayus(pl(mi.grave, 'error grave', 'errores graves'))}${mi.error ? ` y ${pl(mi.error, 'error', 'errores')} más` : ''}.`, lista: datos.slice(0, 2), cam: 'general' }] });
  if (!js.length) E.push({ truco: '¡MUY BIEN!', titulo: 'Sin errores importantes', tono: 'v', desde: an.partida.fen0, golpes: [{ voz: 'No he encontrado errores importantes. Muy bien jugado.', cam: 'general' }] });
  js.forEach((j, k) => { const antes = j.i && an.partida.ucis[j.i - 1]; E.push(...escenasError(Object.assign({ previa: antes }, j), js.length > 1 ? `ERROR ${k + 1} DE ${js.length}` : '')); });
  const top = Object.entries(mi.causas).sort((a, b) => (a[0] === 'posicion') - (b[0] === 'posicion') || b[1] - a[1])[0];
  if (top) { const v = rep[top[0]] || 0, r = v >= 2 && nHist >= 2; E.push({ truco: r ? 'SE REPITE' : 'PARA LA PRÓXIMA', titulo: 'Guárdate esto', desde: E[E.length - 1].desde, golpes: [{ voz: `*Lo que más te ha costado: ${P.CAUSA_TXT[top[0]]}.${r ? ` Te ha pasado en ${v} de tus últimas ${nHist} partidas.` : ''} *${P.CONSEJO[top[0]]}`, lista: [['Tu fallo', mayus(P.CAUSA_TXT[top[0]])], ['El truco', FIJATE[top[0]]]], cam: 'general' }] }); }
  return cerrar(E, lado, `Contra ${rival}`);
}
const API = { guionError, guionPartida, escenasError };
if (NODE) module.exports = API; else root.Errores3D = API;
})(typeof self !== 'undefined' ? self : this);
