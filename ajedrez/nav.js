/* La cabecera del profesor (0.66.0): el ← que vuelve a Araña, el título y las pestañas de sus secciones.
   Cada página la carga al principio del <body>: <script src="nav.js" data-aqui="clases"></script>
   Para añadir una sección basta con su línea en SECCIONES (y su archivo en sw.js). */
(function () {
'use strict';
const SECCIONES = [
  { id: 'partidas', txt: 'Partidas', url: 'profesor.html' },
  { id: 'clases', txt: 'Clases', url: 'clases.html' },
  { id: 'teoria', txt: 'Teoría', url: 'teoria.html' },
  { id: 'repertorio', txt: 'Repertorio', url: 'repertorio.html' }
];
const aqui = document.currentScript.dataset.aqui, q = new URLSearchParams(location.search), pasa = new URLSearchParams();
for (const k of ['plat', 'app']) if (q.get(k)) pasa.set(k, q.get(k));   // en qué aparato está: se conserva al cambiar de sección
const cola = pasa.toString() ? '?' + pasa : '';

const css = document.createElement('style');
css.textContent = `
.nv{position:sticky; top:0; z-index:5; padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 0; background:rgba(9,10,20,.96); border-bottom:1px solid rgba(94,232,255,.22); color:#fff; font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,system-ui,sans-serif}
.nv-a{display:flex; align-items:center; gap:10px; max-width:720px; margin:0 auto}
.nv-a b{font-size:17px}
.nv-a button{border:1px solid rgba(94,232,255,.22); background:none; color:inherit; border-radius:10px; width:44px; height:44px; font-size:18px; cursor:pointer}
.nv nav{display:flex; max-width:720px; margin:4px auto 0; overflow-x:auto; scrollbar-width:none}
.nv nav::-webkit-scrollbar{display:none}
.nv a{flex:1 0 auto; text-align:center; padding:12px 8px 10px; color:rgba(235,235,245,.7); text-decoration:none; font-size:15px; border-bottom:3px solid transparent; -webkit-tap-highlight-color:transparent}
.nv a[aria-current]{color:#fff; font-weight:600; border-color:#5ee8ff}
.nv :focus-visible{outline:2px solid #5ee8ff; outline-offset:-2px}`;
document.head.appendChild(css);

const h = document.createElement('header'); h.className = 'nv';
h.innerHTML = '<div class="nv-a"><button id="salir" type="button" aria-label="Volver a Araña">←</button><b>Profesor de ajedrez</b></div><nav aria-label="Secciones del profesor">' +
  SECCIONES.map(s => `<a href="${s.url + cola}"${s.id === aqui ? ' aria-current="page"' : ''}>${s.txt}</a>`).join('') + '</nav>';
document.currentScript.after(h);
// replace: cambiar de pestaña no llena el historial, y «atrás» sale del profesor
h.querySelectorAll('a').forEach(a => { a.onclick = e => { e.preventDefault(); if (!a.hasAttribute('aria-current')) location.replace(a.href); }; });
// Salir: a la app de iPhone, a la araña (iframe) o a su página
h.querySelector('#salir').onclick = () => {
  const ios = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.arana;
  if (ios) { ios.postMessage({ tipo: 'salir' }); return; }
  if (parent !== self) { parent.postMessage({ arana: 'ajedrez-salir' }, '*'); return; }
  location.href = '../';
};
})();
