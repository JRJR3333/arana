/* El repertorio (0.68.0): lo que no es pantalla. Convierte lineas.js en posiciones, lleva lo que Juan ya domina
   (repaso espaciado), compara sus partidas con el repertorio y hace el guion del vídeo en 3D de cada línea.
   Funciona en el navegador (self.Repertorio) y en Node (require). */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports;
const M = NODE ? require('../motor.js') : root.AjedrezMotor, P = NODE ? require('../profesor.js') : root.Profesor, L = NODE ? require('./lineas.js') : root.RepertorioLineas;
const epd = pos => pos.fen().split(' ').slice(0, 3).join(' ');   // sin la casilla al paso: así reconoce la misma posición por otro orden
const buscar = (pos, san) => { const ls = M.legal(pos); return ls.find(m => M.san(pos, m, ls) === san) || 0; };

/* ───── Las aperturas, con sus jugadas ya comprobadas ───── */
/* a: {id, color, lineas:[[nombre, texto]]…} → lineas:[{id, nombre, jugadas:[{san, uci, fen, fenD, epd, suya, num, nota, flechas, marcas}]}] */
function preparar(a) {
  const x = Object.assign({}, a, { lineas: a.lineas.map(([nombre, txt], k) => {
    const pos = new M.Pos(M.INICIO), jugadas = L.leerLinea(txt).map(j => {
      const m = buscar(pos, j.san); if (!m) throw new Error(`${a.nombre} · ${nombre}: no entiendo «${j.san}»`);
      const x = Object.assign({ uci: M.uci(m), fen: pos.fen(), epd: epd(pos), suya: pos.side === a.color, num: pos.full, lado: pos.side }, j);
      pos.make(m); x.fenD = pos.fen(); return x;
    });
    return { id: `${a.id}/${k}`, ap: a.id, nombre, jugadas };
  }) });
  // qué estudiar primero: cada fila, con su línea y el sitio exacto de la jugada
  x.mapa = (a.mapa || []).map(([rival, tu, para, linea, veces]) => {
    const l = x.lineas.find(l => l.nombre === linea), i = l ? l.jugadas.findIndex((j, i) => i && j.suya && j.san === tu && l.jugadas[i - 1].san === rival) : -1;
    if (i < 0) throw new Error(`${a.nombre}, mapa: ${rival} ${tu} no está en «${linea}»`);
    return { l, i, para, veces };
  });
  return x;
}
/* Las líneas de una apertura, con lo que hay que estudiar primero delante */
const porOrden = a => [...new Set([...a.mapa.map(f => f.l), ...a.lineas])];
/* Una línea escrita por Juan (en español o en inglés, con números o sin ellos) → texto de lineas.js */
function leerSuya(txt) {
  const g = P.leerPartida(txt.replace(/\d+\s*\.+/g, ' ').replace(/…/g, ' ')); if (!g.error) return g.sans;
  // en español: C caballo, A alfil, T torre, D dama, R rey
  const es = { C: 'N', A: 'B', T: 'R', D: 'Q', R: 'K' }, g2 = P.leerPartida(txt.replace(/\d+\s*\.+/g, ' ').replace(/…/g, ' ').replace(/(^|\s|=)([CATDR])(?=[a-h1-8x]|\s|$)/g, (m, a, b) => a + es[b]));
  if (g2.error) throw new Error(g2.error); return g2.sans;
}

/* ───── Lo que ya domina: cajas de repaso (1 día, 3, 7, 16, 35) ───── */
const DIAS = [0, 1, 3, 7, 16, 35], DIA = 864e5, DOMINADA = 3;
const clave = (l, j) => l.ap + '|' + j.epd;
function anotar(tarjetas, l, j, bien, ahora) {
  const k = clave(l, j), t = tarjetas[k] || { c: 0, t: 0 }; ahora = ahora || Date.now();
  // acertar dos veces el mismo día no la sube dos cajas: hay que recordarla otro día
  if (!bien) tarjetas[k] = { c: 0, t: ahora }; else if (t.c === 0 || t.t <= ahora) { const c = Math.min(DIAS.length - 1, t.c + 1); tarjetas[k] = { c, t: ahora + DIAS[c] * DIA }; }
}
const suyas = l => l.jugadas.filter(j => j.suya);
function estadoLinea(l, tarjetas, ahora) {
  ahora = ahora || Date.now(); const js = suyas(l), ts = js.map(j => tarjetas[clave(l, j)]);
  return { toca: ts.some(t => !t || t.t <= ahora), nueva: ts.some(t => !t), pct: Math.round(100 * ts.reduce((s, t) => s + Math.min(DOMINADA, t ? t.c : 0), 0) / (DOMINADA * Math.max(1, js.length))) };
}
function dominio(a, tarjetas) { const v = new Map(); for (const l of a.lineas) for (const j of suyas(l)) { const t = tarjetas[clave(l, j)]; v.set(j.epd, Math.min(DOMINADA, t ? t.c : 0)); } return v.size ? Math.round(100 * [...v.values()].reduce((a, b) => a + b, 0) / (DOMINADA * v.size)) : 0; }
/* Qué practicar ahora: primero lo que toca repasar, luego algo nuevo; pocas de una vez */
function cola(aps, tarjetas, n, ahora) {
  const ls = aps.flatMap(porOrden).map(l => ({ l, e: estadoLinea(l, tarjetas, ahora) })).filter(x => x.e.toca);
  const repaso = ls.filter(x => !x.e.nueva), nuevas = ls.filter(x => x.e.nueva), out = repaso.slice(0, n);
  // de las nuevas, una de cada apertura por turnos, para no hacer toda una y nada de las demás
  const por = new Map(); for (const x of nuevas) (por.get(x.l.ap) || por.set(x.l.ap, []).get(x.l.ap)).push(x);
  while (out.length < n && [...por.values()].some(v => v.length)) for (const v of por.values()) if (v.length && out.length < n) out.push(v.shift());
  return out.map(x => x.l);
}
/* Por dónde empezar una línea: las jugadas del principio que ya domina se hacen solas */
function empieza(l, tarjetas) { let i = 0; while (i < l.jugadas.length && (!l.jugadas[i].suya || ((tarjetas[clave(l, l.jugadas[i])] || {}).c || 0) >= DOMINADA)) i++; return i >= l.jugadas.length ? 0 : i; }

/* ───── Sus partidas contra el repertorio ───── */
/* aps: aperturas preparadas; ps: [{sans, lado, puntos}] → dónde se sale él y qué le juegan que no está */
function comparar(aps, ps) {
  const idx = [new Map(), new Map()];
  for (const a of aps) for (const l of a.lineas) l.jugadas.forEach((j, i) => { const m = idx[a.color], x = m.get(j.epd) || m.set(j.epd, { suya: j.suya, sigue: new Map() }).get(j.epd); if (!x.sigue.has(j.san)) x.sigue.set(j.san, { l, i }); });
  const sale = new Map(), nuevo = new Map(), porAp = {}; let n = 0, dentro = 0;
  for (const g of ps) {
    const m = idx[g.lado]; if (!m.size) continue; n++; let pos = new M.Pos(M.INICIO), ult = null, mal = null, fuera = null;
    for (let i = 0; i < g.sans.length && i < 40; i++) {
      const x = m.get(epd(pos)), s = g.sans[i];
      if (x) {
        if (x.sigue.has(s)) { ult = x.sigue.get(s); fuera = null; }
        else if (x.suya) { mal = { x, s, i, pos }; break; }
        else if (!fuera) fuera = { s, i, epd: epd(pos), fen: pos.fen(), l: ult };
      }
      const mv = buscar(pos, s); if (!mv) break; pos.make(mv);
    }
    if (ult || mal) { const id = (mal ? [...mal.x.sigue.values()][0] : ult).l.ap, a = porAp[id] || (porAp[id] = { n: 0, p: 0 }); a.n++; a.p += g.puntos; }
    const suma = (mapa, k, d) => { const e = mapa.get(k) || mapa.set(k, Object.assign({ n: 0, p: 0 }, d)).get(k); e.n++; e.p += g.puntos; };
    if (mal) suma(sale, epd(mal.pos) + mal.s, { fen: mal.pos.fen(), jugada: mal.s, antes: g.sans.slice(0, mal.i), toca: [...mal.x.sigue.keys()], donde: [...mal.x.sigue.values()][0], lado: g.lado });
    else { dentro++; if (fuera && fuera.l) suma(nuevo, fuera.epd + fuera.s, { fen: fuera.fen, jugada: fuera.s, antes: g.sans.slice(0, fuera.i), donde: fuera.l, lado: g.lado }); }
  }
  // primero lo que más puntos cuesta: veces × lo que se deja por debajo de la mitad (y algo por las veces)
  const lista = q => [...q.values()].map(e => Object.assign(e, { pct: Math.round(100 * e.p / e.n) })).sort((a, b) => b.n * (110 - b.pct) - a.n * (110 - a.pct));
  return { n, dentro, sale: lista(sale), nuevo: lista(nuevo), porAp };
}
/* «1.e4 c6 2.d4» en español */
function texto(sans, desde) { return sans.map((s, i) => { const k = i + (desde || 0); return (k % 2 ? (i ? '' : `${(k >> 1) + 1}…`) : `${(k >> 1) + 1}.`) + P.sanES(s); }).join(' '); }

/* ───── El vídeo en 3D de una línea (guion de clases/tres/guion.js) ───── */
const PZ = { C: 'caballo', A: 'alfil', T: 'torre', D: 'dama', R: 'rey' };
/* Las jugadas escritas dentro de una nota, dichas con palabras: «…Cxd5» → «caballo come en d5» */
const hablar = s => s.replace(/\d+(\.|…)\s*(?=…|[CATDR]?[a-h]?x?[a-h][1-8])/g, '').replace(/…(?=[CATDRa-h])/g, '')
  .replace(/\b([CATDR])([a-h])?(x)?([a-h][1-8])\+?/g, (m, p, d, x, c) => `${PZ[p]} ${d ? d + ' ' : ''}${x ? 'come en' : 'a'} ${c}`)
  .replace(/\b([a-h])x([a-h][1-8])\+?/g, '$1 come en $2').replace(/\b([a-h][1-8])-([a-h][1-8])\b/g, '$1 y $2').replace(/(\d+) %/g, '$1 por ciento').replace(/[|*«»]/g, '').replace(/…\s*$/, '.').replace(/…/g, ',').replace(/:\s*/g, ': ');
const COLOR = { v: 'g', r: 'r', o: 'o' };
function guionLinea(a, l) {
  const js = l.jugadas, escenas = []; let i = 0;
  const di = j => { const p = new M.Pos(j.fen); return P.decir(p, M.parseUci(p, j.uci)); };
  // el principio que ya se sabe (antes de la primera nota que toca) va seguido, sin explicar
  const pre = Math.min(js.length - 2, a.pre ? a.pre.split(' ').length : 0), golpes = [];
  const fin = () => { if (golpes.length) escenas.push({ truco: a.nombre.split(' ').map(x => /\d/.test(x) ? x : x.toUpperCase()).join(' ').slice(0, 22), titulo: l.nombre, fijate: a.truco || '', tono: '', desde: ini, ult, golpes: golpes.splice(0) }); };
  let ini = js[0].fen, ult = null;
  golpes.push({ voz: `${a.dicho || a.nombre}. ${a.color ? 'Juegas con negras.' : 'Juegas con blancas.'}`, cam: 'general' });
  for (let k = 0; k < pre; k += 3) { const t = js.slice(k, Math.min(pre, k + 3)); golpes.push({ voz: t.map(j => '|' + di(j)).join(', ') + '.', an: t.map(j => j.uci), cam: 'medio' }); i = k + t.length; }
  fin(); ini = js[i] ? js[i].fen : ini; ult = i ? js[i - 1].uci : null;
  while (i < js.length) {
    const t = [js[i]]; if (!js[i].nota && js[i + 1]) t.push(js[i + 1]); i += t.length;
    const j = t[t.length - 1], quien = x => x.suya ? 'tú' : 'tu rival', voz = t.map((x, k) => `${k ? 'y ' : ''}${quien(x)}, |${di(x)}`).join(', ');
    golpes.push({ voz: voz[0].toUpperCase() + voz.slice(1) + '.' + (j.nota ? ' ' + hablar(j.nota) : ''), an: t.map(x => x.uci), cam: j.nota ? 'cerca' : 'medio',
      senala: j.flechas.length || j.marcas.length ? [[...j.flechas.map(([d, h, c]) => `${d}-${h} ${COLOR[c]}`), ...j.marcas.map(c => `${c} o`)]] : [] });
    if (golpes.length >= 4 && js.length - i > 1) { fin(); ini = js[i].fen; ult = js[i - 1].uci; }
  }
  golpes.push({ voz: `Recuerda. ${hablar(a.ojo || (a.plan || [''])[0])}`, cam: 'general' }); fin();
  return { formato: 3, n: 0, tema: 'Repertorio', titulo: a.nombre, nombre: l.nombre, yo: a.color, escenas };
}

/* El vídeo resumen de una apertura: qué estudiar primero y qué sirve en otras partidas */
function guionResumen(a) {
  const di = j => { const p = new M.Pos(j.fen); return P.decir(p, M.parseUci(p, j.uci)); }, n = a.mapa.length;
  const escenas = a.mapa.map((f, k) => {
    const js = f.l.jugadas, r = js[f.i - 1], t = js[f.i], previas = js.slice(Math.max(0, f.i - 3), f.i - 1);   // un poco antes, para ver cómo se llega
    const golpes = previas.length ? [{ voz: `${k ? '' : 'Esto es lo primero que tienes que estudiar. '}${previas.map(j => '|' + di(j)).join(', ').replace(/^\|./, x => x.toUpperCase())}.`, an: previas.map(j => j.uci), cam: 'general' }] : [];
    golpes.push({ voz: `Si tu rival juega |${di(r)}, tú, |${di(t)}. ${hablar(f.para)}`, an: [r.uci, t.uci], cam: 'medio', senala: t.flechas.length ? [t.flechas.map(([d, h, c]) => `${d}-${h} ${COLOR[c]}`)] : [] });
    if (f.veces) golpes.push({ voz: `Te lo han jugado ${f.veces} veces.`, cam: 'general' });
    return { truco: `${k + 1} DE ${n}`, titulo: `Si ${texto([r.san], f.i - 1)}, tú ${P.sanES(t.san)}`, fijate: a.truco || '', tono: 'v', desde: previas.length ? previas[0].fen : r.fen, ult: f.i - 1 - previas.length > 0 ? js[f.i - 2 - previas.length].uci : null, golpes };
  });
  const ult = a.mapa[n - 1].l.jugadas, fin = ult[ult.length - 1];
  (a.otras || []).forEach((x, k) => { if (!k) escenas.push({ truco: 'EN OTRAS PARTIDAS', titulo: 'Esto te sirve siempre', fijate: '', tono: '', desde: fin.fenD, ult: fin.uci, golpes: [] }); escenas[n].golpes.push({ voz: hablar(x), cam: 'general' }); });
  return { formato: 3, n: 0, tema: 'Repertorio', titulo: a.nombre, nombre: 'Qué estudiar', yo: a.color, escenas };
}

const API = { epd, preparar, leerSuya, anotar, estadoLinea, dominio, cola, empieza, comparar, texto, hablar, guionLinea, guionResumen, porOrden, DOMINADA };
if (NODE) module.exports = API; else root.Repertorio = API;
})(typeof self !== 'undefined' ? self : this);
