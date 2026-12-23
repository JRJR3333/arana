/* La idea de una jugada, en palabras (0.70.0, lo pidió Juan: «la idea que sigue cada una y que la mía no sigue»).
   Cada idea se comprueba en el tablero con motor.js; si no se puede comprobar, no se dice.
     ideas(fen, uci, pv, opc) → [{ k, que, no, senala }] de más a menos importante
       k       la clase de idea y sobre qué pieza: sirve para saber si otra jugada hace lo mismo
       que     «atacar su dama de d4» (va detrás de «la idea es…»)
       no      lo que se dice de una jugada que no la sigue: «no atacaba su dama»
       senala  flechas y casillas, como en clases/tres/guion.js
     opc: { rival: true si la jugada es del rival (cambia «tu» y «su»), mate, amenaza: { mate, uci } lo que hay que parar }
     faltan(buenas, malas): las ideas de la jugada buena que la otra no tiene. */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports, M = NODE ? require('./motor.js') : root.AjedrezMotor, P = NODE ? require('./profesor.js') : root.Profesor;
const cas = M.sqName, tipo = (p, s) => p.b[s] & 7, lado = (p, s) => p.b[s] >> 3, FEM = [0, 0, 0, 0, 1, 1, 0], puntos = n => n + (n === 1 ? ' punto' : ' puntos');
const CENTRO = ['d4', 'e4', 'd5', 'e5'];
/* La misma posición, pero le toca a «l». null si no puede ser (el otro rey quedaría en jaque) */
function turno(pos, l) {
  if (pos.side === l) return pos; if (M.inCheck(pos)) return null;
  const f = pos.fen().split(' '); f[1] = l ? 'b' : 'w'; f[3] = '-'; return new M.Pos(f.join(' '));
}
/* Piezas (no peones) de «l» que el otro puede ganar si le toca: { casilla: cuánto } */
function peligro(pos, l) {
  const q = turno(pos, l ^ 1), r = {}; if (!q) return null;
  for (const m of M.legal(q)) { const s = M.mTo(m); if (q.b[s] && lado(q, s) === l && tipo(q, s) > 1 && !(s in r)) { const g = P.recobra(q, s); if (g >= 2) r[s] = g; } }
  return r;
}
/* La pieza de «a», ¿defiende la casilla «s»? (se pone ahí una pieza del rival y se mira si la puede comer) */
function cubre(pos, a, s) { const l = lado(pos, a), q = new M.Pos(pos.fen()); q.side = l; q.b[s] = ((l ^ 1) << 3) | 2; return M.legal(q).some(m => M.mFrom(m) === a && M.mTo(m) === s); }
const columnaAbierta = (pos, s) => { for (let r = 0; r < 8; r++) if (tipo(pos, r * 16 + (s & 7)) === 1) return false; return true; };
function pasado(pos, s, l) { const d = l ? -16 : 16; for (let q = s + d; !(q & 0x88); q += d) for (const x of [-1, 0, 1]) { const t = q + x; if (!(t & 0x88) && pos.b[t] && tipo(pos, t) === 1 && lado(pos, t) !== l) return false; } return true; }
function ideas(fen, uci, pv, opc) {
  const o = opc || {}, pos = new M.Pos(fen), l = pos.side, m = M.parseUci(pos, uci); if (!m) return [];
  const tu = o.rival ? 'su' : 'tu', su = o.rival ? 'tu' : 'su', de = M.mFrom(m), a = M.mTo(m), pz = tipo(pos, de), fl = m >> 17, come = (fl & 3) ? tipo(pos, a) || 1 : 0, D = cas(de), A = cas(a), out = [];
  const pon = (k, que, no, ...senala) => out.push({ k, que, no, senala }), antes = P.material(pos, l), linea = [uci, ...(pv || []).slice(pv && pv[0] === uci ? 1 : 0)];
  const enP = peligro(pos, l) || {}, d = new M.Pos(fen); d.make(m); const jaque = M.inCheck(d), fenD = d.fen();
  if (o.mate > 0) { pon('mate', `dar mate en ${o.mate}`, 'no daba mate'); return out; }
  // parar el mate que venía
  if (o.amenaza) {
    const r = M.parseUci(d, o.amenaza.uci), rey = cas(d.k[l]); const N = 'permitía el mate';
    if (jaque) pon('para', `dar jaque primero, y así ${o.rival ? 'no te da' : 'tu rival no tiene'} tiempo para el mate`, N, `${A}-${cas(d.k[l ^ 1])} g`);
    else if (!r || !M.legal(d).includes(r)) pon('para', `quitarle la jugada del mate`, N, `${A} g`, `${rey} a ${o.rival ? 'Su' : 'Tu'} rey`);
    else pon('para', pz === 6 ? 'sacar al rey de ahí a tiempo' : 'defender al rey: ese mate ya no funciona', N, `${A} g`, `${rey} a ${o.rival ? 'Su' : 'Tu'} rey`);
  }
  // ganar material: comiendo va lo primero; con una jugada tranquila, solo si gana 2 puntos o más y detrás de lo que se ve en el tablero
  const gana = P.materialTras(fen, linea, 6, l) - antes, cor = (m >> 14) & 7;
  if (come && gana >= 1) pon('gana', `comer ${su} ${P.NOMBRE[come]} de ${A} y ganar ${puntos(gana)}`, 'no ganaba nada', `${A} g`);
  if (cor && !come) pon('corona', 'coronar el peón', 'no coronaba', `${A} g`);
  // salvar una pieza que estaba en peligro
  const desp = peligro(d, l);
  if (desp) {
    const mejor = Object.keys(enP).map(Number).filter(s => s === de ? !(a in desp) : !(s in desp) && d.b[s] === pos.b[s]).sort((x, y) => enP[y] - enP[x])[0];
    if (mejor != null) { const t = tipo(pos, mejor), n = P.NOMBRE[t], q = FEM[t] ? 'la' : 'lo'; if (mejor === de) pon('salva' + mejor, `quitar ${tu} ${n} de ${D}, que estaba en peligro`, `dejaba ${tu} ${n} de ${D} en peligro`, `${D}-${A} a`); else pon('salva' + mejor, `proteger ${tu} ${n} de ${cas(mejor)}, que ${q} podían comer`, `dejaba ${tu} ${n} de ${cas(mejor)} en peligro`, ...(cubre(d, a, mejor) ? [`${A}-${cas(mejor)} a`] : []), `${cas(mejor)} a Protegid${FEM[t] ? 'a' : 'o'}`); }
  }
  // enroque
  if (fl & 4) pon('enroque', `poner a salvo ${tu} rey y traer la torre al juego`, `dejaba ${tu} rey sin enrocar`, `${A} a Rey a salvo`);
  // atacar piezas: solo las que de verdad se pueden ganar, y que antes no estaban atacadas así
  if (!(a in (desp || {}))) {
    const ya = peligro(pos, l ^ 1) || {}, q = jaque ? null : turno(d, l), at = [];
    if (q) for (const x of M.legal(q)) { const s = M.mTo(x); if (M.mFrom(x) === a && q.b[s] && tipo(q, s) > 1 && !(s in ya)) { const y = new M.Pos(q.fen()), v = P.VALOR[tipo(q, s)]; y.make(M.parseUci(y, M.uci(x))); const neto = v - P.recobra(y, s); if (neto >= 2) at.push({ s, neto }); } }
    at.sort((x, y) => y.neto - x.neto); const di = s => `${su} ${P.NOMBRE[tipo(d, s)]} de ${cas(s)}`, sn = s => [`${A}-${cas(s)} g`, `${cas(s)} g`];
    if (at.length > 1) pon('ataca', `atacar dos cosas a la vez: ${di(at[0].s)} y ${di(at[1].s)}`, 'no hacía un ataque doble', ...sn(at[0].s), ...sn(at[1].s));
    else if (at.length) pon('ataca' + at[0].s, `atacar ${di(at[0].s)}`, `no atacaba ${di(at[0].s)}`, ...sn(at[0].s));
  }
  if (!come && !cor && gana >= 2) pon('gana', `ganar ${puntos(gana)} de material`, 'no ganaba nada', `${A} g`);
  // cambiar piezas: come y le recuperan, sin ganar ni perder
  if (come > 1 && gana === 0 && linea[1] && linea[1].slice(2, 4) === A) pon('cambia', `cambiar ${tu} ${P.NOMBRE[pz]} por ${su} ${P.NOMBRE[come]}`, 'no cambiaba piezas', `${A} o`);
  else if (come && gana === 0 && antes < 0) pon('recupera', 'recuperar el material', 'no recuperaba nada', `${A} g`);
  // sacar una pieza nueva
  const casa = l ? 7 : 0, nueva = (pz === 2 || pz === 3) && de >> 4 === casa && a >> 4 !== casa && pos.full <= 18;
  if (nueva) pon('desarrolla', 'sacar una pieza nueva al juego', 'no sacaba ninguna pieza nueva', `${A} g Pieza nueva`);
  if (pz === 1 && CENTRO.includes(A) && pos.full <= 14 && !come) pon('centro', 'ocupar el centro con un peón', 'no tocaba el centro', ...CENTRO.slice(l ? 2 : 0, l ? 4 : 2).map(s => `${s} g`));
  if (pz === 4 && columnaAbierta(d, a) && (de & 7) !== (a & 7)) pon('columna', `poner la torre en la columna ${A[0]}, que está abierta`, 'no usaba la columna abierta', `${A}-${A[0]}${l ? 2 : 7} g`);
  if (pz === 1 && !((m >> 14) & 7) && pasado(d, a, l) && (l ? 7 - (a >> 4) : a >> 4) >= 4) pon('pasado', `avanzar ${tu} peón libre hacia la coronación`, `no avanzaba el peón libre`, `${A}-${A[0]}${l ? 1 : 8} g`);
  let gr = 0; for (let s = 0; s < 128; s++) if (!(s & 0x88) && tipo(d, s) > 1 && tipo(d, s) < 6) gr += P.VALOR[tipo(d, s)];
  if (jaque && !o.amenaza) pon('jaque', `dar jaque: ${o.rival ? 'te obliga' : 'le obligas'} a responder`, 'no daba jaque', `${A}-${cas(d.k[l ^ 1])} g`);
  const lejos = s => Math.max(Math.abs((s & 7) - 3.5), Math.abs((s >> 4) - 3.5));
  if (pz === 6 && !(fl & 4) && gr <= 14 && lejos(a) < lejos(de)) pon('rey', 'acercar el rey al centro: en el final, el rey ayuda', 'no traía el rey', `${A} g`);
  return out;
}
const faltan = (buenas, malas) => { const t = new Set(malas.map(i => i.k)); return buenas.filter(i => i.no && !t.has(i.k)); };
const API = { ideas, faltan, peligro, cubre };
if (NODE) module.exports = API; else root.IdeasAjedrez = API;
})(typeof self !== 'undefined' ? self : this);
