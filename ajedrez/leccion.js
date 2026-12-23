/* Los vídeos del profesor (0.61.0): una lección animada sobre un tablero, con la voz de la araña y subtítulos.
   Se ve en directo (con voz) y se puede grabar a un archivo de vídeo (con subtítulos; la voz del sistema no se graba).
   Necesita motor.js, piezas.js y profesor.js. */
(function (root) {
'use strict';
const M = root.AjedrezMotor, P = root.Profesor;
const C = { claro: '#eeeed2', oscuro: '#769656', ultima: 'rgba(246,246,105,.75)', fondo: '#090a14', rojo: '#ff4f6d', verde: '#3dff99', ambar: '#ffb340', cian: '#5ee8ff', tinta: '#fff' };
const IMG = {};
for (const k in (root.PIEZAS_SVG || {})) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(root.PIEZAS_SVG[k]); IMG[k] = i; }
const claveImg = p => (p >> 3 ? 'b' : 'w') + ' PNBRQK'[p & 7];

/* Dibuja un tablero en ctx: pos (M.Pos), girar (negras abajo), flechas [{de,a,color}], marcas {sq: color}, anim {p,de,a,t} */
function tablero(ctx, x, y, L, est) {
  const q = L / 8, g = !!est.girar, pos = est.pos;
  const xy = sq => { const f = sq & 7, r = sq >> 4; return g ? [x + (7 - f) * q, y + r * q] : [x + f * q, y + (7 - r) * q]; };
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const sq = r * 16 + f, [px, py] = xy(sq);
    ctx.fillStyle = (r + f) % 2 ? C.claro : C.oscuro; ctx.fillRect(px, py, q + .5, q + .5);
    if (est.ultima && (est.ultima[0] === sq || est.ultima[1] === sq)) { ctx.fillStyle = C.ultima; ctx.fillRect(px, py, q + .5, q + .5); }
    const mk = est.marcas && est.marcas[sq]; if (mk) { ctx.fillStyle = mk; ctx.globalAlpha = .45; ctx.fillRect(px, py, q, q); ctx.globalAlpha = 1; }
  }
  ctx.font = `700 ${Math.round(q * .19)}px -apple-system,Segoe UI,Roboto,sans-serif`;
  for (let i = 0; i < 8; i++) {   // coordenadas dentro de las casillas, del color de la casilla contraria
    const fl = g ? 7 - i : i, rk = g ? i : 7 - i;
    ctx.fillStyle = (i % 2) ? C.oscuro : C.claro;
    ctx.fillText('abcdefgh'[fl], x + i * q + q * .78, y + L - q * .07);
    ctx.fillStyle = (i % 2) ? C.claro : C.oscuro;
    ctx.fillText(String(rk + 1), x + q * .06, y + i * q + q * .22);
  }
  const an = est.anim;
  for (let s = 0; s < 128; s++) {
    if (s & 0x88) { s += 7; continue; }
    const p = pos.b[s]; if (!p) continue;
    if (an && an.a === s && an.t < 1) continue;
    const [px, py] = xy(s), im = IMG[claveImg(p)]; if (im && im.complete) ctx.drawImage(im, px, py, q, q);
  }
  if (an && an.t < 1) {
    const [x0, y0] = xy(an.de), [x1, y1] = xy(an.a), e = an.t < .5 ? 2 * an.t * an.t : 1 - Math.pow(-2 * an.t + 2, 2) / 2;
    const im = IMG[claveImg(an.p)]; if (im && im.complete) ctx.drawImage(im, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, q, q);
  }
  for (const fl of est.flechas || []) flecha(ctx, xy(fl.de), xy(fl.a), q, fl.color);
}
function flecha(ctx, [x0, y0], [x1, y1], q, col) {
  x0 += q / 2; y0 += q / 2; x1 += q / 2; y1 += q / 2;
  const a = Math.atan2(y1 - y0, x1 - x0), w = q * .17, cab = q * .42, xe = x1 - Math.cos(a) * cab * .9, ye = y1 - Math.sin(a) * cab * .9;
  ctx.save(); ctx.globalAlpha = .85; ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xe, ye); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - .5) * cab, y1 - Math.sin(a - .5) * cab); ctx.lineTo(x1 - Math.cos(a + .5) * cab, y1 - Math.sin(a + .5) * cab); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function partirLineas(ctx, txt, ancho) {
  const out = []; let l = '';
  for (const w of String(txt).split(/\s+/)) { const t = l ? l + ' ' + w : w; if (ctx.measureText(t).width > ancho && l) { out.push(l); l = w; } else l = t; }
  if (l) out.push(l); return out;
}

/* Para la voz: «7… Cf3#» → «caballo a f3, jaque mate»; quita los números de jugada y lee las piezas */
const PIEZA_VOZ = { R: 'rey', D: 'dama', T: 'torre', A: 'alfil', C: 'caballo' };
function hablable(t) {
  return String(t)
    .replace(/\bO-O-O\b/g, 'enroque largo').replace(/\bO-O\b/g, 'enroque corto')
    .replace(/\b\d+\s*(\.|…)\s*/g, '')
    .replace(/\b([RDTAC])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([DTAC]))?([+#])?(?=[\s.,;:)!?]|$)/g, (m, p, f, r, x, a, c, j) => {
      if (!p && !x && !c && !j && !f && !r) return a;   // una casilla sola
      const quien = p ? PIEZA_VOZ[p] : 'peón';
      return quien + (x ? ' come en ' : ' a ') + a + (c ? ', y corona ' + PIEZA_VOZ[c] : '') + (j === '#' ? ', jaque mate' : j === '+' ? ', jaque' : '');
    })
    .replace(/%/g, ' por ciento').replace(/[()]/g, ', ');
}

/* ───── El reproductor ───── */
function Reproductor(canvas) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const est = { pos: new M.Pos(), girar: false, flechas: [], marcas: {}, anim: null, titulo: '', sub: '', cartel: null, etiqueta: '' };
  let vivo = true, gen = 0, voz = true, raf = 0;
  this.est = est;
  const pintar = () => {
    ctx.fillStyle = C.fondo; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(94,232,255,.06)'; ctx.lineWidth = 1;
    for (let i = 0; i < W; i += 28) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
    for (let i = 0; i < H; i += 28) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); }
    const L = Math.min(W - 40, H - 260), bx = (W - L) / 2, by = 110;
    ctx.fillStyle = C.cian; ctx.font = '600 22px ui-monospace,Menlo,monospace'; ctx.textAlign = 'left';
    ctx.fillText('Araña · profesor de ajedrez', 20, 40);
    if (est.titulo) { ctx.fillStyle = C.tinta; ctx.font = '700 30px -apple-system,Segoe UI,Roboto,sans-serif'; ctx.fillText(est.titulo, 20, 82); }
    if (est.etiqueta) { ctx.font = '700 22px -apple-system,Segoe UI,Roboto,sans-serif'; const w = ctx.measureText(est.etiqueta.t).width + 24; ctx.fillStyle = est.etiqueta.c; ctx.fillRect(W - 20 - w, 58, w, 34); ctx.fillStyle = C.fondo; ctx.fillText(est.etiqueta.t, W - 8 - w, 83); }
    tablero(ctx, bx, by, L, est);
    if (est.cartel) {
      ctx.fillStyle = 'rgba(9,10,20,.88)'; ctx.fillRect(bx, by, L, L);
      ctx.textAlign = 'center'; ctx.fillStyle = est.cartel.color || C.tinta; ctx.font = '800 44px -apple-system,Segoe UI,Roboto,sans-serif';
      partirLineas(ctx, est.cartel.grande, L - 60).forEach((l, i) => ctx.fillText(l, W / 2, by + L * .38 + i * 52));
      ctx.fillStyle = C.tinta; ctx.font = '500 26px -apple-system,Segoe UI,Roboto,sans-serif';
      partirLineas(ctx, est.cartel.peque || '', L - 80).forEach((l, i) => ctx.fillText(l, W / 2, by + L * .6 + i * 34));
      ctx.textAlign = 'left';
    }
    if (est.sub) {
      ctx.font = '500 26px -apple-system,Segoe UI,Roboto,sans-serif';
      const ls = partirLineas(ctx, est.sub, W - 60).slice(0, 4), y0 = by + L + 20;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(14, y0 - 6, W - 28, ls.length * 34 + 16);
      ctx.fillStyle = C.tinta; ls.forEach((l, i) => ctx.fillText(l, 30, y0 + 24 + i * 34));
    }
  };
  const bucle = () => { if (!vivo) return; pintar(); raf = requestAnimationFrame(bucle); };
  bucle();
  const dormir = ms => new Promise(ok => setTimeout(ok, ms));
  /* 0.62.0: la voz 1 (Piper carlfm, voz/voz.js). Suena por Web Audio y entra también en el vídeo grabado.
     Si no carga, la voz del sistema (speechSynthesis), como antes. */
  let ac = null, destino = null, sonando = null, piper = null, piperFallo = false;
  const audioCtx = () => { if (!ac) { const A = root.AudioContext || root.webkitAudioContext; if (A) { ac = new A(); destino = ac.createMediaStreamDestination ? ac.createMediaStreamDestination() : null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  this.prepararVoz = async (base, progreso) => {
    audioCtx();
    if (piper || piperFallo || !root.VozPiper) return !!piper;
    try { piper = await root.VozPiper.cargar(base, progreso); } catch (e) { piperFallo = true; console.warn('voz 1:', e && e.message); }
    return !!piper;
  };
  this.tieneVoz1 = () => !!piper;
  const hablarPiper = (txt, mi) => new Promise(async ok => {
    try {
      const c = audioCtx(), b = await piper.audio(hablable(txt), c);
      if (mi !== gen) return ok();
      const src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); if (destino) src.connect(destino);
      let hecho = false; const fin = () => { if (!hecho) { hecho = true; if (sonando === src) sonando = null; ok(); } };
      sonando = src; src.onended = fin; setTimeout(fin, b.duration * 1000 + 1500); src.start();   // por si el audio está en pausa (iPhone sin toque)
    } catch (e) { console.warn('voz 1:', e && e.message); setTimeout(ok, 1600); }
  });
  const hablar = (txt, g) => new Promise(ok => {
    est.sub = txt;
    const min = Math.max(1600, String(txt).split(/\s+/).length * 380);
    if (voz && piper) return hablarPiper(txt, gen).then(ok);
    if (!voz || !root.speechSynthesis) return setTimeout(ok, min);
    try {
      const u = new SpeechSynthesisUtterance(String(txt).replace(/(\d+)…/g, '$1, las negras,').replace(/#/g, ' mate').replace(/\+/g, ' jaque'));
      u.lang = 'es-ES'; u.rate = 1.0;
      const vs = speechSynthesis.getVoices().filter(v => /^es[-_]ES/i.test(v.lang)); if (vs.length) u.voice = vs[0];
      let hecho = false; const fin = () => { if (!hecho) { hecho = true; ok(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, min * 2.5 + 3000);
      speechSynthesis.speak(u);
    } catch (e) { setTimeout(ok, min); }
  });
  const animar = (m) => new Promise(ok => {
    const p = est.pos.b[M.mFrom(m)], t0 = performance.now();
    est.pos.make(m); est.anim = { p, de: M.mFrom(m), a: M.mTo(m), t: 0 }; est.ultima = [M.mFrom(m), M.mTo(m)];
    const paso = () => { const t = Math.min(1, (performance.now() - t0) / 450); est.anim.t = t; if (t < 1 && vivo) requestAnimationFrame(paso); else { est.anim = null; ok(); } };
    paso();
  });
  const callar = () => { if (root.speechSynthesis) speechSynthesis.cancel(); if (sonando) { try { sonando.stop(); } catch (e) {} sonando = null; } };
  this.voz = v => { voz = v; if (!v) callar(); };
  this.parar = () => { gen++; callar(); };
  this.cerrar = () => { this.parar(); vivo = false; cancelAnimationFrame(raf); };
  /* Reproduce un guion: [{t:'pos'|'jugar'|'decir'|'cartel'|'esperar'|'limpiar', …}] */
  this.reproducir = async (guion, alPaso) => {
    const mi = ++gen;
    for (let k = 0; k < guion.length; k++) {
      if (mi !== gen || !vivo) return false;
      const s = guion[k]; if (alPaso) alPaso(k, guion.length);
      if (s.t === 'pos') { est.pos = new M.Pos(s.fen); est.girar = !!s.girar; est.flechas = []; est.marcas = {}; est.cartel = null; est.sub = ''; est.ultima = null; if (s.titulo != null) est.titulo = s.titulo; est.etiqueta = s.etiqueta || ''; }
      else if (s.t === 'cartel') { est.cartel = s; if (s.voz) await hablar(s.voz); else await dormir(s.ms || 2200); est.cartel = null; }
      else if (s.t === 'limpiar') { est.flechas = []; est.marcas = {}; }
      else if (s.t === 'jugar') {
        const m = M.parseUci(est.pos, s.uci); if (!m) continue;
        if (s.flecha) { est.flechas = [{ de: M.mFrom(m), a: M.mTo(m), color: s.flecha }]; await dormir(s.pausa || 700); }
        await animar(m);
        if (s.marca) est.marcas = { [M.mTo(m)]: s.marca };
        if (s.voz) await hablar(s.voz); else await dormir(s.ms || 650);
        if (s.quitarFlecha !== false) est.flechas = [];
      }
      else if (s.t === 'decir') await hablar(s.voz);
      else if (s.t === 'esperar') await dormir(s.ms || 800);
    }
    if (mi === gen) { est.sub = ''; return true; }
    return false;
  };
  /* Graba el guion a un vídeo (webm o mp4, según el navegador). Devuelve un Blob o null si no se puede */
  this.grabar = async (guion, alPaso) => {
    if (!canvas.captureStream || !root.MediaRecorder) return null;
    const tipos = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'], tipo = tipos.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    const flujo = canvas.captureStream(30);
    if (piper && voz && destino) destino.stream.getAudioTracks().forEach(t => flujo.addTrack(t));   // la voz 1 dentro del vídeo
    const tiposA = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const tipo2 = flujo.getAudioTracks().length ? tiposA.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || tipo : tipo;
    const rec = new MediaRecorder(flujo, tipo2 ? { mimeType: tipo2 } : {}), trozos = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
    const listo = new Promise(ok => { rec.onstop = ok; });
    rec.start(500);
    const ok = await this.reproducir(guion, alPaso);
    rec.stop(); await listo;
    return ok ? new Blob(trozos, { type: tipo2 || 'video/webm' }) : null;
  };
}

/* ───── Guiones: el vídeo de un error y el de una partida ───── */
function guionError(j, girar, cuantos) {
  const T = P.TIPO[j.tipo], quien = j.lado ? 'negras' : 'blancas', g = [];
  const jugN = `${j.num}${j.lado ? '…' : '.'} ${P.sanES(j.san)}`;
  g.push({ t: 'pos', fen: j.fen, girar, titulo: `Jugada ${j.num} · ${quien}`, etiqueta: { t: T.txt, c: T.color } });
  g.push({ t: 'decir', voz: `${cuantos ? cuantos + '. ' : ''}Jugada ${j.num}. Juegas con ${quien}. Mira la posición. ¿Qué jugarías tú?` });
  g.push({ t: 'esperar', ms: 1500 });
  const pos = new M.Pos(j.fen), m = M.parseUci(pos, j.uci);
  g.push({ t: 'jugar', uci: j.uci, flecha: C.rojo, marca: C.rojo, voz: `Jugaste ${m ? P.decir(pos, m) : jugN}. Es ${T.txt.toLowerCase()}.` });
  // el castigo: la respuesta del rival (hasta 3 medias jugadas)
  const resp = (j.respuesta || []).slice(0, j.causa === 'mate-permitido' ? Math.max(1, j.evDespues.mate * 2 - 1) : 3);
  if (resp.length && j.causa !== 'mate-perdido' && j.causa !== 'captura-perdida' && j.causa !== 'tactica-perdida') {
    const p2 = new M.Pos(j.fenDespues);
    resp.forEach((u, k) => { const mm = M.parseUci(p2, u); if (!mm) return; const dicho = P.decir(p2, mm); p2.make(mm); g.push({ t: 'jugar', uci: u, flecha: k % 2 ? C.cian : C.ambar, voz: k === 0 ? `Tu rival contesta: ${dicho}.` : dicho + '.' }); });
  }
  g.push({ t: 'decir', voz: j.texto });
  // lo bueno: la mejor jugada y su idea (hasta 3 medias jugadas, o el mate entero)
  if (j.mejor) {
    g.push({ t: 'pos', fen: j.fen, girar, etiqueta: { t: 'Lo mejor', c: C.verde } });
    const p3 = new M.Pos(j.fen), lm = (j.lineaMejor || []).slice(0, j.causa === 'mate-perdido' ? Math.max(1, j.evAntes.mate * 2 - 1) : 3);
    lm.forEach((u, k) => { const mm = M.parseUci(p3, u); if (!mm) return; const dicho = P.decir(p3, mm); p3.make(mm); g.push({ t: 'jugar', uci: u, flecha: k === 0 ? C.verde : C.cian, marca: k === 0 ? C.verde : null, voz: k === 0 ? `Lo mejor era ${dicho}.` : dicho + '.' }); });
  }
  if (j.consejo) g.push({ t: 'cartel', grande: 'Consejo', peque: j.consejo, color: C.verde, voz: j.consejo });
  return g;
}
function guionPartida(an, lado, nombre, opc) {
  const o = opc || {}, niv = o.nivel || P.NIVELES[1], rep = o.repetidos || {}, nHist = o.nHist || 0;
  const r = an.resumen, tags = an.partida.tags || {}, mi = r[lado], g = [];
  const rival = lado ? tags.White : tags.Black;
  g.push({ t: 'pos', fen: an.partida.fen0, girar: lado === 1, titulo: `Tu partida contra ${rival || 'tu rival'}` });
  g.push({ t: 'cartel', grande: `Precisión ${mi.precision}%`, peque: `${mi.grave} errores graves · ${mi.error} errores · ${mi.imprecision} imprecisiones`,
    voz: `Hola${nombre ? ' ' + nombre : ''}. Vamos a ver tu partida contra ${rival || 'tu rival'}. Tu precisión fue del ${mi.precision} por ciento. Tuviste ${mi.grave} ${mi.grave === 1 ? 'error grave' : 'errores graves'}, ${mi.error} ${mi.error === 1 ? 'error' : 'errores'} y ${mi.imprecision} ${mi.imprecision === 1 ? 'imprecisión' : 'imprecisiones'}.` });
  if (o.elo) g.push({ t: 'cartel', grande: `Elo ${o.elo}`, peque: `Nivel ${niv.nombre}. ${niv.foco}`, color: C.cian, voz: `Con tu Elo de ${o.elo}, lo que más te va a hacer ganar es esto: ${niv.foco}` });
  const peores = P.elegir(an, lado, niv, rep).video;
  if (!peores.length) g.push({ t: 'cartel', grande: '¡Muy bien!', peque: 'No he encontrado errores importantes.', color: C.verde, voz: 'No he encontrado errores importantes. Muy bien jugado.' });
  peores.forEach((j, k) => g.push(...guionError(j, lado === 1, peores.length > 1 ? (k === 0 ? 'Primero' : k === 1 ? 'Segundo' : 'Tercero') : '')));
  const top = Object.entries(mi.causas).sort((a, b) => (a[0] === 'posicion') - (b[0] === 'posicion') || b[1] - a[1])[0];
  if (top) {
    const veces = rep[top[0]] || 0, repite = veces >= 2 && nHist >= 2 ? ` Ojo: te ha pasado en ${veces} de tus últimas ${nHist} partidas. Es tu fallo más repetido, así que es lo primero que hay que arreglar.` : '';
    g.push({ t: 'cartel', grande: veces >= 2 ? 'Se repite' : 'Para la próxima', peque: P.CONSEJO[top[0]], color: C.ambar, voz: `Lo que más te ha costado en esta partida: ${P.CAUSA_TXT[top[0]]}.${repite} ${P.CONSEJO[top[0]]}` });
  }
  return g;
}

root.Leccion = { hablable, Reproductor, tablero, imagen: p => IMG[claveImg(p)], guionError, guionPartida };
})(typeof self !== 'undefined' ? self : this);
