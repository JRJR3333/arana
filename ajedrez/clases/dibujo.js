/* Las clases del profesor (0.63.0): dibuja una clase en un lienzo de 720×1280 con el tablero de chess.com
   (verde y crema, última jugada en amarillo, coordenadas dentro de las casillas), visto desde el lado de Juan.
   draw(t) no depende del reloj: sirve para verla en directo (sincronizada con su audio) y para grabarla fotograma a fotograma.
   Necesita piezas.js. La clase es un JSON hecho por hacer.js: {titulo, yo, rival, juan, escenas:[{titulo, texto, fen, ult, presans,
   moves, sans, flechas:[[de,a,color]], marcas, tono, pausa, min, vozDur}]} */
(function (root) {
'use strict';
const W = 720, H = 1280, SQ = 90, BX = 0, BY = 200, PASO = 1.1, T0 = .6, RETRASO_VOZ = .3;
const CLARA = '#ebecd0', OSCURA = '#779556', FONDO = '#302e2b';
const COL = { g: 'rgba(129,182,76,.9)', r: 'rgba(229,72,77,.9)', o: 'rgba(255,170,0,.85)' };
const ES = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' }, esp = x => x.replace(/\b([KQRBN])(?=[a-h1-8]?x?[a-h][1-8])/g, c => ES[c]);
const IMG = {}; for (const k in (root.PIEZAS_SVG || {})) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(root.PIEZAS_SVG[k]); IMG[k] = im; }
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
function parseFen(fen) { const b = {}; fen.split(' ')[0].split('/').forEach((row, r) => { let c = 0; for (const ch of row) { if (/\d/.test(ch)) c += +ch; else { b['abcdefgh'[c] + (8 - r)] = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase(); c++; } } }); return b; }
function aplicar(b, u) { // jugada UCI sobre el diccionario de casillas (enroque, al paso y coronación incluidos)
  const n = Object.assign({}, b), f = u.slice(0, 2), t = u.slice(2, 4), p = n[f];
  if (p[1] === 'K' && Math.abs(f.charCodeAt(0) - t.charCodeAt(0)) === 2) { const r = t[0] === 'g' ? ['h', 'f'] : ['a', 'd']; n[r[1] + t[1]] = n[r[0] + t[1]]; delete n[r[0] + t[1]]; }
  if (p[1] === 'P' && f[0] !== t[0] && !n[t]) delete n[t[0] + f[1]];
  delete n[f]; n[t] = u[4] ? p[0] + u[4].toUpperCase() : p; return n; }
// Cada escena dura lo que su voz, lo que tarden sus jugadas y su pausa para pensar
function tiempos(C) { let t0 = 0; for (const e of C.escenas) { e.t = t0; e.dur = Math.max(e.min || 0, (e.vozDur || e.voz.length / 14) + .9, T0 + e.moves.length * PASO + 1.2) + (e.pausa || 0); t0 += e.dur; } return t0; }

function Clase(canvas, C) {
  const g = canvas.getContext('2d'), FL = C.yo === 1, TOTAL = tiempos(C);
  const xy = sq => { let c = sq.charCodeAt(0) - 97, r = 8 - +sq[1]; if (FL) { c = 7 - c; r = 7 - r; } return [BX + c * SQ, BY + r * SQ]; };
  const rrect = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); };
  function envolver(s, maxW) { const out = []; let line = ''; for (const w of s.split(' ')) { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; } if (line) out.push(line); return out; }
  function flecha(f, t, color, a) {
    const [x1, y1] = xy(f), [x2, y2] = xy(t), h = SQ / 2, ax = x1 + h, ay = y1 + h, ex = x2 + h, ey = y2 + h, an = Math.atan2(ey - ay, ex - ax), L = Math.hypot(ex - ax, ey - ay) * a;
    g.save(); g.globalAlpha = Math.min(1, a * 2); g.translate(ax, ay); g.rotate(an); g.fillStyle = COL[color] || COL.o;
    const w = SQ * .2, hw = SQ * .45, hl = SQ * .45, s0 = SQ * .28; if (L > s0 + hl) g.fillRect(s0, -w / 2, L - hl - s0, w);
    g.beginPath(); g.moveTo(L, 0); g.lineTo(L - hl, -hw / 2 - 4); g.lineTo(L - hl, hw / 2 + 4); g.closePath(); g.fill(); g.restore(); }
  function jugador(y, nombre, activo) {
    g.fillStyle = '#5a5753'; rrect(16, y, 64, 64, 6); g.fillStyle = '#8a8682'; g.beginPath(); g.arc(48, y + 26, 13, 0, 7); g.fill(); g.beginPath(); g.ellipse(48, y + 62, 24, 20, 0, Math.PI, 0); g.fill();
    g.font = '700 28px system-ui,sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(nombre, 98, y + 42);
    g.fillStyle = activo ? '#fff' : '#989795'; rrect(540, y + 2, 164, 60, 6); g.fillStyle = activo ? '#262421' : '#5d5b58'; g.font = '700 34px system-ui,sans-serif'; g.textAlign = 'right'; g.fillText(C.reloj || '10:00', 688, y + 45); g.textAlign = 'left'; }
  function draw(t) {
    t = Math.max(0, Math.min(t, TOTAL - .001)); const e = C.escenas.find(s => t >= s.t && t < s.t + s.dur) || C.escenas[C.escenas.length - 1], lt = t - e.t;
    g.fillStyle = FONDO; g.fillRect(0, 0, W, H);
    g.fillStyle = '#81b64c'; g.font = '800 34px system-ui,sans-serif'; g.fillText('♞ Profesor Araña', 20, 58);
    g.fillStyle = '#bab9b8'; g.font = '500 24px system-ui,sans-serif'; g.textAlign = 'right'; g.fillText(C.titulo, 700, 56); g.textAlign = 'left';
    // la posición en este instante
    const n = e.moves.length; let b = parseFen(e.fen), k = Math.floor((lt - T0) / PASO), frac = ease(((lt - T0) - k * PASO) / .35); if (lt < T0) k = -1;
    for (let j = 0; j < Math.min(k, n); j++) b = aplicar(b, e.moves[j]);
    const hechas = Math.max(0, Math.min(n, k + (frac >= 1 ? 1 : 0))), anim = k >= 0 && k < n ? e.moves[k] : null, fin = k >= n;
    const ult = anim || (fin && n ? e.moves[n - 1] : (k > 0 ? e.moves[k - 1] : e.ult)), mueveBlanco = (e.fen.split(' ')[1] === 'w') === (hechas % 2 === 0);
    jugador(118, C.rival, FL ? mueveBlanco : !mueveBlanco); jugador(BY + 8 * SQ + 16, C.juan, FL ? !mueveBlanco : mueveBlanco);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? OSCURA : CLARA; g.fillRect(BX + c * SQ, BY + r * SQ, SQ, SQ); }
    if (ult) for (const s of [ult.slice(0, 2), ult.slice(2, 4)]) { const [x, y] = xy(s); g.fillStyle = 'rgba(255,255,51,.5)'; g.fillRect(x, y, SQ, SQ); }
    const aF = n ? (fin ? ease((lt - T0 - n * PASO) / .5) : 0) : ease((lt - .3) / .5);
    for (const s of e.marcas) { const [x, y] = xy(s); g.globalAlpha = aF; g.fillStyle = e.tono === 'v' ? 'rgba(129,182,76,.75)' : e.tono === 'r' ? 'rgba(235,97,80,.8)' : 'rgba(255,170,0,.6)'; g.fillRect(x, y, SQ, SQ); g.globalAlpha = 1; }
    g.font = '700 17px system-ui,sans-serif'; for (let j = 0; j < 8; j++) { const f = FL ? 'hgfedcba'[j] : 'abcdefgh'[j], rk = FL ? j + 1 : 8 - j;
      g.fillStyle = j % 2 ? CLARA : OSCURA; g.fillText(f, BX + j * SQ + SQ - 15, BY + 8 * SQ - 6); g.fillStyle = j % 2 ? OSCURA : CLARA; g.fillText(rk, BX + 5, BY + j * SQ + 19); }
    for (const s in b) { if (anim && s === anim.slice(0, 2)) continue; const [x, y] = xy(s), im = IMG[b[s]]; if (im) g.drawImage(im, x + 2, y + 2, SQ - 4, SQ - 4); }
    if (anim) { const p = b[anim.slice(0, 2)], [x1, y1] = xy(anim.slice(0, 2)), [x2, y2] = xy(anim.slice(2, 4)), im = IMG[anim[4] && frac >= 1 ? p[0] + anim[4].toUpperCase() : p]; if (im) g.drawImage(im, x1 + (x2 - x1) * frac + 2, y1 + (y2 - y1) * frac + 2, SQ - 4, SQ - 4); }
    // flecha de la jugada que se está haciendo (y de la última, hasta que empiece la siguiente)
    if (n && !fin) { const mv = anim || (k > 0 ? e.moves[k - 1] : null); if (mv) flecha(mv.slice(0, 2), mv.slice(2, 4), 'o', anim ? Math.min(1, frac * 1.5) : .6); }
    for (const [f, to, c] of e.flechas) flecha(f, to, c, aF);
    // lista de jugadas arriba, como en chess.com
    const it = []; e.presans.concat(e.sans.slice(0, hechas)).forEach((x, j) => it.push((j % 2 ? '' : (j / 2 + 1) + '. ') + esp(x)));
    g.font = '600 25px system-ui,sans-serif'; let s = it.join('  '); while (g.measureText(s).width > 680 && it.length > 1) { it.shift(); s = '…  ' + it.join('  '); }
    g.fillStyle = '#c3c2c1'; g.fillText(s, 20, 98);
    // texto de la escena
    const ty = BY + 8 * SQ + 98; g.globalAlpha = ease(lt / .4); g.fillStyle = '#262421'; rrect(16, ty, 688, H - ty - 40, 14);
    g.font = '800 36px system-ui,sans-serif'; g.fillStyle = e.tono === 'r' ? '#ff7b72' : e.tono === 'v' ? '#95d05b' : '#fff'; g.fillText(e.titulo, 36, ty + 54);
    g.font = '500 29px system-ui,sans-serif'; g.fillStyle = '#d6d5d4'; envolver(e.texto, 648).forEach((l, j) => g.fillText(l, 36, ty + 104 + j * 40)); g.globalAlpha = 1;
    // pausa para pensar
    if (e.pausa) { const q = lt - (e.dur - e.pausa); if (q > 0) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(BX, BY, 8 * SQ, 8 * SQ); g.fillStyle = '#fff'; g.textAlign = 'center';
      g.font = '800 150px system-ui,sans-serif'; g.fillText(Math.ceil(e.pausa - q), W / 2, BY + 4 * SQ + 50); g.font = '700 34px system-ui,sans-serif'; g.fillText('Piensa…', W / 2, BY + 4 * SQ + 110); g.textAlign = 'left'; } }
    g.fillStyle = '#4b4847'; g.fillRect(0, H - 8, W, 8); g.fillStyle = '#81b64c'; g.fillRect(0, H - 8, W * t / TOTAL, 8);
    return e;
  }
  return { draw, TOTAL, escenas: C.escenas, RETRASO_VOZ, listo: () => Object.values(IMG).every(i => i.complete) };
}
root.ClaseAjedrez = { Clase, tiempos, RETRASO_VOZ, W, H };
})(typeof self !== 'undefined' ? self : this);
