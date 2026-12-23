/* El reproductor de vídeos del profesor (0.70.0, lo pidió Juan: «lo veo online y que se reproduzca al instante; descargar, solo los que
   yo quiera»). A pantalla completa, con barra para moverse, pausa, escenas, voz y «Guardar». No descarga ningún vídeo por su cuenta.
     Visor.abrir({ titulo, json: 'clases/04.json', audio: 'clases/04.m4a' })    un vídeo publicado
     Visor.abrir({ titulo, guion: () => guion })                                uno hecho aquí (formato de clases/tres/guion.js)
   Opcional: nombre (del archivo al guardar) · alAcabar() · alCerrar(visto 0..1) · fallo(error): si este aparato no puede; si no está, lo dice.
   Hay que llamarlo dentro de un toque: Safari solo deja sonar así. Los dos primeros parámetros son rutas desde la página.
   La página carga: motor.js, voz/voz.js, clases/tres/guion.js, sonido.js, reproductor.js y visor.js (para solo publicados, basta con
   guion.js, sonido.js, reproductor.js y visor.js; las clases planas 1 y 2 necesitan además piezas.js y clases/dibujo.js).
     Visor.adelantar(guion, inicio)  va haciendo su voz para que empiece al momento (inicio: solo el principio) · Visor.preparar()  al abrir la página */
(function (root) {
'use strict';
const BASE = document.currentScript.src.replace(/[^/]*$/, '');
const css = `
#visor{position:fixed; inset:0; z-index:40; background:#0b0f16; color:#fff; display:flex; flex-direction:column; align-items:center; font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,system-ui,sans-serif; padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) calc(env(safe-area-inset-bottom,0px) + 6px) env(safe-area-inset-left,0px)}
#visor[hidden]{display:none}
#visor .vs-p{position:relative; flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center}
#visor canvas{max-width:100%; max-height:100%; width:auto; height:100%; object-fit:contain; touch-action:manipulation; cursor:pointer}
#visor .vs-e{position:absolute; inset:auto 0 0 0; top:0; display:flex; flex-direction:column; gap:12px; align-items:center; justify-content:center; text-align:center; padding:24px; pointer-events:none}
#visor .vs-e[hidden]{display:none}
#visor .vs-e p{margin:0; max-width:300px; font-size:16px; line-height:1.4; background:rgba(11,15,22,.85); border-radius:12px; padding:10px 14px}
#visor .vs-e button{pointer-events:auto}
#visor .vs-e i{width:34px; height:34px; border-radius:50%; border:4px solid rgba(255,255,255,.25); border-top-color:#8fdc3f; animation:vs-g 1s linear infinite}
@keyframes vs-g{to{transform:rotate(360deg)}}
#visor .vs-m{width:100%; max-width:560px; padding:6px 12px 0}
#visor .vs-t{display:flex; align-items:center; gap:10px; font-size:13px; font-variant-numeric:tabular-nums; color:rgba(255,255,255,.75)}
#visor input[type=range]{flex:1; min-width:0; height:32px; margin:0; accent-color:#8fdc3f; cursor:pointer}
#visor .vs-b{display:flex; justify-content:space-between; align-items:center; gap:6px}
#visor button{font:inherit; font-size:14px; color:inherit; background:none; border:1px solid rgba(255,255,255,.22); border-radius:12px; min-width:48px; height:48px; padding:0 10px; display:inline-flex; align-items:center; justify-content:center; gap:6px; cursor:pointer; -webkit-tap-highlight-color:transparent}
#visor button.vs-play{background:#8fdc3f; color:#14160f; border-color:#8fdc3f; min-width:64px}
#visor button:disabled{opacity:.45}
#visor button[aria-pressed=false]{opacity:.55}
#visor svg{width:22px; height:22px; fill:currentColor}
#visor :focus-visible{outline:2px solid #5ee8ff; outline-offset:2px}
@media (prefers-reduced-motion:reduce){#visor .vs-e i{animation-duration:3s}}`;
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { play: I('M7 4l14 8-14 8z'), pausa: I('M6 4h4v16H6zM14 4h4v16h-4z'), otra: I('M12 5V1L6 6l6 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z'), atras: I('M5 5h3v14H5zM20 5v14L9 12z'), sig: I('M16 5h3v14h-3zM4 5v14l11-7z'), x: I('M5.6 4.2 12 10.6l6.4-6.4 1.4 1.4L13.4 12l6.4 6.4-1.4 1.4L12 13.4l-6.4 6.4-1.4-1.4L10.6 12 4.2 5.6z'), voz: I('M4 9v6h4l6 5V4L8 9zM16.5 8a5 5 0 0 1 0 8zM16 3.6v2.1a7 7 0 0 1 0 12.6v2.1a9 9 0 0 0 0-16.8z'), baja: I('M11 3h2v9l3.5-3.5L18 10l-6 6-6-6 1.5-1.5L11 12zM4 18h16v2.5H4z') };
let U = null, R = null, o = null, ped = 0, piper = null, conVoz = true, tocando = false, vigila = null, grabando = false, visto = 0;
const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function montar() {
  if (U) return; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'visor'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="vs-p"><canvas width="1080" height="1920"></canvas><div class="vs-e" role="status" hidden><i></i><p></p><button type="button" data-q="sin" hidden>Empezar ya con la voz del móvil</button></div></div>
    <div class="vs-m"><div class="vs-t"><span data-q="t">0:00</span><input type="range" min="0" max="1" step="0.05" value="0" aria-label="Punto del vídeo"><span data-q="d">0:00</span></div>
    <div class="vs-b"><button type="button" data-q="x" aria-label="Cerrar">${IC.x}</button><button type="button" data-q="voz" aria-label="Voz" aria-pressed="true">${IC.voz}</button><button type="button" data-q="atras" aria-label="Escena anterior">${IC.atras}</button><button type="button" class="vs-play" data-q="play" aria-label="Pausa">${IC.pausa}</button><button type="button" data-q="sig" aria-label="Escena siguiente">${IC.sig}</button><button type="button" data-q="baja" aria-label="Guardar este vídeo en el móvil">${IC.baja}</button></div></div>
    <audio preload="auto" playsinline></audio>`;
  document.body.appendChild(d); const q = s => d.querySelector(s), b = k => q(`[data-q=${k}]`);
  U = { d, lienzo: q('canvas'), espera: q('.vs-e'), txt: q('.vs-e p'), gira: q('.vs-e i'), sin: b('sin'), t: b('t'), dur: b('d'), barra: q('input'), play: b('play'), voz: b('voz'), baja: b('baja'), atras: b('atras'), sig: b('sig'), audio: q('audio') };
  b('x').onclick = cerrar; U.lienzo.onclick = U.play.onclick = tocar; U.atras.onclick = () => R.escena(-1); U.sig.onclick = () => R.escena(1); U.baja.onclick = guardar;
  U.voz.onclick = () => { conVoz = !conVoz; U.voz.setAttribute('aria-pressed', conVoz); R.voz(conVoz); };
  U.barra.oninput = () => { tocando = true; U.t.textContent = reloj(+U.barra.value); }; U.barra.onchange = () => { tocando = false; R.ir(+U.barra.value); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && !U.d.hidden && !grabando) R.pausa(); });
  document.addEventListener('keydown', e => { if (U.d.hidden || grabando && e.key !== 'Escape') return; const f = { Escape: cerrar, ' ': tocar, ArrowLeft: () => R.escena(-1), ArrowRight: () => R.escena(1) }[e.key]; if (f && !(e.key !== 'Escape' && /INPUT|BUTTON/.test((e.target || {}).tagName))) { e.preventDefault(); f(); } });
  R = new root.Reproductor3D(U.lienzo, avisa);
}
function decir(txt, sin) { U.espera.hidden = !txt; U.txt.textContent = txt || ''; U.sin.hidden = !sin; U.gira.hidden = false; }
function aviso(txt) { decir(txt); U.gira.hidden = true; }
function avisa(que) {
  const e = R.estado(); if (!e) return;
  if (que === 'pinta') { visto = Math.max(visto, e.t / e.total); if (!tocando) { U.barra.max = e.total; U.barra.value = e.t; U.t.textContent = reloj(e.t); } const d = (e.completo ? '' : '~') + reloj(e.total); if (U.dur.textContent !== d) U.dur.textContent = d; return; }
  if (que === 'espera') decir('Un momento…'); else if (que === 'sigue') decir('');
  const fin = que === 'fin'; if (fin || que === 'pausa' || que === 'sigue') { const p = e.parado; U.play.innerHTML = fin ? IC.otra : p ? IC.play : IC.pausa; U.play.setAttribute('aria-label', fin ? 'Ver otra vez' : p ? 'Seguir' : 'Pausa'); despierta(!p); }
  if (fin && !grabando && o && o.alAcabar) o.alAcabar();
}
async function despierta(si) {   // la pantalla no se apaga mientras se ve
  try { if (si && !vigila && navigator.wakeLock) { vigila = await navigator.wakeLock.request('screen'); vigila.addEventListener('release', () => { vigila = null; }); } else if (!si && vigila) { vigila.release(); vigila = null; } } catch (e) {}
}
const tocar = () => { const e = R.estado(); if (!e || grabando) return; decir(''); e.parado ? R.seguir() : R.pausa(); };
const mandos = si => { for (const k of ['play', 'atras', 'sig', 'baja', 'barra']) U[k].disabled = !si; };
/* La voz: se descarga una vez (unos 105 MB) y queda guardada */
const voz = progreso => piper ? Promise.resolve(piper) : root.VozProfesor ? root.VozProfesor.cargar(BASE + 'voz/', progreso).then(v => piper = v) : Promise.reject(new Error('sin voz'));

async function abrir(opc) {
  montar(); const mio = ++ped; o = opc; visto = 0; grabando = false; R.cerrar(); R.voz(conVoz); U.d.hidden = false; U.d.setAttribute('aria-label', o.titulo || 'Vídeo'); document.documentElement.style.overflow = 'hidden';
  mandos(false); U.barra.value = 0; U.t.textContent = U.dur.textContent = '0:00'; U.lienzo.getContext('2d').clearRect(0, 0, U.lienzo.width, U.lienzo.height); decir('Abriendo el vídeo…'); U.play.focus({ preventScroll: true });
  try {
    let ok;
    if (o.guion) {
      R.abrir(); let p = piper;
      if (!p) {   // mientras llega la voz se puede empezar con la del móvil
        decir('Preparando la voz…', !!root.speechSynthesis); const sin = new Promise(r => { U.sin.onclick = () => r(null); });
        p = await Promise.race([sin, voz(f => { if (mio === ped && !U.espera.hidden) U.txt.textContent = `Descargando la voz, solo la primera vez: ${Math.round(f * 100)}%`; }).catch(e => { console.warn('voz 1:', e && e.message); return null; })]);
        if (mio !== ped) return; decir('Abriendo el vídeo…');
      }
      lienzo(1080, 1920); ok = await R.deGuion(o.guion(), p);
    } else {
      const a = U.audio; a.src = o.audio; a.play().then(() => { if (mio !== ped || !R.estado()) a.pause(); }).catch(() => {});   // dentro del toque
      ok = await R.deClase(async () => {
        const r = await fetch(o.json); if (!r.ok) throw new Error('No he podido traer el vídeo (' + r.status + ').'); const C = await r.json();
        if (C.formato !== 3) { lienzo(720, 1280); const v = root.ClaseAjedrez.Clase(U.lienzo, C); while (!v.listo()) await new Promise(ok => setTimeout(ok, 50)); return v; }
        lienzo(1080, 1920); const { Clase3D } = await import(BASE + 'clases/tres/clase3d.js'); return Clase3D(U.lienzo, C);
      }, a);
    }
    if (!ok || mio !== ped) return; mandos(true); decir(''); avisa('pinta'); R.seguir(0);
  } catch (e) {
    console.warn('vídeo:', e && e.message); if (mio !== ped) return; const q = o;
    if (q.fallo) { cerrar(); q.fallo(e); return; }
    aviso(navigator.onLine === false ? 'No hay conexión. Este vídeo necesita internet la primera vez.' : 'No he podido abrir el vídeo en este aparato. A veces basta con cerrar otras pestañas.');
  }
}
function lienzo(w, h) { if (U.lienzo.width !== w) { U.lienzo.width = w; U.lienzo.height = h; } }
function cerrar() { ped++; const q = o, v = visto; o = null; grabando = false; R.cerrar(); U.audio.removeAttribute('src'); despierta(false); U.d.hidden = true; document.documentElement.style.overflow = ''; if (q && q.alCerrar) q.alCerrar(v); }
/* Guardar: solo si él lo pide. Se graba mientras se reproduce, así que tarda lo que dura */
async function guardar() {
  if (!R.estado() || grabando) return; const mio = ped; grabando = true; mandos(false); U.baja.setAttribute('aria-label', 'Guardando…'); aviso('Guardando el vídeo: tarda lo que dura.'); setTimeout(() => { if (mio === ped && grabando) decir(''); }, 3500);
  const nombre = (o.nombre || o.titulo || 'video').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').toLowerCase().replace(/^-|-$/g, ''), b = await R.grabar().catch(e => { console.warn('guardar:', e && e.message); return null; });
  if (mio !== ped) return; grabando = false; mandos(true); U.baja.setAttribute('aria-label', 'Guardar este vídeo en el móvil');
  if (!b) return aviso('Este aparato no deja guardar el vídeo.');
  const f = new File([b], `${nombre}.${/mp4/.test(b.type) ? 'mp4' : 'webm'}`, { type: b.type });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {   // compartir pide un toque reciente: lo da este botón
    aviso('El vídeo está listo.'); U.sin.hidden = false; const antes = U.sin.textContent; U.sin.textContent = 'Guardar o compartir';
    U.sin.onclick = () => navigator.share({ files: [f], title: o ? o.titulo : '' }).catch(() => {}).then(() => { U.sin.textContent = antes; decir(''); }); return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); aviso('Vídeo guardado en Descargas.');
}
/* Al abrir una página con vídeos hechos aquí: deja lista la gráfica, y la voz solo si ya está guardada (no descarga 105 MB sin que él pida un vídeo) */
async function preparar() { root.Reproductor3D.adelantar(); try { if (await caches.match(BASE + 'voz/vocoder.int8.onnx', { ignoreSearch: true })) await voz(); } catch (e) {} }
root.Visor = { abrir, preparar, cerrar: () => { if (U && !U.d.hidden) cerrar(); }, voz, adelantar: (guion, inicio) => { if (piper) root.Reproductor3D.adelantar(guion, piper, inicio); else { root.Reproductor3D.adelantar(); voz().then(p => root.Reproductor3D.adelantar(guion, p, inicio)).catch(() => {}); } }, estado: () => R && U && !U.d.hidden ? Object.assign({ aviso: U.espera.hidden ? '' : U.txt.textContent }, R.estado()) : null };
})(self);
