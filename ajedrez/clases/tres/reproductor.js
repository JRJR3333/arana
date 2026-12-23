/* El motor de los vídeos en 3D (0.65.0; al instante desde la 0.70.0). Dos maneras, con los mismos mandos; la pantalla la pone visor.js:
     deGuion(guion, piper)    el vídeo se hace en el propio aparato (los errores de Juan). Empieza con la primera frase de voz y el resto
                              se va haciendo mientras se ve: los tiempos de lo que falta se calculan y se afinan al llegar su voz.
     deClase(clase, audio)    un vídeo publicado (.json y .m4a de clases/ o teoria/): el dibujo sigue al <audio>, que se va descargando.
   Sin la voz del profesor, habla la del móvil, frase a frase. */
(function (root) {
'use strict';
const AQUI = document.currentScript.src.replace(/[^/]*$/, ''), COLCHON = 1.2;   // segundos que tiene que haber hechos para seguir tras una espera
const recortar = p => { let a = 0, z = p.length; while (a < z && Math.abs(p[a]) < .006) a++; while (z > a && Math.abs(p[z - 1]) < .006) z--; return p.subarray(Math.max(0, a - 1200), Math.min(p.length, z + 1200)); };
const calcula = x => Math.max(.7, x.length / 14.5);   // lo que dura una frase mientras no está hecha
let tresD = null; const traer3D = () => tresD || (tresD = import(AQUI + 'clase3d.js').catch(e => { tresD = null; throw e; }));

/* El sonido de la página: una sola salida para todos los vídeos. Se abre dentro de un toque (Safari solo deja sonar así) */
let ac = null, salida = null, cinta = null;
function abrirSonido() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iPhone: que suene aunque esté en silencio, como cualquier vídeo
  const A = root.AudioContext || root.webkitAudioContext; if (!A) return null;
  if (!ac) { ac = new A(); salida = ac.createGain(); salida.connect(ac.destination); if (ac.createMediaStreamDestination) { cinta = ac.createMediaStreamDestination(); salida.connect(cinta); } }
  if (ac.state === 'suspended') ac.resume(); return ac;
}
const aBuffer = (pcm, sr) => { const b = ac.createBuffer(1, Math.max(1, pcm.length), sr); b.copyToChannel(pcm, 0); return b; };

function Reproductor3D(canvas, avisa) {   // avisa(qué): 'pinta' en cada fotograma, 'espera', 'sigue', 'pausa', 'fin'
  const G = root.Guion3D, S = root.Sonido3D; avisa = avisa || (() => {});
  let vid = null, gen = 0, t = 0, parado = true, esperando = false, t0 = 0, raf = 0, conVoz = true, V = null, el = null, mudo = false, reloj = 0, dicha = -1, sinVozSistema = false;
  const fuentes = new Set();
  const tope = () => V ? (V.completo ? vid.TOTAL : V.hasta) : vid ? vid.TOTAL : 0;
  const corre = () => el ? (mudo ? t : el.currentTime) : ac ? Math.max(0, ac.currentTime - t0) : t;
  const ahora = () => !vid ? 0 : Math.min(vid.TOTAL, parado || esperando ? t : corre());
  function callar() { for (const f of fuentes) { f.onended = null; try { f.stop(); } catch (e) {} f.disconnect(); } fuentes.clear(); if (V) { V.puestos.clear(); if (V.mus) V.mus.gain.cancelScheduledValues(0); } if (el) el.pause(); if (root.speechSynthesis) speechSynthesis.cancel(); }
  function suena(buf, cuando, desde, vol, destino, vueltas) {
    const f = ac.createBufferSource(), g = ac.createGain(); f.buffer = buf; if (vueltas) f.loop = true; g.gain.value = vol; f.connect(g); g.connect(destino || V.mesa); f.start(Math.max(ac.currentTime, cuando), desde || 0); f.onended = () => { fuentes.delete(f); g.disconnect(); }; fuentes.add(f);
  }
  /* Pone en hora lo que ya está hecho y aún no ha sonado */
  function programar() {
    if (!V || parado || esperando) return; const n = ahora(), fin = tope(), ef = S.efectos();
    V.audios.forEach((a, i) => {
      const k = 'v' + i, h = V.hechas.get(a.archivo); if (V.puestos.has(k) || !h || !h.buf || a.t >= fin || a.t + h.dur <= n) return; V.puestos.add(k);
      suena(h.buf, t0 + a.t, Math.max(0, n - a.t), h.vol); const g = V.mus.gain, x = Math.max(ac.currentTime, t0 + a.t - .15); g.setTargetAtTime(.11, x, .06); g.setTargetAtTime(.3, Math.max(x, t0 + a.t + h.dur + .1), .25);
    });
    V.sonidos.forEach((s, i) => { const k = 's' + i; if (V.puestos.has(k) || s.t >= fin || s.t < n - .05) return; V.puestos.add(k); suena(V.ef[s.k] || (V.ef[s.k] = aBuffer(ef[s.k], S.SR)), t0 + s.t, 0, .55); });
    if (!V.puestos.has('m')) { V.puestos.add('m'); V.mus.gain.setValueAtTime(.2, ac.currentTime); suena(V.musica, 0, n % V.musica.duration, 1, V.mus, true); }
  }
  function decirSistema() {   // sin la voz del profesor
    if (!V || V.piper || !conVoz || sinVozSistema || !root.speechSynthesis) return; let k = -1; V.audios.forEach((a, i) => { if (t >= a.t) k = i; }); if (k <= dicha) return; dicha = k;
    const u = new SpeechSynthesisUtterance(V.audios[k].archivo), v = speechSynthesis.getVoices().find(x => /^es[-_]ES/i.test(x.lang)); u.lang = 'es-ES'; u.rate = 1.1; if (v) u.voice = v; speechSynthesis.speak(u);
  }
  let ult = 0;
  function bucle(ts) {
    if (parado || !vid) return; const mi = gen;
    if (el && mudo) t = Math.min(vid.TOTAL, t + Math.max(0, Math.min(.1, (ts - ult) / 1000))); ult = ts;
    if (!esperando) {
      if (!(el && mudo)) t = ahora();
      if (V && !V.completo && t >= tope() - .06) { t = Math.max(0, tope() - .06); esperando = true; callar(); avisa('espera'); }   // aún no está hecho lo siguiente
      else if (t >= vid.TOTAL - .06 || (el && !mudo && el.ended)) { t = vid.TOTAL; this.pausa(); vid.draw(t); avisa('pinta'); avisa('fin'); return; }
      decirSistema();
    } else if (V.completo || tope() - t >= COLCHON) { esperando = false; t0 = ac.currentTime + .03 - t; programar(); avisa('sigue'); }
    vid.draw(t); avisa('pinta'); if (mi === gen) raf = requestAnimationFrame(x => bucle.call(this, x));
  }
  const soltar = () => { gen++; this.pausa(); if (vid) vid.cerrar && vid.cerrar(); vid = null; V = null; t = 0; esperando = false; if (el) { el.onerror = null; el = null; } mudo = false; };

  this.abrir = abrirSonido;
  /* Un vídeo hecho aquí. Devuelve true en cuanto se puede empezar a ver; el resto se sigue haciendo solo. false: se ha pedido otro */
  this.deGuion = async (guion, piper) => {
    soltar(); const mi = gen; abrirSonido(); if (!ac) throw new Error('Este aparato no tiene sonido web.');
    const E = G.construir(guion), porGolpe = E.flatMap(e => e.golpes.map(g => G.frases(g.voz).map(G.hablado))), hechas = new Map(), orden = [...new Set(porGolpe.flat())];
    const mesa = ac.createWaveShaper(), curva = new Float32Array(2049); for (let i = 0; i < 2049; i++) curva[i] = Math.tanh((i / 1024 - 1) * 1.05) * .92; mesa.curve = curva; mesa.connect(salida); const mus = ac.createGain(); mus.gain.value = .2; mus.connect(mesa);
    const X = { piper, hechas, mesa, mus, ef: {}, puestos: new Set(), audios: [], sonidos: [], hasta: 0, completo: false, C: { formato: 3, titulo: guion.titulo, yo: guion.yo, duracion: 0, escenas: E } };
    // tiempos con lo que hay: lo hecho, exacto; lo demás, calculado
    const medir = N => { const r = G.cronometrar(N, x => ({ archivo: x, dur: hechas.has(x) ? hechas.get(x).dur : calcula(x) })), u = N[N.length - 1]; u.dur = +(r.total - u.t).toFixed(2); X.audios = r.audios; X.sonidos = r.sonidos; X.C.duracion = r.total; return N; };
    const alcance = () => { const gs = E.flatMap(e => e.golpes); let k = 0; while (k < gs.length && porGolpe[k].every(x => hechas.has(x))) k++; X.completo = k === gs.length; X.hasta = k ? gs[k - 1].t + gs[k - 1].dur : 0; };
    const hacer = async x => { const p = recortar(await piper.pcm(x)); let pico = .01; for (const y of p) pico = Math.max(pico, Math.abs(y)); hechas.set(x, { buf: aBuffer(p, piper.frecuencia), dur: p.length / piper.frecuencia, vol: .82 / pico }); };
    if (!piper) for (const x of orden) hechas.set(x, { dur: calcula(x) });
    const trozo = async () => { for (const x of orden) if (!hechas.has(x)) { await hacer(x); return; } };   // las que ya estaban hechas salen al momento de la memoria de la voz
    const [{ Clase3D }] = await Promise.all([traer3D(), piper ? (async () => { for (const x of porGolpe[0]) if (!hechas.has(x)) await hacer(x); })() : null]); if (mi !== gen) return false;
    medir(E); alcance(); X.musica = aBuffer(S.bucle(), S.SR); vid = Clase3D(canvas, X.C); V = X; t = 0; dicha = -1; vid.draw(0);
    (async () => {
      while (!X.completo) { await trozo(); if (mi !== gen) return; G.retimar(E, medir(G.construir(guion))); alcance(); programar(); }
    })().catch(e => {   // si la voz falla a mitad, sigue con subtítulos
      console.warn('voz 1:', e && e.message); if (mi !== gen) return; for (const x of orden) if (!hechas.has(x)) hechas.set(x, { dur: calcula(x) }); G.retimar(E, medir(G.construir(guion))); alcance(); programar();
    });
    return true;
  };
  /* Un vídeo publicado. crear: async () => el dibujo ({ draw, TOTAL, escenas }); audio: un <audio> con su src ya puesto dentro del toque */
  this.deClase = async (crear, audio) => {
    soltar(); const mi = gen; el = audio; el.onerror = () => { if (mi === gen) { mudo = true; ult = performance.now(); } };
    const v = await crear(); if (mi !== gen) { if (v.cerrar) v.cerrar(); return false; } vid = v; vid.draw(0); return true;
  };
  this.seguir = desde => {
    if (!vid) return; if (V) abrirSonido(); callar(); cancelAnimationFrame(raf); esperando = false;
    if (desde != null) { t = Math.max(0, Math.min(desde, tope() - .05)); dicha = -1; } if (t >= vid.TOTAL - .1) { t = 0; dicha = -1; }
    if (salida) salida.gain.value = conVoz ? 1 : 0; parado = false; ult = performance.now();
    if (el) { if (!mudo) { if (Math.abs(el.currentTime - t) > .05) el.currentTime = t; el.muted = !conVoz; const mi = gen; el.play().catch(() => { if (mi === gen && !mudo && !parado) this.pausa(); }); } }
    else { t0 = ac.currentTime + .05 - t; programar(); }
    avisa('sigue'); raf = requestAnimationFrame(x => bucle.call(this, x));
  };
  this.pausa = () => { if (vid && !parado) t = ahora(); parado = true; esperando = false; cancelAnimationFrame(raf); callar(); avisa('pausa'); };
  this.ir = x => { if (!vid) return; if (!parado) return this.seguir(x); t = Math.max(0, Math.min(x, tope() - .05)); dicha = -1; if (el && !mudo) el.currentTime = t; vid.draw(t); avisa('pinta'); };
  this.escena = d => { if (!vid) return; const n = ahora(), E = vid.escenas, i = Math.max(0, E.findIndex(e => n >= e.t && n < e.t + e.dur)), j = d < 0 ? (n - E[i].t > 1.5 ? i : i - 1) : i + 1; if (j < E.length) this.ir(E[Math.max(0, j)].t + (j > 0 ? .02 : 0)); };
  this.voz = v => { conVoz = v; if (salida) salida.gain.value = v ? 1 : 0; if (el) el.muted = !v; if (!v && root.speechSynthesis) speechSynthesis.cancel(); };
  this.cerrar = soltar;
  this.estado = () => vid && { t: ahora(), total: vid.TOTAL, hecho: tope(), completo: !V || V.completo, parado, esperando };
  /* Graba el vídeo entero mientras se reproduce, con su sonido. Blob, o null si no se puede o se ha cortado */
  this.grabar = async () => {
    if (!vid || !canvas.captureStream || !root.MediaRecorder || !abrirSonido()) return null; const mi = gen; this.pausa();
    while (V && !V.completo) { await new Promise(ok => setTimeout(ok, 200)); if (mi !== gen) return null; }
    const flujo = canvas.captureStream(30); let toma = null;
    if (el && !mudo) { const b = await ac.decodeAudioData(await (await fetch(el.currentSrc || el.src)).arrayBuffer()).catch(() => null); if (mi !== gen) return null; if (b) { toma = ac.createBufferSource(); toma.buffer = b; if (cinta) toma.connect(cinta); } }
    if (cinta) cinta.stream.getAudioTracks().forEach(p => flujo.addTrack(p));
    const tipo = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    const rec = new MediaRecorder(flujo, Object.assign({ videoBitsPerSecond: 6e6 }, tipo ? { mimeType: tipo } : {})), trozos = []; rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
    const listo = new Promise(ok => { rec.onstop = ok; }), vozDe = conVoz; sinVozSistema = true; conVoz = true; rec.start(500); this.seguir(0); if (toma) toma.start(ac.currentTime + .05);
    const ok = await new Promise(r => { const mira = setInterval(() => { if (mi !== gen) { clearInterval(mira); r(false); } else if (parado) { clearInterval(mira); r(t >= vid.TOTAL - .1); } }, 100); });
    rec.stop(); if (toma) try { toma.stop(); } catch (e) {} await listo; sinVozSistema = false; this.voz(vozDe); return ok ? new Blob(trozos, { type: (tipo || 'video/webm').split(';')[0] }) : null;
  };
}
const S0 = () => { root.Sonido3D.bucle(); root.Sonido3D.efectos(); };
/* Lo que se puede ir adelantando: el dibujo, y la voz de un guion (inicio: solo las primeras frases; con menos prisa que lo que se esté viendo) */
Reproductor3D.adelantar = (guion, piper, inicio) => { traer3D().then(m => { if (m.calentar) m.calentar(); S0(); }).catch(() => {}); if (guion && piper && piper.enHilo) for (const x of root.Guion3D.frasesDe(root.Guion3D.construir(inicio ? Object.assign({}, guion, { escenas: [Object.assign({}, guion.escenas[0], { golpes: guion.escenas[0].golpes.slice(0, 1) })] }) : guion))) piper.pcm(x, 1, true); };
root.Reproductor3D = Reproductor3D;
})(self);
