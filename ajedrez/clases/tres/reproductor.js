/* El reproductor de los vídeos en 3D del profesor (0.65.0): hace el vídeo en el propio aparato a partir de un guion
   de errores.js. Primero la voz (Piper, voz/voz.js), luego los tiempos (guion.js) y una sola pista de sonido
   (sonido.js); el dibujo (clase3d.js) sigue a esa pista. Sin voz 1, habla la del móvil, frase a frase. */
(function (root) {
'use strict';
const AQUI = document.currentScript.src.replace(/[^/]*$/, '');
function recortar(p) { let a = 0, z = p.length; while (a < z && Math.abs(p[a]) < .006) a++; while (z > a && Math.abs(p[z - 1]) < .006) z--; return p.subarray(Math.max(0, a - 480), Math.min(p.length, z + 480)); }
function Reproductor3D(canvas) {
  const G = root.Guion3D; let ac = null, salida = null, grabadora = null, vid = null, fuente = null, buf = null, t0 = 0, t = 0, parado = true, conVoz = true, raf = 0, gen = 0, fin = null, sueltas = [], dicha = -1, mudoSistema = false;
  // el audio se abre dentro del toque (Safari solo deja sonar así)
  this.abrir = () => { if (!ac) { const A = root.AudioContext || root.webkitAudioContext; if (A) { ac = new A(); salida = ac.createGain(); salida.connect(ac.destination); if (ac.createMediaStreamDestination) { grabadora = ac.createMediaStreamDestination(); salida.connect(grabadora); } } } if (ac && ac.state === 'suspended') ac.resume(); };
  const ahora = () => parado ? t : Math.min(vid.TOTAL, ac.currentTime - t0);
  const callar = () => { if (fuente) { fuente.onended = null; try { fuente.stop(); } catch (e) {} fuente = null; } if (root.speechSynthesis) speechSynthesis.cancel(); };
  /* Prepara el vídeo. piper: la voz de voz.js, o null. Devuelve false si mientras tanto se ha cerrado o pedido otro */
  this.preparar = async (guion, piper, progreso) => {
    const mi = ++gen; this.pausa(); const { Clase3D } = await import(AQUI + 'clase3d.js'), E = G.construir(guion), fs = G.frasesDe(E), pcm = {}; if (mi !== gen) return false;
    for (let i = 0; piper && i < fs.length; i++) { if (progreso) progreso(i / fs.length); pcm[fs[i]] = recortar(await piper.pcm(fs[i], 1.04)); await new Promise(ok => setTimeout(ok, 0)); if (mi !== gen) return false; }
    const { total, audios, sonidos } = G.cronometrar(E, x => ({ archivo: x, dur: pcm[x] ? pcm[x].length / piper.frecuencia : Math.max(.7, x.length / 13) }));
    E[E.length - 1].dur = +(total - E[E.length - 1].t).toFixed(2); sueltas = piper ? [] : audios; dicha = -1;
    const m = root.Sonido3D.mezclarPCM({ voces: piper ? audios.map(a => ({ t: a.t, pcm: pcm[a.archivo], sr: piper.frecuencia })) : [], sonidos, total }); buf = ac.createBuffer(1, m.pcm.length, m.sr); buf.copyToChannel(m.pcm, 0);
    if (vid) vid.cerrar(); vid = Clase3D(canvas, { formato: 3, titulo: guion.titulo, yo: guion.yo, duracion: total, escenas: E }); t = 0; vid.draw(0); return true;
  };
  const bucle = () => {
    if (parado) return; t = ahora(); vid.draw(t);
    if (sueltas.length && conVoz && !mudoSistema && root.speechSynthesis) { let k = -1; for (let i = 0; i < sueltas.length; i++) if (t >= sueltas[i].t) k = i; if (k > dicha) { dicha = k; const u = new SpeechSynthesisUtterance(sueltas[k].archivo); u.lang = 'es-ES'; u.rate = 1.1; const v = speechSynthesis.getVoices().find(x => /^es[-_]ES/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } }
    if (t >= vid.TOTAL - .03) { this.pausa(); t = vid.TOTAL; if (fin) { const f = fin; fin = null; f(true); } return; }
    raf = requestAnimationFrame(bucle);
  };
  this.seguir = desde => { if (!vid) return; this.abrir(); callar(); if (desde != null) { t = desde; dicha = -1; } if (t >= vid.TOTAL - .05) { t = 0; dicha = -1; } fuente = ac.createBufferSource(); fuente.buffer = buf; fuente.connect(salida); salida.gain.value = conVoz ? 1 : 0; fuente.start(0, t); t0 = ac.currentTime - t; parado = false; cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle); };
  this.pausa = () => { if (!parado && vid) t = ahora(); parado = true; cancelAnimationFrame(raf); callar(); };
  this.tocar = () => parado ? this.seguir() : this.pausa();
  this.voz = v => { conVoz = v; if (salida) salida.gain.value = v ? 1 : 0; if (!v && root.speechSynthesis) speechSynthesis.cancel(); };
  this.parar = () => { gen++; this.pausa(); if (fin) { const f = fin; fin = null; f(false); } };
  this.cerrar = () => { this.parar(); if (vid) { vid.cerrar(); vid = null; } };
  this.estado = () => vid && { t: ahora(), total: vid.TOTAL, parado };
  /* Graba el vídeo entero, con su sonido, mientras se reproduce. Blob, o null si no se puede */
  this.grabar = async () => {
    if (!vid || !canvas.captureStream || !root.MediaRecorder) return null; this.abrir(); this.pausa(); if (fin) { fin(false); fin = null; }
    const flujo = canvas.captureStream(30); if (grabadora) grabadora.stream.getAudioTracks().forEach(p => flujo.addTrack(p));
    const tipo = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    const rec = new MediaRecorder(flujo, Object.assign({ videoBitsPerSecond: 6e6 }, tipo ? { mimeType: tipo } : {})), trozos = []; rec.ondataavailable = e => { if (e.data && e.data.size) trozos.push(e.data); };
    const listo = new Promise(ok => { rec.onstop = ok; }); mudoSistema = true; rec.start(500); const ok = await new Promise(r => { fin = r; this.seguir(0); }); rec.stop(); await listo; mudoSistema = false;
    return ok ? new Blob(trozos, { type: (tipo || 'video/webm').split(';')[0] }) : null;
  };
}
root.Reproductor3D = Reproductor3D;
})(self);
