/* Un tablero para tocar (teoría y repertorio). Necesita antes: piezas.js, motor.js, profesor.js y leccion.js (que es quien lo dibuja).
     const t = new TableroVivo(caja, { girar: false, alMover: uci => true | false });
     t.poner(fen, { ultima: 'e2e4' })   pone una posición, sin animar
     t.girar(true)                      negras abajo
     await t.mover('e2e4')              anima la jugada y la hace
     t.senalar(['e2-e4 g', 'f7 r'])     flechas y casillas: g verde, r roja, o naranja, a azul; sin nada, las quita
     t.jugar(true | false)              deja (o no) mover al que le toca; toca origen y destino, o arrastra
     t.pos (M.Pos) · t.fen()
   alMover recibe la jugada UCI, que ya es legal y está hecha en el tablero; si devuelve false (o una promesa de false), la pieza vuelve.
   Un peón que corona pregunta qué pieza quiere. */
(function (root) {
'use strict';
const M = root.AjedrezMotor, L = root.Leccion;
const COL = { g: '#3dff99', r: '#ff4f6d', o: '#ffb340', a: '#5ee8ff' }, NOM = { q: 'Dama', r: 'Torre', b: 'Alfil', n: 'Caballo' };
const sq = s => (s.charCodeAt(0) - 97) + (s.charCodeAt(1) - 49) * 16;
function TableroVivo(caja, opc) {
  const o = Object.assign({ girar: false, alMover: null }, opc || {}), cv = document.createElement('canvas'), ctx = cv.getContext('2d'), yo = this;
  cv.style.cssText = 'display:block;width:100%;aspect-ratio:1;border-radius:8px;touch-action:none;cursor:pointer'; cv.setAttribute('role', 'img');
  caja.style.position = 'relative'; caja.appendChild(cv);
  let girar = !!o.girar, ultima = null, flechas = [], marcas = {}, sel = -1, destinos = [], puede = false, anim = null, arr = null, raf = 0, cambio = 0;
  this.pos = new M.Pos();
  function pintar() {
    const r = cv.getBoundingClientRect(), D = Math.max(200, Math.round((r.width || 320) * Math.min(3, root.devicePixelRatio || 1))); if (cv.width !== D) cv.width = cv.height = D;
    const mk = Object.assign({}, marcas); if (sel >= 0) mk[sel] = COL.a;
    const p = arr && arr.lejos ? yo.pos.b[arr.de] : 0; if (p) yo.pos.b[arr.de] = 0;   // la que se arrastra se dibuja aparte, bajo el dedo
    L.tablero(ctx, 0, 0, D, { pos: yo.pos, girar, ultima, flechas, marcas: mk, anim });
    const q = D / 8;
    for (const d of destinos) { const [x, y] = xy(d), come = yo.pos.b[d]; ctx.beginPath(); ctx.arc((x + .5) * q, (y + .5) * q, come ? q * .44 : q * .15, 0, 7); if (come) { ctx.lineWidth = q * .08; ctx.strokeStyle = 'rgba(20,30,20,.4)'; ctx.stroke(); } else { ctx.fillStyle = 'rgba(20,30,20,.35)'; ctx.fill(); } }
    if (p) { yo.pos.b[arr.de] = p; const im = L.imagen(p); if (im && im.complete) ctx.drawImage(im, arr.x * D - q * .65, arr.y * D - q * .85, q * 1.3, q * 1.3); }
  }
  const pronto = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; pintar(); }); };
  const xy = s => girar ? [7 - (s & 7), s >> 4] : [s & 7, 7 - (s >> 4)];
  const donde = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const casilla = ([x, y]) => { const c = Math.floor(x * 8), f = Math.floor(y * 8); return c < 0 || c > 7 || f < 0 || f > 7 ? -1 : girar ? f * 16 + 7 - c : (7 - f) * 16 + c; };
  const soltar = () => { sel = -1; destinos = []; arr = null; };
  const coger = s => { sel = s; destinos = [...new Set(M.legal(yo.pos).filter(m => M.mFrom(m) === s).map(m => M.mTo(m)))]; };
  const mia = s => s >= 0 && yo.pos.b[s] && (yo.pos.b[s] >> 3) === yo.pos.side;
  async function intentar(de, a) {
    const ms = M.legal(yo.pos).filter(m => M.mFrom(m) === de && M.mTo(m) === a); soltar(); if (!ms.length) { pronto(); return; }
    puede = false; const mi = cambio; let m = ms[0]; if (ms.length > 1) { const p = await corona(); if (mi !== cambio) return; if (!p) { puede = true; pronto(); return; } m = ms.find(x => M.uci(x).endsWith(p)); }
    const u = M.uci(m), antes = { ultima, flechas, marcas }; yo.pos.make(m); ultima = [de, a]; flechas = []; marcas = {}; pronto();
    const ok = o.alMover ? await o.alMover(u) : true;
    if (ok === false && mi === cambio) { yo.pos.unmake(); ({ ultima, flechas, marcas } = antes); puede = true; pronto(); }
  }
  function corona() {
    return new Promise(ok => { const d = document.createElement('div'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', '¿Qué pieza quiere?'); d.style.cssText = 'position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:8px;align-content:center;justify-content:center;background:rgba(9,10,20,.8);border-radius:8px;z-index:2';
      const fin = p => { d.remove(); ok(p); }; d.onclick = e => { if (e.target === d) fin(''); };
      for (const p of 'qrbn') { const b = document.createElement('button'); b.type = 'button'; b.textContent = NOM[p]; b.style.cssText = 'min-height:48px;min-width:40%;border:0;border-radius:10px;background:#5ee8ff;color:#090a14;font:600 16px system-ui,sans-serif'; b.onclick = () => fin(p); d.appendChild(b); }
      caja.appendChild(d); d.querySelector('button').focus(); });
  }
  cv.addEventListener('pointerdown', e => {
    if (!puede || (e.button && e.button !== 0)) return; const p = donde(e), s = casilla(p);
    if (sel >= 0 && destinos.includes(s)) { intentar(sel, s); return; }
    if (mia(s)) { const otra = sel === s; coger(s); arr = { de: s, x: p[0], y: p[1], x0: p[0], y0: p[1], lejos: false, otra }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} } else soltar();
    pronto();
  });
  cv.addEventListener('pointermove', e => { if (!arr) return; const p = donde(e); arr.x = p[0]; arr.y = p[1]; if (Math.hypot(arr.x - arr.x0, arr.y - arr.y0) > .03) arr.lejos = true; if (arr.lejos) pronto(); });
  cv.addEventListener('pointerup', e => { if (!arr) return; const a = arr, s = casilla(donde(e)); arr = null; if (a.lejos && destinos.includes(s)) { intentar(a.de, s); return; } if (a.lejos || a.otra) soltar(); pronto(); });
  cv.addEventListener('pointercancel', () => { soltar(); pronto(); });
  this.fen = () => yo.pos.fen();
  this.poner = (fen, x) => { cambio++; anim = null; yo.pos = new M.Pos(fen || undefined); const u = x && x.ultima; ultima = u ? [sq(u), sq(u.slice(2))] : null; flechas = []; marcas = {}; puede = false; soltar(); pronto(); };
  this.girar = g => { girar = !!g; pronto(); };
  this.senalar = l => { flechas = []; marcas = {}; for (const t of l || []) { let m = /^([a-h][1-8])-([a-h][1-8]) ([groa])/.exec(t); if (m) { flechas.push({ de: sq(m[1]), a: sq(m[2]), color: COL[m[3]] }); continue; } m = /^([a-h][1-8]) ([groa])/.exec(t); if (m) marcas[sq(m[1])] = COL[m[2]]; } pronto(); };
  this.jugar = v => { puede = !!v; soltar(); pronto(); };
  /* false si la jugada no es legal o si mientras tanto se ha puesto otra posición */
  this.mover = (u, ms) => new Promise(ok => {
    const m = M.parseUci(yo.pos, u); if (!m) { ok(false); return; } const mi = ++cambio, de = M.mFrom(m), a = M.mTo(m), p = yo.pos.b[de], t0 = performance.now(), D = ms == null ? 260 : ms;
    puede = false; soltar(); flechas = []; marcas = {}; yo.pos.make(m); ultima = [de, a];
    if (!D || (root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { anim = null; pronto(); ok(true); return; }
    const paso = () => { if (mi !== cambio) { ok(false); return; } const t = Math.min(1, (performance.now() - t0) / D); anim = t < 1 ? { p, de, a, t } : null; pintar(); if (t < 1) requestAnimationFrame(paso); else ok(true); }; paso();
  });
  this.pintar = pintar; this.lienzo = cv;
  if (root.ResizeObserver) new ResizeObserver(pronto).observe(cv);
  // las piezas son imágenes: se repinta cuando han cargado
  pintar(); [60, 300, 900].forEach(t => setTimeout(pronto, t));
}
root.TableroVivo = TableroVivo;
})(self);
