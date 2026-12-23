/* Los vídeos en 3D de los errores de Juan (0.65.0, lo pidió él): convierte un error que encontró profesor.js
   en escenas de guion.js: qué jugó, por qué está mal, y una o varias jugadas buenas con su idea (ideas.js). Todo lo que dice sale del análisis de Stockfish o se comprueba aquí con motor.js. */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports, M = NODE ? require('../../motor.js') : root.AjedrezMotor, P = NODE ? require('../../profesor.js') : root.Profesor, I = NODE ? require('../../ideas.js') : root.IdeasAjedrez;
const TITULO = { 'mate-permitido': 'Cuidado con el mate', 'mate-perdido': 'Tenías mate', 'pieza-colgada': 'Dejas una pieza', 'material-perdido': 'No viste su amenaza', 'captura-perdida': 'Había una pieza gratis', 'tactica-perdida': 'Había una táctica', posicion: 'Había algo mejor' };
const FIJATE = {
  'mate-permitido': 'Antes de mover: ¿qué jaques me puede dar él?', 'mate-perdido': 'Si su rey está expuesto, mira todos los jaques.', 'pieza-colgada': 'Antes de soltar la pieza: ¿quién la defiende?',
  'material-perdido': 'Su última jugada esconde una idea: búscala.', 'captura-perdida': 'En cada jugada: ¿tiene alguna pieza sin defensa?', 'tactica-perdida': 'Jaques, capturas y amenazas, en ese orden.', posicion: 'Compara dos jugadas antes de elegir.'
};
const tipo = (pos, s) => pos.b[s] & 7, cas = M.sqName, puntos = n => n + (n === 1 ? ' punto' : ' puntos'), su = (t, x) => `${x} ${P.NOMBRE[t]}`, mayus = s => s[0].toUpperCase() + s.slice(1);
// El que acaba de comer en esa casilla, ¿puede ser comido? (si no, la pieza no tenía defensa)
function defendida(fen, uci) { const p = new M.Pos(fen), m = M.parseUci(p, uci); p.make(m); return M.legal(p).some(x => M.mTo(x) === M.mTo(m)); }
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
const QUE_ES = { grave: 'Es un error grave.', error: 'Es un error.', imprecision: 'Es una imprecisión.' }, MOTIVO = { 'mate-permitido': 'Mira por qué.', 'pieza-colgada': 'Mira por qué.', 'material-perdido': 'Mira por qué.' };
const amenazaDe = j => j.causa === 'mate-permitido' && (j.respuesta || [])[0] ? { mate: j.evDespues.mate, uci: j.respuesta[0] } : null;
const opcionesDe = j => (j.opciones && j.opciones.length ? j.opciones : j.mejor && j.mejor !== j.uci ? [{ uci: j.mejor, pv: j.lineaMejor || [], mate: j.evAntes.mate, cpW: j.cpAntes }] : []).filter(x => x.uci !== j.uci);
/* La pieza que el rival se comía tras su jugada, ¿cómo la salva esta otra? */
function salva(j, op) {
  const d = new M.Pos(j.fenDespues), r = j.respuesta[0] && M.parseUci(d, j.respuesta[0]), s = r ? M.mTo(r) : -1, t = r ? tipo(d, s) : 0, de = op.uci.slice(0, 2), a = op.uci.slice(2, 4); if (!t) return null;
  const antes = new M.Pos(j.fen), p = new M.Pos(j.fen), n = P.NOMBRE[t], origen = cas(s) === j.uci.slice(2, 4) ? '' : cas(s); if (!origen || tipo(antes, s) !== t) return null;   // la que movió él: vale lo general
  p.make(M.parseUci(p, op.uci)); const no = `dejaba ${su(t, 'tu')} de ${origen} sin proteger`;
  if (de === origen) return { k: 'salva' + s, que: `quitar ${su(t, 'tu')} de ${origen}, que te podían comer`, no, senala: [`${de}-${a} a`] };
  if (p.b[s] !== antes.b[s]) return null; const A = M.mTo(M.parseUci(antes, op.uci));
  if (M.inCheck(p)) return { k: 'salva' + s, que: `dar jaque, y así no le da tiempo a comer ${su(t, 'tu')} de ${origen}`, no, senala: [`${origen} a A salvo`] };
  if (P.recobra(p, s) > 0) return null; const fem = t === 4 || t === 5;
  return { k: 'salva' + s, que: `proteger ${su(t, 'tu')} de ${origen}, que te podían comer`, no, senala: [...(I.cubre(p, A, s) ? [`${a}-${origen} a`] : [`${a} a`]), `${origen} a Protegid${fem ? 'a' : 'o'}`] };
}
/* Las ideas de una opción que la jugada de Juan no tenía */
function ideasDe(j, op) {
  const am = amenazaDe(j), suyas = I.ideas(j.fen, j.uci, j.respuesta, {}), todas = I.ideas(j.fen, op.uci, op.pv, { mate: op.mate > 0 ? op.mate : 0, amenaza: am }), nuevas = I.faltan(todas, suyas);
  // si la suya perdía material y esta no, eso es lo primero que las distingue
  if (['pieza-colgada', 'material-perdido'].includes(j.causa) && P.materialTras(j.fen, op.pv || [], 6, j.lado) >= P.material(new M.Pos(j.fen), j.lado)) {
    const v = salva(j, op); if (v) for (let i = nuevas.length; i--;) if (/^salva/.test(nuevas[i].k)) nuevas.splice(i, 1);
    nuevas.splice(nuevas[0] && /^(mate|gana)$/.test(nuevas[0].k) ? 1 : 0, 0, v || { k: 'segura', que: 'no perder nada: todas tus piezas siguen a salvo', no: `perdía ${puntos(j.perdido)}`, senala: [] });
  }
  return nuevas.length ? nuevas : todas.slice(0, 1).map(x => Object.assign({}, x, { no: '' }));
}
// Las que se enseñan: la mejor y las otras que tengan una idea que contar
const buenasDe = j => { const v = new Set(); return opcionesDe(j).filter((o, k) => { const id = o.mate > 0 ? { que: 'mate' + o.uci } : ideasDe(j, o)[0], nueva = id && !v.has(id.que); if (id) v.add(id.que); return !k || nueva; }); };
/* Por qué está mal: la jugada, lo que contesta el rival y lo que cuesta. Sin preguntas (0.70.0, lo pidió Juan) */
function escenaMal(j, etiqueta) {
  const T = P.TIPO[j.tipo], c = j.causa, quien = j.lado ? 'negras' : 'blancas', pos = new M.Pos(j.fen), m = M.parseUci(pos, j.uci), mejor = j.mejor && j.mejor !== j.uci ? M.parseUci(pos, j.mejor) : 0, resp = j.respuesta || [];
  const antes = P.comoVa(j.cpAntes, j.lado), tras = P.comoVa(j.cpDespues, j.lado), perdiste = ['mate-perdido', 'captura-perdida', 'tactica-perdida'].includes(c);
  const A = { truco: etiqueta || T.txt.toUpperCase(), titulo: TITULO[c], fijate: FIJATE[c], tono: 'r', desde: j.fen, ult: j.previa || null, golpes: [] }, a = A.golpes;
  a.push({ voz: `Jugada ${j.num}, con ${quien}. Jugaste |${P.decir(pos, m)}. ${QUE_ES[j.tipo]}${MOTIVO[c] ? ' ' + MOTIVO[c] : ''}`, an: [`${j.uci} ${T.marca}`], cam: 'medio' });
  if (perdiste) {
    if (c === 'mate-perdido') a.push({ voz: `Dejaste pasar un mate en ${j.evAntes.mate}.`, cam: 'general' });
    else if (c === 'captura-perdida' && mejor && M.mTo(m) === M.mTo(mejor)) a.push({ voz: `Había que comer en ${cas(M.mTo(mejor))}, pero con ${su(tipo(pos, M.mFrom(mejor)), 'tu')} de ${cas(M.mFrom(mejor))}.`, cam: 'medio' });
    else if (c === 'captura-perdida' && mejor && tipo(pos, M.mTo(mejor))) { const s = M.mTo(mejor), t = tipo(pos, s), def = defendida(j.fen, j.mejor), fem = t === 4 || t === 5; a.push({ voz: `Dejaste sin comer *${su(t, 'su')} de ${cas(s)}${def ? '' : `, que estaba sin defensa`}.`, senala: [[`${cas(s)} o ${def ? 'Se podía ganar' : '¡Sin defensa!'}`]], cam: 'cerca' }); }
    else a.push({ voz: `Había una jugada que ganaba ${puntos(j.ganable)} de material, y esta no gana nada.`, cam: 'general' });
  } else if (resp.length) {
    const d = new M.Pos(j.fenDespues), r = M.parseUci(d, resp[0]), de = cas(M.mFrom(r)), al = cas(M.mTo(r)), pz = tipo(d, M.mTo(r)), quienMueve = su(tipo(d, M.mFrom(r)), 'su');
    if (c === 'mate-permitido') {
      const n = j.evDespues.mate, rey = cas(buscarRey(d, j.lado));
      a.push({ voz: `Mira *tu rey. Ahora tu rival tiene mate en ${n}.`, senala: [n === 1 ? [`${de}-${al} r`, `${rey} r ¡Peligro!`] : [`${rey} r ¡Peligro!`]], cam: 'cerca' });
      if (n <= 4) a.push(...golpesLinea(j.fenDespues, resp.slice(0, n * 2 - 1), 'Tu rival juega ', '!!'));
      else a.push(...golpesLinea(j.fenDespues, resp.slice(0, 2), 'Empieza así: '), { voz: 'Y el mate ya no se puede parar.', cam: 'general' });
    } else if (c === 'pieza-colgada' && pz) {
      const def = defendida(j.fenDespues, resp[0]), fem = pz === 4 || pz === 5;
      a.push({ voz: `*${mayus(quienMueve)} ataca ${su(pz, 'tu')} de ${al}.${def ? '' : ` Y nadie ${fem ? 'la' : 'lo'} defiende.`}`, senala: [[`${de}-${al} r`, `${al} r ${def ? (fem ? 'Atacada' : 'Atacado') : '¡Sin defensa!'}`]], cam: 'cerca' });
      a.push(...golpesLinea(j.fenDespues, resp.slice(0, 2), 'Tu rival contesta: '));
      if (j.perdido >= 1) a.push({ voz: `En pocas jugadas pierdes ${puntos(j.perdido)} de material.`, cam: 'general' });
    } else if (c === 'material-perdido') {
      a.push({ voz: `Tu rival tiene esta idea: *${P.decir(d, r)}.`, senala: [[`${de}-${al} r`, `${al} r`]], cam: 'medio' });
      let n = 2; const m0 = P.material(pos, j.lado); while (n < Math.min(6, resp.length) && m0 - P.materialTras(j.fenDespues, resp.slice(0, n), n, j.lado) < j.perdido) n++;   // hasta que se vea la pérdida, con el cambio de piezas entero
      while (n < Math.min(8, resp.length) && /x/.test(M.sanLista(j.fenDespues, resp.slice(0, n + 1))[n])) n++;
      a.push(...golpesLinea(j.fenDespues, resp.slice(0, n), 'Sigue así: ')); a.push({ voz: `Y pierdes ${puntos(j.perdido)} de material.`, cam: 'general' });
    } else {   // no se pierde nada a la vista: qué contesta el rival y qué consigue
      const id = I.ideas(j.fenDespues, resp[0], resp, { rival: true })[0];
      a.push({ voz: `Tu rival contesta |${P.decir(d, r)}.${id ? ` Así consigue *${id.que}.` : ''}`, an: [resp[0]], senala: id && id.senala.length ? [id.senala.map(x => x.replace(/ [ga]( |$)/, ' r$1'))] : id ? [[`${al} r`]] : [], cam: 'medio' });
    }
  }
  if (j.apuro) a.push({ voz: `Te ${Math.round(j.reloj) === 1 ? 'quedaba solo 1 segundo' : `quedaban solo ${Math.round(j.reloj)} segundos`}: con prisa se ven menos cosas.`, cam: 'general' });
  else if (j.deprisa) a.push({ voz: 'La jugaste muy deprisa.', cam: 'general' });
  if (antes !== tras) a.push({ voz: `Estabas ${antes}. Ahora estás ${tras}.`, cam: 'general' });
  else if (c === 'posicion') a.push({ voz: 'Tu posición queda un poco peor.', cam: 'general' });
  return A;
}
/* Una jugada buena: cuál es, qué idea sigue y que la de Juan no la seguía. puzle: sin hablar de lo que jugó */
function escenaBuena(j, op, k, dichas, puzle) {
  const c = j.causa, pos = new M.Pos(j.fen), m = M.parseUci(pos, op.uci), san = P.sanES(M.san(pos, m)), ids = ideasDe(j, op), mate = op.mate > 0 ? op.mate : 0;
  const B = { truco: puzle ? 'LA SOLUCIÓN' : k ? 'OTRA BUENA' : 'LO MEJOR', titulo: san, fijate: FIJATE[c], tono: 'v', desde: j.fen, ult: j.previa || null, golpes: [] }, b = B.golpes;
  const p2 = new M.Pos(j.fen); p2.make(M.parseUci(p2, op.uci));
  b.push({ voz: `${puzle ? 'La jugada es' : k ? 'También era buena' : 'Lo mejor era'} |${P.decir(pos, m)}.`, an: [`${op.uci} ${mate && mate <= 3 ? '!!' : '!'}`], cam: 'medio' });
  const id = ids[0], dos = ids.slice(1).find(x => !(x.k === 'jaque' && /jaque/.test(id.que)));
  if (mate) { if (mate > 1 && mate <= 4) b.push(...golpesLinea(p2.fen(), op.pv.slice(1, mate * 2 - 1), 'Y sigue: ', '!!')); else if (mate > 4) b.push({ voz: `Y hay mate en ${mate}.`, cam: 'general' }); }
  else if (id) {
    b.push({ voz: `La idea es *${id.que}.`, senala: [id.senala], cam: 'cerca' });
    if (/^gana/.test(id.k)) { let n = 1; const m0 = P.material(pos, j.lado), meta = P.materialTras(j.fen, op.pv, 6, j.lado) - m0; while (n < Math.min(6, op.pv.length) && P.materialTras(j.fen, op.pv.slice(0, n), n, j.lado) - m0 < meta) n++; if (n > 1) b.push(...golpesLinea(p2.fen(), op.pv.slice(1, n), 'Sigue así: ')); }
    if (dos && dos.que.length < 90) b.push({ voz: `Y además, *${dos.que}.`, senala: [dos.senala], cam: 'medio' });
  } else {   // sin una idea clara: se enseña cómo sigue
    const l = op.pv.length > 2 ? linea(p2.fen(), op.pv.slice(1, 3)) : null, [x, y] = l && l.an.length === 2 ? l.txt.split(' y |') : [];
    if (y) b.push({ voz: `Si tu rival juega ${x}, sigues con |${y}.`, an: l.an, cam: 'medio' });
    b.push({ voz: `Con ella ${P.comoVa(op.cpW, j.lado) === P.comoVa(j.cpDespues, j.lado) ? 'tu posición queda más cómoda' : 'sigues ' + P.comoVa(op.cpW, j.lado)}.`, cam: 'general' }); }
  const no = !puzle && !mate && ids.find(x => x.no && !dichas.has(x.no)); if (no) { dichas.add(no.no); b.push({ voz: `Tu jugada ${no.no}.`, cam: 'general' }); }
  return B;
}
/* sinConsejo: el mismo consejo ya se ha dado antes en este vídeo */
function escenasError(j, etiqueta, sinConsejo) {
  const ops = buenasDe(j).slice(0, 3), dichas = new Set(['mate-perdido', 'captura-perdida', 'tactica-perdida'].includes(j.causa) ? ['no ganaba nada'] : []), out = [escenaMal(j, etiqueta), ...ops.map((o, k) => escenaBuena(j, o, k, dichas))], u = out[out.length - 1];
  if (!sinConsejo || out.length === 1) u.golpes.push({ voz: j.consejo, cam: 'general' }); return out;
}
/* Lo mismo en una línea por opción, para la lista de errores: [{ san, idea }] */
function resumenOpciones(j) { const pos = new M.Pos(j.fen); return buenasDe(j).map(o => { const id = ideasDe(j, o)[0]; return { san: P.sanES(M.san(pos, M.parseUci(pos, o.uci))), idea: o.mate > 0 ? `mate en ${o.mate}` : id ? id.que : '' }; }); }

/* ───── Puzles (0.70.0): las preguntas van aquí, aparte de las explicaciones ───── */
// Sirve de puzle si hay una sola jugada buena y se ve por qué: mate, material o parar un mate
const esPuzle = j => !!j.causa && j.causa !== 'posicion' && opcionesDe(j).length === 1 && (() => { const o = opcionesDe(j)[0]; return o.mate > 0 || /^(gana|ataca|para|salva)/.test((ideasDe(j, o)[0] || { k: '' }).k); })();
function escenasPuzle(j, k, n) {
  const quien = j.lado ? 'negras' : 'blancas', o = opcionesDe(j)[0], id = ideasDe(j, o)[0], pista = o.mate > 0 ? `Hay mate en ${o.mate}.` : /^gana|^ataca/.test(id.k) ? 'Se puede ganar material.' : /^para/.test(id.k) ? 'Cuidado con tu rey.' : 'Tienes una pieza en peligro.';
  const A = { truco: n > 1 ? `PUZLE ${k + 1} DE ${n}` : 'PUZLE', titulo: `Juegan las ${quien}`, fijate: 'Jaques, capturas y amenazas, en ese orden.', tono: '', desde: j.fen, ult: j.previa || null, golpes: [{ voz: `Juegas con ${quien}. ${pista} ¿Qué jugada harías?`, cam: 'general', pausa: 6 }] };
  return [A, escenaBuena(j, o, 0, new Set(), true)];
}
function guionPuzles(js, lado, rival) { const ps = js.filter(esPuzle).slice(0, 5); return ps.length ? cerrar(ps.flatMap((j, k) => escenasPuzle(j, k, ps.length)), lado, 'Puzles', `Puzles de tu partida${rival ? ' contra ' + rival : ''}`) : null; }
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
  const dados = new Set();   // 0.72.0: más errores, todas las buenas y el consejo de cada fallo (Juan los quiere largos y bien explicados, hasta 10 minutos)
  js.forEach((j, k) => { const antes = j.i && an.partida.ucis[j.i - 1]; E.push(...escenasError(Object.assign({ previa: antes }, j), js.length > 1 ? `ERROR ${k + 1} DE ${js.length}` : '', dados.has(j.causa))); dados.add(j.causa); });
  const top = Object.entries(mi.causas).sort((a, b) => (a[0] === 'posicion') - (b[0] === 'posicion') || b[1] - a[1])[0];
  if (top) { const v = rep[top[0]] || 0, r = v >= 2 && nHist >= 2; E.push({ truco: r ? 'SE REPITE' : 'PARA LA PRÓXIMA', titulo: 'Guárdate esto', desde: E[E.length - 1].desde, golpes: [{ voz: `*Lo que más te ha costado: ${P.CAUSA_TXT[top[0]]}.${r ? ` Te ha pasado en ${v} de tus últimas ${nHist} partidas.` : ''} *${P.CONSEJO[top[0]]}`, lista: [['Tu fallo', mayus(P.CAUSA_TXT[top[0]])], ['El truco', FIJATE[top[0]]]], cam: 'general' }] }); }
  return cerrar(E, lado, `Contra ${rival}`);
}
const API = { guionError, guionPartida, guionPuzles, esPuzle, escenasError, resumenOpciones };
if (NODE) module.exports = API; else root.Errores3D = API;
})(typeof self !== 'undefined' ? self : this);
