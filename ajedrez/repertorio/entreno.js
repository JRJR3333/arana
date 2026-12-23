/* El repertorio (0.68.0): lo que no es pantalla. Convierte lineas.js en posiciones, lleva lo que Juan ya domina
   (repaso espaciado), compara sus partidas con el repertorio y hace el guion del vídeo en 3D de cada línea.
   Funciona en el navegador (self.Repertorio) y en Node (require). */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports;
const M = NODE ? require('../motor.js') : root.AjedrezMotor, P = NODE ? require('../profesor.js') : root.Profesor, L = NODE ? require('./lineas.js') : root.RepertorioLineas,
  I = NODE ? require('../ideas.js') : root.IdeasAjedrez, ERR = (NODE ? require('./errores.js') : root.RepertorioErrores) || { errores: {}, sigue: {} };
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
/* Formato largo (0.73.0, lo pidió Juan: vídeos más largos y mejor explicados, hasta 10 minutos). De cada línea: de qué va, cada jugada
   con su porqué y la idea del rival, los errores que de verdad salen en sus partidas con su castigo (errores.js), qué hacer si se
   equivoca el rival, cómo sigue la partida y qué recordar. Solo se dice lo que está en las notas o se comprueba con motor.js e ideas.js. */
const may = s => /^[|*]*[a-h][1-8]/.test(s) ? s : s.replace(/^([¿¡|*]*)(\p{L})/u, (m, a, b) => a + b.toUpperCase()), LARGO = 60;
const dice = (fen, uci) => { const p = new M.Pos(fen); return P.decir(p, M.parseUci(p, uci)); };
const tras = (fen, uci) => { const p = new M.Pos(fen); p.make(M.parseUci(p, uci)); return p.fen(); };
const corto = (s, n) => { if (s.length <= n) return s; const t = s.slice(0, n - 1).replace(/\s+\S*$/, ''); return t.replace(/[,:;.]$/, '') + '…'; };
const marcas = j => [...j.flechas.map(([d, h, c]) => `${d}-${h} ${COLOR[c]}`), ...j.marcas.map(c => `${c} o`)];
const cabeza = a => a.nombre.split(' ').map(x => /\d/.test(x) ? x : x.toUpperCase()).join(' ').slice(0, 22);
/* Las ideas de una jugada de la línea que no estén ya dichas en su nota (misma casilla o misma palabra) */
const DICHO = { desarrolla: /desarroll|sac|pieza/i, centro: /centro|peon|peón/i, enroque: /enro|rey/i, cambia: /cambi/i, jaque: /jaque/i, recupera: /recuper/i, gana: /gana|gratis|come|de más/i, columna: /torre|columna/i };
function ideasDe(l, i, n) {
  const js = l.jugadas, j = js[i], nota = hablar(j.nota || ''), ant = js[i - 1], p = new M.Pos(j.fen), q = ant && new M.Pos(ant.fen), come = (p, u) => (M.parseUci(p, u) >> 17) & 3;
  let v = pule(I.ideas(j.fen, j.uci, js.slice(i, i + 6).map(x => x.uci), { rival: !j.suya }), !j.suya);
  // si le acaban de comer ahí, no gana: recupera
  if (ant && ant.uci.slice(2, 4) === j.uci.slice(2, 4) && come(q, ant.uci) && come(p, j.uci) && !v.some(x => x.k === 'cambia')) v = [{ k: 'recupera', que: `recuperar lo que ${j.suya ? 'te' : 'le'} acaban de comer`, no: 'no recuperaba nada', senala: [] }, ...v.filter(x => !/^(gana|cambia|recupera)$/.test(x.k))];
  return v.filter(x => !(nota && /^(desarrolla|centro)$/.test(x.k)) && !(DICHO[x.k] && DICHO[x.k].test(nota)) && !((x.que.match(/\b[a-h][1-8]\b/g) || []).some(c => nota.includes(c)))).slice(0, n);
}
const juntar = v => v.length > 1 ? `${v[0]}, y además ${v[1]}` : v[0];
/* Las casillas que nombra un consejo, marcadas en el tablero */
const nombradas = txt => { const c = [...new Set(txt.match(/\b[a-h][1-8]\b/g) || [])].slice(0, 4); return c.length ? [c.map(x => `${x} o`)] : []; };
/* Las ideas tal como se dicen: sin puntos sueltos a mitad de un cambio, y las señales del rival en rojo */
const pule = (v, rival) => v.filter(x => !(x.k === 'gana' && !/^comer/.test(x.que))).map(x => ({ k: x.k, no: x.no, que: x.que.replace(/ y ganar \d+ puntos?/, ''), senala: rival ? x.senala.map(s => s.replace(/^(\S+) g/, '$1 r')) : x.senala }));
/* Una sola señal por casilla o flecha (se queda la que lleva rótulo) */
const unicas = v => { const m = new Map(); for (const s of v) { const k = s.split(' ')[0], y = m.get(k); if (!y || s.length > y.length) m.set(k, s); } return [...m.values()]; };
/* Lo que cuesta un error, contado sobre el tablero (o cómo queda, si no se pierden piezas) */
function cuesta(fen, linea, lado, cp) {
  const d = P.materialTras(fen, linea, linea.length, lado) - P.material(new M.Pos(fen), lado);
  if (-d * 100 > cp + 130) return '';   // material que se recupera después: no se dice
  return d <= -8 ? 'la dama' : d <= -2 ? `${-d} puntos de material` : d === -1 ? 'un peón' : '';
}
/* Un error y su castigo, en una escena. de: 'tuyo' (lo que no hay que jugar) o 'suyo' (cómo aprovecharlo). null si no se puede explicar */
function escenaError(a, l, i, e, de) {
  const j = l.jugadas[i], mio = de === 'tuyo', lado = new M.Pos(j.fen).side, golpes = [], g = (voz, x) => golpes.push(Object.assign({ voz, cam: 'medio' }, x));
  const veces = mio ? (e.yo > 1 ? `Tú lo has jugado ${e.yo} veces.` : e.n > 1 ? `En tus partidas ha salido ${e.n} veces.` : e.n ? 'Ha salido en una de tus partidas.' : 'Parece natural, pero no funciona.') : e.n - e.yo > 1 ? `Te lo han jugado ${e.n - e.yo} veces.` : 'Ha salido en tus partidas.';
  g(`${mio ? 'Lo que no debes jugar aquí es' : 'Si tu rival se equivoca y juega'} |${dice(j.fen, e.u)}${mio ? '' : ', tienes que aprovecharlo'}. ${veces}`, { an: [`${e.u} ${e.cp >= 250 ? '??' : '?'}`] });
  let fen = tras(j.fen, e.u); const f0 = fen, pv = e.pv.slice(), r = pv[0], id = pule(I.ideas(fen, r, pv, { rival: mio, mate: e.mate }), mio).slice(0, 2);
  g(`${mio ? 'Está mal, porque te contestan' : 'La respuesta es'} |${dice(fen, r)}.${id.length ? ` La idea es ${juntar(id.map(x => x.que))}.` : ''}`, { an: [`${r} !`], cam: 'cerca', senala: id.length ? [unicas(id.flatMap(x => x.senala))] : [] });
  // se enseña el resto del castigo hasta donde se ve lo que cuesta
  let n = 1, precio = cuesta(j.fen, [e.u, ...pv.slice(0, 1)], lado, e.cp); while (!precio && n < pv.length) { n++; precio = cuesta(j.fen, [e.u, ...pv.slice(0, n)], lado, e.cp); }
  if (!precio) n = Math.min(3, pv.length); else if (n % 2 === 0 && n < pv.length) n++;
  if (e.mate && e.mate <= 3) n = pv.length;
  fen = tras(fen, r); const resto = pv.slice(1, n);
  for (let k = 0; k < resto.length; k += 2) { const t = resto.slice(k, k + 2), v = t.map((u, q) => { const s = `${(q === 0) === mio ? 'tú' : 'él'}, |${dice(fen, u)}`; fen = tras(fen, u); return s; }); g(`${k ? 'Después' : 'Y sigue así'}: ${v.join(', y ')}.`, { an: t }); }
  precio = cuesta(j.fen, [e.u, ...pv.slice(0, n)], lado, e.cp);
  const mate = e.mate && e.mate <= 3, va = P.comoVa(lado ? -e.queda : e.queda, mio ? lado : lado ^ 1);
  const total = mate ? (mio ? 'Y es mate: se acaba la partida.' : 'Y es mate. Partida ganada.') : precio ? (mio ? `Por esa jugada pierdes ${precio}.` : `Con eso ganas ${precio}.`) : mio ? (va === 'igualado' || /algo mejor|ventaja/.test(va) ? 'No pierdes piezas, pero se te va la ventaja que tenías.' : `No pierdes piezas, pero te quedas ${va}.`) : va === 'igualado' ? 'No ganas piezas, pero ya no tienes problemas.' : `No ganas piezas todavía, pero te quedas ${va}.`;
  let falta = ''; if (mio) { const f = I.faltan(ideasDe(Object.assign({}, l, { jugadas: l.jugadas.map(x => Object.assign({}, x, { nota: '' })) }), i, 3), I.ideas(j.fen, e.u, [])).filter(x => x.no !== 'no ganaba nada')[0]; falta = ` La buena es ${dice(j.fen, j.uci)}${f ? `. Sirve para ${f.que}, y la otra ${f.no}` : ''}.`; }
  g(total + falta, { cam: 'general' });
  return { truco: mio ? 'ERROR TÍPICO' : 'SI ÉL SE EQUIVOCA', titulo: corto(mio ? `Aquí no juegues ${sanDe(j.fen, e.u)}` : `Castiga ${sanDe(j.fen, e.u)}`, 34), fijate: mio ? corto(`La buena: ${P.sanES(j.san)}. ${a.truco || ''}`.trim(), LARGO) : a.truco || '', tono: mio ? 'r' : 'v', desde: j.fen, ult: i ? l.jugadas[i - 1].uci : null, golpes };
}
const sanDe = (fen, uci) => { const p = new M.Pos(fen), ls = M.legal(p); return P.sanES(M.san(p, M.parseUci(p, uci), ls)); };
/* Los errores de una línea que más vale la pena contar: los que más salen y más cuestan. Los del principio común solo si son suyos */
function erroresDe(l, desde, tuyos, suyos) {
  const c = []; l.jugadas.forEach((j, i) => { if (i >= desde) for (const e of ERR.errores[(j.suya ? 's' : 'r') + j.epd] || []) c.push({ i, e, suya: j.suya, v: (e.n + 2 * e.yo + .3) * Math.min(e.cp, 500) }); });
  c.sort((x, y) => y.v - x.v); const vistos = new Set(), toma = (s, n) => c.filter(x => x.suya === s && !vistos.has(x.i) && vistos.add(x.i)).slice(0, n);
  return [...toma(true, tuyos), ...toma(false, suyos)];
}
/* Una jugada de la línea, con su porqué */
function golpeJugada(l, i, vez) {
  const j = l.jugadas[i], id = ideasDe(l, i, j.suya ? (j.nota ? 1 : 2) : 1), nota = j.nota ? ' ' + hablar(j.nota) : '';
  const que = id.length ? juntar(id.map(x => x.que)) : '', S = marcas(j), sen = [...(S.length ? [S] : []), ...id.map(x => x.senala)].filter(x => x.length);
  const porque = !que ? '' : j.suya ? (nota ? ` Además sirve para ${que}.` : ` Sirve para ${que}.`) : [` Su idea es ${que}.`, ` Con eso quiere ${que}.`, ` Lo hace para ${que}.`][vez % 3];
  const inicio = j.suya ? ['Tú juegas', 'Tu jugada es', 'Contesta con'][vez % 3] : ['Tu rival juega', 'Él sigue con', 'Las ' + (j.lado ? 'negras' : 'blancas') + ' juegan'][vez % 3];
  return { voz: `${inicio} |${dice(j.fen, j.uci)}.${nota}${porque}`, an: [j.uci], cam: j.nota ? 'cerca' : 'medio', senala: sen.length ? [unicas(sen.flat())] : [] };
}
function guionLinea(a, l) {
  const js = l.jugadas, escenas = [], N = js.length, pre = Math.max(0, Math.min(N - 2, a.pre ? a.pre.split(' ').length : 0));
  const esc = (truco, titulo, golpes, x) => escenas.push(Object.assign({ truco, titulo: corto(titulo, 34), fijate: a.truco || '', tono: '', golpes }, x));
  const ult = i => ({ desde: i < N ? js[i].fen : js[N - 1].fenD, ult: i ? js[i - 1].uci : null });
  // de qué va: la apertura, cómo se llega y el plan
  const intro = [{ voz: `${a.dicho || a.nombre}. ${a.color ? 'Juegas con negras.' : 'Juegas con blancas.'} Vamos a ver qué hacer en esta línea, y sobre todo por qué.`, cam: 'general' }];
  for (let k = 0; k < pre; k += 2) { const t = js.slice(k, Math.min(pre, k + 2)); intro.push({ voz: `${k ? 'Después' : 'Se llega así'}: ${t.map(j => '|' + dice(j.fen, j.uci)).join(', y ')}.`, an: t.map(j => j.uci), cam: 'medio' }); }
  esc(cabeza(a), l.nombre, intro, ult(0));
  if (a.plan && a.plan.length) esc('TU PLAN', 'Qué buscas en esta apertura', a.plan.map((p, k) => ({ voz: `${['Tu plan tiene ' + (a.plan.length === 1 ? 'una idea.' : a.plan.length + ' ideas.'), 'La segunda.', 'Y la tercera.'][k] || 'Otra más.'} ${may(hablar(p))}`, cam: 'general', senala: nombradas(hablar(p)) })), ult(pre));
  // jugada a jugada, con los errores en su sitio
  const er = erroresDe(l, pre, 3, 2); let golpes = [], ini = pre, parte = 1, vs = 0, vt = 0;
  const cierra = i => { if (golpes.length) esc(`PASO ${parte++}`, l.nombre, golpes, ult(ini)); golpes = []; ini = i; };
  for (let i = pre; i < N; i++) {
    golpes.push(golpeJugada(l, i, js[i].suya ? vt++ : vs++)); const e = er.filter(x => x.i === i);
    if (e.length || (golpes.length >= 4 && js[i].suya && N - i > 2)) cierra(i + 1);
    for (const x of e) escenas.push(escenaError(a, l, i, x.e, x.suya ? 'tuyo' : 'suyo'));
  }
  cierra(N);
  // y después: cómo queda y cómo puede seguir
  const fin = js[N - 1].fenD, s = ERR.sigue[epd(new M.Pos(fin))], dos = [];
  if (s) {
    const lado = new M.Pos(fin).side, va = P.comoVa(lado ? -s.cp : s.cp, a.color); let fen = fin;
    dos.push({ voz: `Hasta aquí la línea. ${va === 'igualado' ? 'La posición está igualada, y tú sabes lo que hay que hacer.' : `Según el ordenador, estás ${va}${va === 'algo peor' ? ', pero la diferencia es pequeña' : ''}.`} Mira cómo puede seguir la partida.`, cam: 'general' });
    s.pv.slice(0, 4).forEach((u, k) => { const suya = new M.Pos(fen).side === a.color, id = pule(I.ideas(fen, u, s.pv.slice(k), { rival: !suya }), !suya)[0], otra = k && s.pv[k - 1].slice(2, 4) === u.slice(2, 4) && id && id.k === 'gana'; if (otra) id.que = 'recuperar'; dos.push({ voz: `${suya ? (k > 1 ? 'Luego tú' : 'Tú') : (k > 1 ? 'Después él' : 'Él')}, |${dice(fen, u)}${id ? `, para ${id.que}` : ''}.`, an: [u], cam: 'medio', senala: id ? [id.senala] : [] }); fen = tras(fen, u); });
    dos.push({ voz: 'No hace falta que te lo aprendas de memoria. Es un ejemplo de cómo se usan las ideas.', cam: 'general' });
    esc('Y DESPUÉS', 'Cómo sigue la partida', dos, ult(N));
  }
  const cierre = [{ voz: `Para terminar, lo que tienes que recordar. ${hablar(a.ojo || (a.plan || [''])[0])}`, cam: 'general' }];
  const mal = er.filter(x => x.suya)[0]; if (mal) cierre.push({ voz: `En esta línea, cuidado con ${dice(js[mal.i].fen, mal.e.u)}: la buena es ${dice(js[mal.i].fen, js[mal.i].uci)}.`, cam: 'general' });
  if (a.otras && a.otras.length) cierre.push({ voz: `Y esto te sirve en cualquier partida. ${hablar(a.otras[a.lineas.indexOf(l) % a.otras.length] || a.otras[0])}`, cam: 'general' });
  esc('RECUERDA', 'Lo que te llevas', cierre, ult(N));
  return { formato: 3, n: 0, tema: 'Repertorio', titulo: a.nombre, nombre: l.nombre, yo: a.color, escenas };
}

/* El vídeo resumen de una apertura: qué estudiar primero (con el porqué y el error de cada una) y qué sirve en otras partidas */
function guionResumen(a) {
  const n = a.mapa.length, escenas = [{ truco: cabeza(a), titulo: 'Qué estudiar primero', fijate: a.truco || '', tono: '', golpes: [{ voz: `${a.dicho || a.nombre}. Estas son las ${n} respuestas que tienes que saber, por orden de importancia.`, cam: 'general' }, ...(a.plan || []).map((p, k) => ({ voz: `${['Antes, tu plan.', 'También:', 'Y además:'][k] || 'Y:'} ${may(hablar(p))}`, cam: 'general' }))] }];
  a.mapa.forEach((f, k) => {
    const js = f.l.jugadas, r = js[f.i - 1], t = js[f.i], previas = js.slice(0, f.i - 1), golpes = [];
    for (let q = 0; q < previas.length; q += 3) { const p = previas.slice(q, q + 3); golpes.push({ voz: `${q ? 'Después' : ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima'][k] || 'Otra'}${q ? ':' : ' situación.'} ${(q ? x => x : may)(p.map(j => '|' + dice(j.fen, j.uci)).join(', '))}.`, an: p.map(j => j.uci), cam: q ? 'medio' : 'general' }); }
    const id = ideasDe(f.l, f.i - 1, 1);
    golpes.push({ voz: `Tu rival juega |${dice(r.fen, r.uci)}.${id.length ? ` Su idea es ${id[0].que}.` : ''}${f.veces ? ` Te lo han jugado ${f.veces} veces.` : ''}`, an: [r.uci], cam: 'medio', senala: id.length ? [id[0].senala] : [] });
    const g = golpeJugada(f.l, f.i, k); golpes.push(g, { voz: `En resumen: ${hablar(f.para).replace(/^\p{L}/u, x => x.toLowerCase())}`, cam: 'general' });
    escenas.push({ truco: `${k + 1} DE ${n}`, titulo: `Si ${texto([r.san], f.i - 1)}, tú ${P.sanES(t.san)}`, fijate: a.truco || '', tono: 'v', desde: js[0].fen, ult: null, golpes });
    const e = (ERR.errores['s' + t.epd] || [])[0]; if (e) escenas.push(escenaError(a, f.l, f.i, e, 'tuyo'));
  });
  const ult = a.mapa[n - 1].l.jugadas, fin = ult[ult.length - 1];
  if ((a.otras || []).length) escenas.push({ truco: 'EN OTRAS PARTIDAS', titulo: 'Esto te sirve siempre', fijate: '', tono: '', desde: fin.fenD, ult: fin.uci, golpes: a.otras.map(x => ({ voz: hablar(x), cam: 'general' })) });
  return { formato: 3, n: 0, tema: 'Repertorio', titulo: a.nombre, nombre: 'Qué estudiar', yo: a.color, escenas };
}

const API = { epd, preparar, leerSuya, anotar, estadoLinea, dominio, cola, empieza, comparar, texto, hablar, guionLinea, guionResumen, porOrden, DOMINADA };
if (NODE) module.exports = API; else root.Repertorio = API;
})(typeof self !== 'undefined' ? self : this);
