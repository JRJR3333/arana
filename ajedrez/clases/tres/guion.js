/* El guion de un vídeo en 3D: comprueba las jugadas y pone los tiempos (voz, palabras, jugadas y señales).
   Lo usan hacer3d.js (las clases, en Node) y el profesor en el navegador (los vídeos de los errores).

   El guion: { n, tema, titulo, nombre, yo: 0 blancas | 1 negras, formato: 3, escenas: [escena…] }
   Escena: { truco: 'TRUCO 1', titulo (corto, grande), fijate (la regla para recordar, máx. ~55 letras), tono: 'v' bien | 'r' error | '',
             pre: [jugadas hasta la posición] (o desde: un FEN, con ult: la última jugada en UCI), golpes: [golpe…] }
   Golpe (una o dos frases; cuanto más corto, más ritmo):
     voz       lo que dice y lo que sale en los subtítulos. Las casillas se escriben «e5» (la voz dice «efe siete»). Dentro del texto:
                 |palabra  → en esa palabra se hace la siguiente jugada de «an»
                 *palabra  → en esa palabra sale el siguiente grupo de «senala» (flecha, casilla o rótulo)
     an        jugadas en SAN (o UCI); con nota detrás de un espacio: 'Qb8+ !!', 'Nxe5 ??', 'h3 !'
     senala    [[…], …]  cada grupo es una lista de: 'c4-f7 g' (flecha), 'f7 r' (casilla), 'f7 r ¡Sin defensa!' (casilla con rótulo).
               Colores: g verde (bien), r roja (peligro), o naranja (idea), a azul (protege). Si hay menos * que grupos, el resto sale al empezar.
     mira      ['e8'] casillas que no se apagan ·  apaga: false para no apagar nada
     cam       'general' | 'medio' (lo normal) | 'cerca' | 'arriba'
     pausa     segundos para pensar, con cuenta atrás ·  lista: [['Jaques', 'explicación'], …] la chuleta del final, una por cada * */
(function (root) {
'use strict';
const M = typeof module !== 'undefined' && module.exports ? require('../../motor.js') : root.AjedrezMotor;
const DUR_MOV = .55, RESPIRO = .22;   // DUR_MOV, igual que en clase3d.js
const NUM = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
const LETRA = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'efe', g: 'ge', h: 'hache' };
const hablado = s => s.replace(/[|*]/g, '').replace(/\b([a-h])([1-8])\b/g, (m, a, b) => LETRA[a] + ' ' + NUM[b]);
const limpio = s => s.replace(/[+#!?]/g, ''), CAS = '[a-h][1-8]';

function linea(sans, fen) {
  const pos = new M.Pos(fen), out = [];
  for (const x of sans) {
    const [s, nota] = x.trim().split(/\s+/), ls = M.legal(pos), m = ls.find(y => M.uci(y) === s || limpio(M.san(pos, y, ls)) === limpio(s)); if (!m) throw new Error(`Jugada ilegal ${s} en ${pos.fen()}`);
    if (nota && !/^(!!|!|\?!|\?|\?\?)$/.test(nota)) throw new Error(`Nota mal escrita: ${x}`);
    const san = M.san(pos, m, ls), lado = pos.fen().split(' ')[1]; out.push({ u: M.uci(m), san, lado, nota: nota || '', jaque: /[+#]/.test(san), mate: /#/.test(san) }); pos.make(m);
  }
  return { movs: out, fen: pos.fen() };
}
function senal(txt, donde) {
  let m = txt.match(new RegExp(`^(${CAS})-(${CAS}) ([groa])$`)); if (m) return { tipo: 'flecha', de: m[1], a: m[2], c: m[3] };
  m = txt.match(new RegExp(`^(${CAS}) ([groa])(?: (.+))?$`)); if (m) { if (m[3] && m[3].length > 26) throw new Error(`${donde}: rótulo muy largo «${m[3]}» (máx. 26 letras)`); return { tipo: 'casilla', s: m[1], c: m[2], txt: m[3] || '' }; }
  throw new Error(`${donde}: señal mal escrita «${txt}»`);
}
/* El guion con las jugadas comprobadas y sin tiempos */
function construir(F) {
  return F.escenas.map((o, i) => {
    const D = `Escena ${i + 1}`; if (!o.titulo || !(o.golpes || []).length) throw new Error(`${D}: falta título o golpes`);
    if ((o.fijate || '').length > 62) throw new Error(`${D}: «fijate» muy largo (${o.fijate.length} letras, máx. 62)`);
    const pre = linea(o.pre || [], o.desde); let fen = pre.fen; const ini = fen;
    const golpes = o.golpes.map((g, j) => {
      const DD = `${D}, golpe ${j + 1}`; if (!g.voz) throw new Error(`${DD}: falta la voz`);
      const l = linea(g.an || [], fen); fen = l.fen; const nb = (g.voz.match(/\|/g) || []).length, na = (g.voz.match(/\*/g) || []).length, grupos = (g.senala || []).map(x => [].concat(x).map(y => senal(y, DD)));
      if (nb !== l.movs.length) throw new Error(`${DD}: ${l.movs.length} jugadas y ${nb} marcas |`);
      if (na > (g.lista ? g.lista.length : grupos.length)) throw new Error(`${DD}: sobran marcas *`);
      return { voz: g.voz, movs: l.movs, grupos, mira: g.mira || [], apaga: g.apaga, cam: g.cam || '', pausa: g.pausa || 0, lista: g.lista || null };
    });
    return { i, truco: o.truco || '', titulo: o.titulo, fijate: o.fijate || '', tono: o.tono || '', fen: ini, fin: fen.split(' ')[0], ult: pre.movs.length ? pre.movs[pre.movs.length - 1].u : o.ult || null, golpes, moves: golpes.flatMap(g => g.movs.map(m => m.u)) };
  });
}
/* La voz, frase a frase (así se sabe cuándo empieza cada una), y con ella los tiempos de palabras, jugadas y señales */
const CORTA = 26;   // las frases muy cortas se dicen con su vecina: solas, la voz se come palabras (0.72.0)
const frases = s => {
  const out = []; for (const x of s.match(/[¿¡]?[^.!?…]+[.!?…]+[»"]?\s*|[^.!?…]+$/g).map(x => x.trim()).filter(Boolean)) { const u = out[out.length - 1]; if (u && (u.length < CORTA || x.length < CORTA) && u.length + x.length < 150) out[out.length - 1] = u + ' ' + x; else out.push(x); }
  return out;
};
const frasesDe = E => [...new Set(E.flatMap(e => e.golpes.flatMap(g => frases(g.voz).map(hablado))))];
function cronometrar(E, decir) {
  let t = 0; const audios = [], sonidos = [];
  for (const e of E) {
    e.t = t; sonidos.push({ t, k: 'cambio' }); let primero = true;
    for (const g of e.golpes) {
      g.t = t; let v = t + (primero ? (e.i ? .55 : .3) : .05); primero = false; const pal = [], tm = [], ts = [];
      for (const f of frases(g.voz)) {
        const { archivo, dur } = decir(hablado(f)); audios.push({ t: v, archivo });
        const ws = f.split(/\s+/), peso = ws.map((w, k, q) => hablado(w).replace(/[^\p{L}\p{N} ]/gu, '').length + 1.2 + (/[,;:]$/.test(w) ? 3.5 : /[.!?…]$/.test(w) && k < q.length - 1 ? 8 : 0)), tot = peso.reduce((a, b) => a + b, 0); let x = v + .04; const util = dur - .1;
        ws.forEach((w, i) => { const d = util * peso[i] / tot; if (w.includes('|')) tm.push(x); if (w.includes('*')) ts.push(x); pal.push({ x: w.replace(/[|*]/g, ''), t: +x.toFixed(2), f: +(x + d).toFixed(2) }); x += d; });
        v += dur + RESPIRO;
      }
      // jugadas: en su palabra, pero nunca antes de que acabe la anterior
      let libre = g.t + .1; g.movs.forEach((m, i) => { m.t = +Math.max(libre, tm[i] - .1).toFixed(2); libre = m.t + DUR_MOV + .2; sonidos.push({ t: m.t + DUR_MOV * .85, k: m.mate ? 'mate' : m.jaque ? 'jaque' : /x/.test(m.san) ? 'captura' : 'pieza' }); if (m.nota) sonidos.push({ t: m.t + DUR_MOV + .1, k: m.nota[0] === '?' ? 'mal' : 'bien' }); });
      const fj = g.movs.length ? g.movs[g.movs.length - 1].t + DUR_MOV : 0, sobran = g.grupos.length - ts.length;
      const cuando = i => i < sobran ? (g.movs.length ? fj + .1 : g.t + .5 + i * .3) : ts[i - sobran]; g.flechas = []; g.marcas = []; g.etiquetas = [];
      g.grupos.forEach((q, i) => { const tq = +cuando(i).toFixed(2); sonidos.push({ t: tq, k: 'senal' }); q.forEach(s => { if (s.tipo === 'flecha') g.flechas.push({ de: s.de, a: s.a, c: s.c, t: tq }); else { g.marcas.push({ s: s.s, c: s.c, t: tq }); if (s.txt) g.etiquetas.push({ s: s.s, c: s.c, txt: s.txt, t: tq }); } }); });
      if (g.lista) g.lista = g.lista.map(([txt, sub], i) => { const q = +(ts[i] == null ? g.t + .4 + i * .5 : ts[i]).toFixed(2); sonidos.push({ t: q, k: 'bien' }); return { txt, sub: sub || '', t: q }; });
      const fin = Math.max(v, libre + .15, ...g.flechas.map(f => f.t + 1), ...g.etiquetas.map(f => f.t + 1.2)); g.dur = +(fin - g.t + g.pausa).toFixed(2);
      for (let k = Math.ceil(g.pausa) - 1; k >= 0 && g.pausa; k--) sonidos.push({ t: g.t + g.dur - k - 1, k: 'tic' });
      // subtítulos en grupos de 2 a 5 palabras
      g.grupos = []; let gr = []; for (const w of pal) { if (gr.length && gr.reduce((a, q) => a + q.x.length + 1, 0) + w.x.length > 23) { g.grupos.push(gr); gr = []; } gr.push(w); const l = gr.reduce((a, q) => a + q.x.length + 1, 0); if (/[.!?…]$/.test(w.x) || (/[,;:]$/.test(w.x) && l > 12)) { g.grupos.push(gr); gr = []; } } if (gr.length) g.grupos.push(gr);
      g.grupos.forEach((q, i) => { const a = g.grupos[i - 1]; if (q.length === 1 && a && a.length > 2 && !/[.!?…,;:]$/.test(a[a.length - 1].x)) q.unshift(a.pop()); });   // que no quede una palabra suelta
      delete g.voz; t = +(g.t + g.dur).toFixed(2);
    }
    const u = e.golpes[e.golpes.length - 1]; u.dur = +(u.dur + (e.golpes.some(g => g.movs.some(m => m.mate)) ? .7 : .25)).toFixed(2); t = +(u.t + u.dur).toFixed(2); e.dur = +(t - e.t).toFixed(2);
  }
  return { total: +(t + .6).toFixed(2), audios, sonidos };
}
/* Pasa a un guion en marcha los tiempos de otro igual, con la voz ya medida (reproductor.js) */
function retimar(E, N) {
  E.forEach((e, i) => { const n = N[i]; e.t = n.t; e.dur = n.dur; e.golpes.forEach((g, j) => { const m = n.golpes[j]; g.t = m.t; g.dur = m.dur; g.grupos = m.grupos; if (g.lista) g.lista = m.lista; for (const k of ['movs', 'flechas', 'marcas', 'etiquetas']) g[k].forEach((x, q) => { x.t = m[k][q].t; }); }); });
}
const API = { construir, cronometrar, frasesDe, frases, hablado, retimar };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Guion3D = API;
})(typeof self !== 'undefined' ? self : this);
