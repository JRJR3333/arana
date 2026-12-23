/* El profesor de ajedrez de la araña (0.61.0, lo pidió Juan): lee sus partidas (PGN o su cuenta de chess.com),
   las pasa por Stockfish, encuentra los errores graves, errores e imprecisiones y los explica en español sencillo.
   Usa motor.js para las reglas y Stockfish 19 lite (stockfish/) para valorar. No toca la sala ni el cerebro de la araña.
   Funciona en el navegador (self.Profesor) y en Node (require). */
(function (root) {
'use strict';
const M = typeof module !== 'undefined' && module.exports ? require('./motor.js') : root.AjedrezMotor;

/* ───── Piezas y jugadas en español ───── */
const NOMBRE = ['', 'peón', 'caballo', 'alfil', 'torre', 'dama', 'rey'];
const ARTI = ['', 'el', 'el', 'el', 'la', 'la', 'el'];
const LO = ['', 'lo', 'lo', 'lo', 'la', 'la', 'lo'];
const puntos = n => n + (n === 1 ? ' punto' : ' puntos');
const VALOR = [0, 1, 3, 3, 5, 9, 0];
const LETRA_ES = { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' };
const sanES = s => String(s).replace(/[NBRQK]/g, ch => LETRA_ES[ch]);
const tipo = (pos, sq) => pos.b[sq] & 7;
const color = (pos, sq) => pos.b[sq] >> 3;
const casilla = sq => M.sqName(sq);

/* Cómo se dice una jugada en voz alta: «caballo come en e5, jaque» */
function decir(pos, m) {
  const f = M.mFrom(m), t = M.mTo(m), p = tipo(pos, f), fl = m >> 17;
  let s;
  if (fl & 4) s = t > f ? 'enroque corto' : 'enroque largo';
  else s = NOMBRE[p] + ((fl & 3) ? ' come en ' : ' a ') + casilla(t) + (((m >> 14) & 7) ? ', y corona ' + NOMBRE[(m >> 14) & 7] : '');
  pos.make(m); const j = M.inCheck(pos), mate = j && !M.legal(pos).length; pos.unmake();
  return s + (mate ? ', jaque mate' : j ? ', jaque' : '');
}

/* ───── Leer PGN ───── */
function partirPGN(txt) {
  const out = []; let cur = [], visto = false;
  for (const l of String(txt).replace(/\r/g, '').split('\n')) {
    if (/^\s*\[\w+\s+"/.test(l) && visto) { out.push(cur.join('\n')); cur = []; visto = false; }
    if (l.trim() && !/^\s*\[/.test(l)) visto = true;
    cur.push(l);
  }
  if (cur.join('').trim()) out.push(cur.join('\n'));
  return out.filter(g => /\S/.test(g.replace(/\[[^\]]*\]/g, '')));
}
function quitarRuido(mt) {
  let s = mt.replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' ');
  let r = '', d = 0;
  for (const ch of s) { if (ch === '(') d++; else if (ch === ')') d = Math.max(0, d - 1); else if (!d) r += ch; }
  return r.replace(/\$\d+/g, ' ').replace(/(^|\s)\d+\.(\.\.)?/g, ' ').replace(/(1-0|0-1|1\/2-1\/2|\*)\s*$/, ' ');
}
function buscarSAN(pos, tok) {
  tok = tok.replace(/[+#!?]+$/g, '').replace(/^0-0-0$/, 'O-O-O').replace(/^0-0$/, 'O-O').replace(/([a-h][18])([NBRQ])$/, '$1=$2');
  const ls = M.legal(pos);
  for (const m of ls) if (M.san(pos, m, ls).replace(/[+#]/g, '') === tok) return m;
  // tolerante: desambiguación de más o de menos (Nge2, Rad1…), «x» que falta
  const r = /^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQ]))?$/.exec(tok); if (!r) return 0;
  const pz = r[1] ? ' PNBRQK'.indexOf(r[1]) : 1, to = r[4], pro = r[5] ? ' PNBRQK'.indexOf(r[5]) : 0;
  const c = ls.filter(m => tipo(pos, M.mFrom(m)) === pz && casilla(M.mTo(m)) === to && ((m >> 14) & 7) === pro &&
    (!r[2] || casilla(M.mFrom(m))[0] === r[2]) && (!r[3] || casilla(M.mFrom(m))[1] === r[3]));
  return c.length === 1 ? c[0] : 0;
}
function leerPartida(txt) {
  const tags = {}; txt.replace(/\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]/g, (_, k, v) => { tags[k] = v; return ''; });
  const fen0 = tags.FEN || M.INICIO, pos = new M.Pos(fen0), ucis = [], sans = [], reloj = [];
  // el reloj de chess.com y Lichess: {[%clk 0:02:59.5]} detrás de cada jugada → segundos que le quedaban
  const sinTags = txt.replace(/^\s*\[\w+\s+"(?:[^"\\]|\\.)*"\]\s*$/gm, ' ').replace(/\[%clk\s+(\d+):(\d+):(\d+(?:\.\d+)?)\]/g, (_, h, m, s) => ` }§clk:${+h * 3600 + +m * 60 + +s}{ `);
  const toks = quitarRuido(sinTags).split(/\s+/).filter(Boolean);
  for (const t of toks) {
    if (t.startsWith('§clk:')) { if (ucis.length) reloj[ucis.length - 1] = +t.slice(5); continue; }
    const m = buscarSAN(pos, t);
    if (!m) return { tags, fen0, ucis, sans, error: `No entiendo la jugada «${t}» (después de ${sans.length} medias jugadas).` };
    sans.push(M.san(pos, m)); ucis.push(M.uci(m)); pos.make(m);
  }
  return { tags, fen0, ucis, sans, reloj: reloj.length ? reloj : null, error: ucis.length ? '' : 'La partida no tiene jugadas.' };
}
function leerPGN(txt) { return partirPGN(txt).map(leerPartida); }

/* ───── Stockfish por UCI (el mismo trato en el navegador y en Node) ───── */
function crearUCI(enviar) {
  let espera = null, cola = Promise.resolve();
  const o = {
    recibir(l) {
      l = String(l).trim(); if (!espera) return;
      if (espera.re) { if (espera.re.test(l)) { const e = espera; espera = null; e.ok(); } return; }
      if (l.startsWith('info ') && l.includes(' pv ') && !/ (lower|upper)bound/.test(l)) {
        const k = +(/ multipv (\d+)/.exec(l) || [0, 1])[1], sc = / score (cp|mate) (-?\d+)/.exec(l); if (!sc) return;
        espera.lin[k - 1] = { depth: +(/ depth (\d+)/.exec(l) || [0, 0])[1], cp: sc[1] === 'cp' ? +sc[2] : null, mate: sc[1] === 'mate' ? +sc[2] : null, pv: l.slice(l.indexOf(' pv ') + 4).trim().split(/\s+/) };
      } else if (l.startsWith('bestmove')) { const e = espera; espera = null; e.ok(e.lin); }
    },
    esperar(cmd, re) { return new Promise(ok => { espera = { re, ok }; enviar(cmd); }); },
    async iniciar() { await o.esperar('uci', /^uciok/); enviar('setoption name MultiPV value 1'); await o.esperar('isready', /^readyok/); },
    /* Valoración desde el lado que mueve: {cp, mate, best, pv} */
    evaluar(fen, depth) { return o.varias(fen, depth, 1).then(v => v[0] || { cp: undefined, mate: undefined, pv: [], best: '' }); },
    /* Las n mejores jugadas, de mejor a peor (0.70.0) */
    varias(fen, depth, n) {
      const tarea = cola.then(() => new Promise(ok => {
        if (n > 1) enviar('setoption name MultiPV value ' + n);
        espera = { lin: [], ok }; enviar('position fen ' + fen); enviar('go depth ' + (depth || 12));
      })).then(lin => { if (n > 1) enviar('setoption name MultiPV value 1'); return lin.filter(Boolean).map(l => ({ cp: l.cp, mate: l.mate, pv: l.pv || [], best: (l.pv || [])[0] || '' })); });
      cola = tarea.catch(() => {}); return tarea;
    }
  };
  return o;
}

/* ───── Probabilidad de ganar (la fórmula de Lichess) ───── */
const ganarPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
// Valoración para las blancas: {cp, mate} → número de «centipeones» (el mate cuenta como mucho)
function cpBlancas(ev, negrasMueven) {
  const s = negrasMueven ? -1 : 1;
  if (ev.mate != null) return s * (ev.mate > 0 ? 10000 - ev.mate * 10 : ev.mate < 0 ? -10000 - ev.mate * 10 : 0);
  return s * (ev.cp || 0);
}
const pctPara = (cpW, lado) => { const c = Math.max(-2000, Math.min(2000, cpW)); return lado ? 100 - ganarPct(c) : ganarPct(c); };
// Precisión de una jugada (fórmula de Lichess, 0–100)
const precision = caida => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, caida)) - 3.1669));
/* Umbrales en puntos de «probabilidad de ganar» (los de Lichess: 30/20/10 sobre ±1, aquí sobre 0–100) */
const UMBRAL = { grave: 15, error: 10, imprecision: 5 };
const TIPO = {
  grave: { txt: 'Error grave', marca: '??', color: '#ff4f6d' },
  error: { txt: 'Error', marca: '?', color: '#ffb340' },
  imprecision: { txt: 'Imprecisión', marca: '?!', color: '#ffe066' }
};

function material(pos, lado) {
  let m = 0;
  for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = pos.b[s]; if (p) m += (p >> 3 === lado ? 1 : -1) * VALOR[p & 7]; }
  return m;
}
// Juega una línea UCI (sin pasar de n medias jugadas) y devuelve el material final para «lado»
function materialTras(fen, linea, n, lado) {
  const pos = new M.Pos(fen); let k = 0;
  let come = -1;   // no se corta a mitad de un cambio: si la última jugada come, se sigue hasta que acabe (0.65.0)
  for (const u of linea) { const m = M.parseUci(pos, u); if (!m || (k >= n && !((m >> 17) & 3))) break; come = (m >> 17) & 3 ? M.mTo(m) : -1; pos.make(m); k++; }
  const mat = material(pos, lado); if (come < 0) return mat;
  const g = recobra(pos, come); return mat + (pos.side === lado ? g : -g);
}
// Lo que gana quien mueve si sigue comiendo en esa casilla (siempre con su pieza más barata; 0 si no le conviene)
function recobra(pos, sq) {
  const v = VALOR[tipo(pos, sq)]; let c = 0, vc = 99;
  for (const m of M.legal(pos)) if (M.mTo(m) === sq && (m >> 17) & 3) { const x = VALOR[tipo(pos, M.mFrom(m))] || 50; if (x < vc) { vc = x; c = m; } }
  if (!c) return 0; pos.make(c); const r = Math.max(0, v - recobra(pos, sq)); pos.unmake(); return r;
}
function lineaSAN(fen, linea, n) {
  const ss = M.sanLista(fen, linea.slice(0, n)), pos = new M.Pos(fen); let num = pos.full, negras = pos.side === 1, out = [];
  ss.forEach((s, i) => { const b = negras ? i % 2 === 1 : i % 2 === 0; out.push((b ? num + '. ' : i === 0 ? num + '… ' : '') + sanES(s)); if (!b) num++; });
  return out.join(' ');
}
function comoVa(cpW, lado) {
  const v = (lado ? -cpW : cpW) / 100;
  if (Math.abs(cpW) >= 9000) return v > 0 ? 'con mate a favor' : 'recibiendo mate';
  if (v >= 3) return 'ganando claramente'; if (v >= 1.5) return 'con mucha ventaja'; if (v >= 0.6) return 'algo mejor';
  if (v > -0.6) return 'igualado'; if (v > -1.5) return 'algo peor'; if (v > -3) return 'bastante peor'; return 'perdiendo claramente';
}

/* ───── Por qué es un error: en palabras sencillas ───── */
function explicar(j) {
  const pos = new M.Pos(j.fen), lado = pos.side, yo = new M.Pos(j.fen);
  const m = M.parseUci(pos, j.uci), mejor = M.parseUci(pos, j.mejor);
  const tuJugada = sanES(j.san), laMejor = mejor ? sanES(M.san(pos, mejor)) : '';
  const despues = new M.Pos(j.fen); if (m) despues.make(m);
  const fenD = despues.fen(), resp = j.respuesta || [];
  const ahora = material(yo, lado);
  const perdido = ahora - materialTras(fenD, resp, 5, lado);
  const ganable = materialTras(j.fen, j.lineaMejor || [], 6, lado) - ahora;
  let causa = 'posicion', texto = '';
  const respM = resp[0] ? M.parseUci(despues, resp[0]) : 0;
  if (j.evDespues.mate != null && j.evDespues.mate > 0) {
    causa = 'mate-permitido';
    texto = `Con ${tuJugada} dejas que tu rival te dé mate en ${j.evDespues.mate}: ${lineaSAN(fenD, resp, j.evDespues.mate * 2 - 1)}.`;
  } else if (j.evAntes.mate != null && j.evAntes.mate > 0 && !(j.evDespues.mate != null && j.evDespues.mate < 0)) {
    causa = 'mate-perdido';
    texto = `¡Tenías mate en ${j.evAntes.mate}! Empezaba con ${laMejor}: ${lineaSAN(j.fen, j.lineaMejor, j.evAntes.mate * 2 - 1)}.`;
  } else if (perdido >= 2 && respM && (respM >> 17) & 3) {
    const sq = M.mTo(respM), pz = tipo(despues, sq), movida = sq === M.mTo(m);
    causa = 'pieza-colgada';
    texto = movida
      ? `Tu ${NOMBRE[pz]} en ${casilla(sq)} se queda sin defensa: el rival ${LO[pz]} come con ${sanES(M.san(despues, respM))}. En pocas jugadas pierdes ${puntos(perdido)} de material.`
      : `Después de ${tuJugada} el rival come tu ${NOMBRE[pz]} de ${casilla(sq)} con ${sanES(M.san(despues, respM))}. En pocas jugadas pierdes ${puntos(perdido)} de material.`;
  } else if (perdido >= 2) {
    causa = 'material-perdido';
    texto = `Después de ${tuJugada} el rival gana material (${puntos(perdido)}) con ${lineaSAN(fenD, resp, 4)}.`;
  } else if (ganable >= 2 && mejor && ((mejor >> 17) & 3)) {
    const pz = tipo(pos, M.mTo(mejor)) || 1;
    causa = 'captura-perdida';
    texto = m && M.mTo(m) === M.mTo(mejor) ? `Había que comer en ${casilla(M.mTo(mejor))}, pero con ${ARTI[tipo(pos, M.mFrom(mejor))]} ${NOMBRE[tipo(pos, M.mFrom(mejor))]} de ${casilla(M.mFrom(mejor))}: ${laMejor}.` : `Podías ganar ${ARTI[pz]} ${NOMBRE[pz]} de ${casilla(M.mTo(mejor))} con ${laMejor}. Tu rival ${LO[pz]} había dejado sin defensa.`;
  } else if (ganable >= 2) {
    causa = 'tactica-perdida';
    texto = `Había una jugada que ganaba material: ${laMejor} (${lineaSAN(j.fen, j.lineaMejor, 4)}). Ganabas ${puntos(ganable)}.`;
  } else {
    texto = `${tuJugada} no pierde material, pero ${laMejor} era mejor.`;
  }
  const antes = comoVa(j.cpAntes, lado), tras = comoVa(j.cpDespues, lado);
  if (antes !== tras) texto += ` Estabas ${antes} y pasas a estar ${tras}.`;
  if (causa !== 'mate-perdido' && causa !== 'captura-perdida' && causa !== 'tactica-perdida' && laMejor && laMejor !== tuJugada) texto += ` Lo mejor era ${laMejor}.`;
  return { causa, texto, consejo: CONSEJO[causa], laMejor, tuJugada, perdido, ganable };
}
const CONSEJO = {
  'mate-permitido': 'Antes de mover, mira todos los jaques que puede darte tu rival después de tu jugada.',
  'mate-perdido': 'Cuando el rey rival está expuesto, busca primero jaques: a veces hay mate.',
  'pieza-colgada': 'Antes de soltar la pieza, pregúntate: ¿qué puede comer mi rival ahora? ¿Está defendida?',
  'material-perdido': 'Mira qué amenaza tu rival antes de decidir tu jugada. Su última jugada suele esconder una idea.',
  'captura-perdida': 'En cada jugada repasa las piezas de tu rival: ¿alguna está sin defensa?',
  'tactica-perdida': 'Busca en este orden: jaques, capturas y amenazas. Ahí están casi todas las jugadas ganadoras.',
  'posicion': 'Antes de elegir, compara dos o tres jugadas candidatas y piensa qué quiere hacer tu rival.'
};
const CAUSA_TXT = {
  'mate-permitido': 'permitir mate', 'mate-perdido': 'mates que no viste', 'pieza-colgada': 'piezas que dejas sin defensa',
  'material-perdido': 'amenazas del rival que no viste', 'captura-perdida': 'piezas del rival que no comiste',
  'tactica-perdida': 'tácticas que se te escaparon', 'posicion': 'jugadas mejorables'
};

/* ───── Analizar una partida entera ───── */
// partida: de leerPartida; uci: de crearUCI; lado: 0 blancas, 1 negras, 2 las dos; progreso(k, n)
async function analizar(partida, uci, opc) {
  const o = Object.assign({ lado: 2, depth: 12, progreso: null }, opc || {});
  const pos = new M.Pos(partida.fen0), fens = [pos.fen()], movs = [];
  for (const u of partida.ucis) { const m = M.parseUci(pos, u); movs.push(m); pos.make(m); fens.push(pos.fen()); }
  const ev = [];
  for (let i = 0; i < fens.length; i++) {
    const p = new M.Pos(fens[i]), f = M.fin(p);
    if (f && f.motivo === 'mate') ev.push({ mate: 0, cp: null, pv: [], best: '', cpW: p.side ? 10000 : -10000 });
    else if (f) ev.push({ mate: null, cp: 0, pv: [], best: '', cpW: 0 });
    else { const e = await uci.evaluar(fens[i], o.depth); e.cpW = cpBlancas(e, p.side === 1); ev.push(e); }
    if (o.progreso) o.progreso(i + 1, fens.length);
  }
  const jugadas = [];
  for (let i = 0; i < movs.length; i++) {
    const p = new M.Pos(fens[i]), lado = p.side, a = pctPara(ev[i].cpW, lado), d = pctPara(ev[i + 1].cpW, lado);
    const caida = ev[i].best === partida.ucis[i] ? 0 : Math.max(0, a - d);
    let t = caida >= UMBRAL.grave ? 'grave' : caida >= UMBRAL.error ? 'error' : caida >= UMBRAL.imprecision ? 'imprecision' : '';
    if (!t && ev[i + 1].mate != null && ev[i + 1].mate > 0 && !(ev[i].mate != null && ev[i].mate < 0)) t = 'grave';   // jugar hacia un mate
    const j = {
      i, num: p.full, lado, uci: partida.ucis[i], san: partida.sans[i], fen: fens[i], fenDespues: fens[i + 1],
      mejor: ev[i].best, lineaMejor: ev[i].pv, respuesta: ev[i + 1].pv, evAntes: ev[i], evDespues: { mate: ev[i + 1].mate == null ? null : ev[i + 1].mate, cp: ev[i + 1].cp },
      cpAntes: ev[i].cpW, cpDespues: ev[i + 1].cpW, caida: Math.round(caida * 10) / 10, precision: precision(caida), tipo: t
    };
    // el reloj: cuánto le quedaba al jugar y cuánto pensó (con el incremento del PGN, «180+2»)
    const rl = partida.reloj;
    if (rl && rl[i] != null) {
      const base = +((/^(\d+)/.exec(partida.tags.TimeControl || '') || [0, 0])[1]) || 0;
      const inc = +((/\+(\d+)/.exec(partida.tags.TimeControl || '') || [0, 0])[1]), antes = i >= 2 ? rl[i - 2] : +((/^(\d+)/.exec(partida.tags.TimeControl || '') || [0, 0])[1]) || null;
      j.reloj = rl[i]; if (antes != null) j.pensado = Math.max(0, Math.round((antes - rl[i] + inc) * 10) / 10);
      j.deprisa = j.pensado != null && j.pensado < 2 && base >= 300;   // jugar en 2 s solo es «deprisa» si la partida es de 5 minutos o más
      j.apuro = rl[i] < 10 || (antes && rl[i] < 0.1 * (+((/^(\d+)/.exec(partida.tags.TimeControl || '') || [0, 0])[1]) || 0));
    }
    if (t && (o.lado === 2 || o.lado === lado)) {
      Object.assign(j, explicar(j));
      if (j.reloj != null && (j.apuro || j.deprisa)) j.texto += j.apuro ? ` Lo jugaste con solo ${Math.round(j.reloj)} segundos en el reloj: con prisa se ven menos cosas.` : ` La jugaste en ${j.pensado} ${j.pensado === 1 ? 'segundo' : 'segundos'}: con un momento más quizá lo habrías visto.`;
    }
    jugadas.push(j);
  }
  // las opciones buenas de cada error (0.70.0): no solo la mejor, también otras que casi valen lo mismo
  const mal = o.opciones ? jugadas.filter(j => j.texto && j.mejor) : [];
  for (let k = 0; k < mal.length; k++) { const j = mal[k]; j.opciones = elegirOpciones(j, await uci.varias(j.fen, o.depth, 4)); if (o.progresoOpciones) o.progresoOpciones(k + 1, mal.length); }
  return { partida, ev: ev.map(e => e.cpW), jugadas, resumen: resumir(jugadas, o.lado) };
}
/* De lo que propone Stockfish, lo que se puede enseñar como bueno: a menos de 5 puntos de la mejor y claramente mejor que lo jugado.
   Con mate, solo otros mates. La primera es siempre la mejor del análisis. Hasta 3: [{ uci, pv, cpW, mate }] */
function elegirOpciones(j, lineas) {
  const ls = lineas.map(e => ({ uci: e.best, pv: e.pv, mate: e.mate == null ? null : e.mate, cpW: cpBlancas(e, j.lado === 1) })), p = x => pctPara(x.cpW, j.lado), hayMate = j.evAntes.mate > 0;
  const mejor = ls.find(x => x.uci === j.mejor) || { uci: j.mejor, pv: j.lineaMejor, mate: j.evAntes.mate == null ? null : j.evAntes.mate, cpW: j.cpAntes }, techo = Math.max(p(mejor), ...ls.map(p));
  return [mejor, ...ls.filter(x => x.uci !== j.mejor && x.uci !== j.uci && (hayMate ? x.mate > 0 : techo - p(x) <= 5 && p(x) - pctPara(j.cpDespues, j.lado) >= 5))].slice(0, 3);
}
function resumir(jugadas, lado) {
  const r = {};
  for (const l of [0, 1]) {
    const js = jugadas.filter(j => j.lado === l);
    r[l] = { precision: js.length ? Math.round(js.reduce((a, j) => a + j.precision, 0) / js.length) : 0, grave: 0, error: 0, imprecision: 0, causas: {} };
    for (const j of js) if (j.tipo) { r[l][j.tipo]++; if (j.causa) r[l].causas[j.causa] = (r[l].causas[j.causa] || 0) + 1; if (j.tipo !== 'imprecision' && (j.apuro || j.deprisa)) r[l].conPrisa = (r[l].conPrisa || 0) + 1; }
  }
  const mias = jugadas.filter(j => j.tipo && j.causa && (lado === 2 || j.lado === lado));
  r.peores = mias.slice().sort((a, b) => b.caida - a.caida).slice(0, 5).sort((a, b) => a.i - b.i);
  return r;
}

/* ───── Adaptado a su nivel: el Elo de la partida decide qué se enseña y cuánto ───── */
const NIVELES = [
  { id: 'inicio', hasta: 1000, nombre: 'principiante', tipos: ['grave', 'error'], video: 4, foco: 'No regalar piezas y ver los mates de tu rival. Con eso solo ya se ganan muchas partidas.' },
  { id: 'club', hasta: 1600, nombre: 'intermedio', tipos: ['grave', 'error', 'imprecision'], video: 6, foco: 'Ver las tácticas sencillas: piezas sin defensa, dobles ataques y jaques.' },
  { id: 'fuerte', hasta: 1e9, nombre: 'avanzado', tipos: ['grave', 'error', 'imprecision'], video: 7, foco: 'Pulir las imprecisiones: comparar candidatas y pensar en el plan del rival.' }
];
function eloDe(tags, lado) { const v = parseInt(lado ? tags.BlackElo : tags.WhiteElo, 10); return v > 0 ? v : null; }
function nivel(elo) { return elo ? NIVELES.find(n => elo < n.hasta) : NIVELES[1]; }
/* Lo que se repite: historial [{causas:{…}}] → {causa: en cuántas partidas sale} */
function repetidos(historial) { const r = {}; for (const e of historial || []) for (const k in e.causas || {}) if (k !== 'posicion') r[k] = (r[k] || 0) + 1; return r; }
/* Los errores que se enseñan (y en qué orden para el vídeo): los de su nivel; primero lo que más se le repite y lo que más cuesta */
function elegir(an, lado, niv, rep) {
  const js = an.jugadas.filter(j => j.texto && j.lado === lado && niv.tipos.includes(j.tipo));
  const peso = j => j.caida + (rep && rep[j.causa] ? 10 * Math.min(3, rep[j.causa]) : 0);
  return { lista: js, video: js.slice().sort((a, b) => peso(b) - peso(a)).slice(0, niv.video).sort((a, b) => a.i - b.i) };
}

/* ───── chess.com y Lichess (API pública: solo hace falta el nombre de usuario) ───── */
async function partidasChessCom(usuario, n, f) {
  f = f || fetch;
  const u = encodeURIComponent(String(usuario).trim().toLowerCase());
  const a = await f(`https://api.chess.com/pub/player/${u}/games/archives`);
  if (a.status === 404) throw new Error('chess.com no conoce a «' + usuario + '».');
  if (!a.ok) throw new Error('chess.com no contesta (' + a.status + ').');
  const meses = ((await a.json()).archives || []).slice().reverse(), out = [];
  for (const mes of meses.slice(0, 4)) {
    const r = await f(mes); if (!r.ok) continue;
    const gs = ((await r.json()).games || []).filter(g => g.rules === 'chess' && g.pgn).reverse();
    for (const g of gs) { out.push({ pgn: g.pgn, url: g.url, fin: g.end_time, ritmo: g.time_class, blancas: g.white && g.white.username, negras: g.black && g.black.username }); if (out.length >= (n || 20)) return out; }
  }
  return out;
}
/* Sus estadísticas de chess.com: Elo y récord por ritmo (rápidas, blitz, bala, diarias) y los problemas */
const RITMOS = { rapid: 'Rápidas', blitz: 'Blitz', bullet: 'Bala', daily: 'Diarias' };
async function estadisticasChessCom(usuario, f) {
  f = f || fetch;
  const r = await f(`https://api.chess.com/pub/player/${encodeURIComponent(String(usuario).trim().toLowerCase())}/stats`);
  if (!r.ok) throw new Error('chess.com no da las estadísticas (' + r.status + ').');
  const d = await r.json(), out = { ritmos: {} };
  for (const k in RITMOS) {
    const x = d['chess_' + k]; if (!x || !x.last) continue;
    const rc = x.record || {}, n = (rc.win || 0) + (rc.loss || 0) + (rc.draw || 0);
    out.ritmos[k] = { elo: x.last.rating, mejor: x.best && x.best.rating, ganadas: rc.win || 0, perdidas: rc.loss || 0, tablas: rc.draw || 0, partidas: n, pct: n ? Math.round(100 * ((rc.win || 0) + (rc.draw || 0) / 2) / n) : 0 };
  }
  if (d.tactics && d.tactics.highest) out.problemas = d.tactics.highest.rating;
  return out;
}
/* Lo que más falla en cada ritmo: historial [{ritmo, causas, grave, error, precision}] → {ritmo: {n, precision, graves por partida, causas ordenadas}} */
function porRitmo(historial) {
  const r = {};
  for (const e of historial || []) {
    const k = e.ritmo || 'otro', x = r[k] || (r[k] = { n: 0, prec: 0, graves: 0, errores: 0, causas: {} });
    x.n++; x.prec += e.precision || 0; x.conPrisa = (x.conPrisa || 0) + (e.conPrisa || 0); if (e.fin === 'tiempo') x.tiempo = (x.tiempo || 0) + 1; if (e.fin === 'abandono') x.abandono = (x.abandono || 0) + 1; x.graves += e.grave || 0; x.errores += e.error || 0;
    for (const c in e.causas || {}) if (c !== 'posicion') x.causas[c] = (x.causas[c] || 0) + e.causas[c];
  }
  for (const k in r) { const x = r[k]; x.precision = Math.round(x.prec / x.n); x.gravesPorPartida = Math.round(10 * x.graves / x.n) / 10; x.orden = Object.entries(x.causas).sort((a, b) => b[1] - a[1]); delete x.prec; }
  return r;
}
async function partidasLichess(usuario, n, f) {
  f = f || fetch;
  const r = await f(`https://lichess.org/api/games/user/${encodeURIComponent(String(usuario).trim())}?max=${n || 20}&clocks=false&evals=false&opening=true`, { headers: { Accept: 'application/x-chess-pgn' } });
  if (r.status === 404) throw new Error('Lichess no conoce a «' + usuario + '».');
  if (!r.ok) throw new Error('Lichess no contesta (' + r.status + ').');
  return partirPGN(await r.text()).map(pgn => ({ pgn }));
}
// ¿Con qué color jugaba el usuario? 0, 1 o -1 si no aparece
function ladoDe(tags, usuario) {
  const u = String(usuario || '').trim().toLowerCase(); if (!u) return -1;
  if (String(tags.White || '').toLowerCase() === u) return 0;
  if (String(tags.Black || '').toLowerCase() === u) return 1;
  return -1;
}

const API = { RITMOS, estadisticasChessCom, porRitmo, NIVELES, eloDe, nivel, repetidos, elegir, leerPGN, leerPartida, partirPGN, crearUCI, analizar, explicar, resumir, partidasChessCom, partidasLichess, ladoDe,
  materialTras, recobra, elegirOpciones, LO, VALOR, sanES, decir, lineaSAN, comoVa, ganarPct, pctPara, precision, UMBRAL, TIPO, CONSEJO, CAUSA_TXT, NOMBRE, material };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Profesor = API;
})(typeof self !== 'undefined' ? self : this);
