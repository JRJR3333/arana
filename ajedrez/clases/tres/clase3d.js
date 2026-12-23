/* Las clases del profesor en 3D (0.64.0, lo pidió Juan: «en 3D animados como en TikTok», con las explicaciones y los trucos bien claros).
   Dibuja una clase vertical de 1080×1920: tablero y piezas en 3D (three.js) y encima, en 2D, el título, los rótulos pegados
   a las piezas, los subtítulos palabra a palabra y la tarjeta «Fíjate». draw(t) no depende del reloj: sirve para verla en
   directo con su audio y para grabarla fotograma a fotograma. La clase la hace hacer3d.js, con todos los tiempos ya puestos. */
import * as T from './three.min.js';

const W = 1080, H = 1920, VY = 290, VH = 1270;            // la ventana 3D, en píxeles del vídeo
const CLARA = '#ebecd0', OSCURA = '#739552', MARCO = '#2b2622';
const COL = { g: '#8fdc3f', r: '#ff4545', o: '#ffb21c', a: '#38c6ff' };
const TONO = { v: COL.g, r: COL.r, '': '#ffd83d' };
const LETRA = 'Inter,-apple-system,"SF Pro Display",Roboto,system-ui,sans-serif';
const DUR_MOV = .55, DUR_CAE = .5;
const lim = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => { x = lim(x); return x * x * (3 - 2 * x); };
const rebote = x => { x = lim(x) - 1; return x * x * (2.7 * x + 1.7) + 1; };   // se pasa un poco y vuelve
const mezcla = (a, b, k) => a + (b - a) * k;
const azar = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const col = s => s.charCodeAt(0) - 97, fil = s => +s[1] - 1;
const X = s => col(s) - 3.5, Z = s => 3.5 - fil(s);
const ALTO = { P: .92, R: 1.02, N: 1.2, B: 1.3, Q: 1.5, K: 1.66 };

function leerFen(fen) {
  const b = {}; fen.split(' ')[0].split('/').forEach((f, r) => { let c = 0; for (const ch of f) { if (/\d/.test(ch)) c += +ch; else { b['abcdefgh'[c] + (8 - r)] = (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase(); c++; } } }); return b;
}

/* ───── Las piezas: modelo Staunton, hechas por torneado; el caballo, por extrusión ───── */
let GEO = null;
function geometrias() {
  if (GEO) return GEO;
  const torno = p => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), 40);
  const base = k => [[0, 0], [.37 * k, 0], [.385 * k, .03], [.385 * k, .085], [.35 * k, .115], [.355 * k, .14], [.33 * k, .175], [.26 * k, .215]];
  const caja = (w, h, d, x, y, z, ry) => { const g = new T.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
  const bola = (r, y) => { const g = new T.SphereGeometry(r, 28, 20); g.translate(0, y, 0); return g; };
  const P = [torno([...base(.86), [.17, .3], [.125, .46], [.115, .56], [.21, .59], [.215, .62], [.12, .655], [0, .66]]), bola(.185, .76)];
  const R = [torno([...base(1), [.225, .32], [.2, .55], [.205, .66], [.29, .72], [.3, .76], [.3, .9], [.2, .9], [.2, .84], [0, .84]])];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; R.push(caja(.17, .12, .1, Math.sin(a) * .245, .95, Math.cos(a) * .245, a)); }
  const B = [torno([...base(.96), [.19, .32], [.135, .55], [.125, .72], [.225, .755], [.23, .785], [.13, .82], [.13, .845], [.2, .92], [.205, 1], [.16, 1.12], [.07, 1.215], [0, 1.23]]), bola(.062, 1.265)];
  const Q = [torno([...base(1.06), [.215, .34], [.15, .65], [.145, .9], [.25, .945], [.255, .975], [.155, 1.01], [.165, 1.08], [.265, 1.3], [.225, 1.315], [.2, 1.27], [0, 1.31]]), bola(.075, 1.4)];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, g = new T.SphereGeometry(.046, 12, 10); g.translate(Math.sin(a) * .247, 1.32, Math.cos(a) * .247); Q.push(g); }
  const K = [torno([...base(1.08), [.225, .34], [.165, .68], [.16, .96], [.265, 1.005], [.27, 1.035], [.165, 1.07], [.175, 1.13], [.245, 1.33], [.225, 1.37], [.1, 1.42], [0, 1.43]]), caja(.085, .27, .075, 0, 1.53, 0), caja(.23, .08, .075, 0, 1.55, 0)];
  // El caballo mira hacia +x; perfil visto de lado
  const s = new T.Shape(); s.moveTo(-.25, .2); s.bezierCurveTo(-.33, .5, -.3, .86, -.06, 1.06); s.lineTo(-.045, 1.2); s.lineTo(.055, 1.075);
  s.bezierCurveTo(.16, 1.04, .22, .94, .27, .86); s.bezierCurveTo(.33, .79, .38, .73, .365, .67); s.bezierCurveTo(.35, .6, .27, .59, .23, .625);
  s.bezierCurveTo(.17, .665, .11, .665, .06, .665); s.bezierCurveTo(.03, .56, .24, .46, .245, .2); s.closePath();
  const cab = new T.ExtrudeGeometry(s, { depth: .13, bevelEnabled: true, bevelThickness: .085, bevelSize: .045, bevelSegments: 4, curveSegments: 14 }); cab.translate(0, 0, -.065);
  const ojo = z => { const g = new T.SphereGeometry(.032, 10, 8); g.translate(.1, .93, z); return g; };
  const N = [torno([...base(1), [.24, .24], [0, .25]]), cab, ojo(.15), ojo(-.15)];
  return GEO = { P, R, N, B, Q, K };
}

function texturaTablero() {
  const c = document.createElement('canvas'); c.width = c.height = 1152; const g = c.getContext('2d'), q = 128, m = 64;
  g.fillStyle = MARCO; g.fillRect(0, 0, 1152, 1152);
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { g.fillStyle = (r + f) % 2 ? OSCURA : CLARA; g.fillRect(m + f * q, m + r * q, q, q); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  t.userData = { g, m, q }; return t;
}
function coordenadas(t, girar) {   // letras y números en el marco, del derecho para quien mira
  const { g, m, q } = t.userData; g.fillStyle = '#e9dfc9'; g.font = `800 46px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const pon = (s, x, y) => { g.save(); g.translate(x, y); if (girar) g.rotate(Math.PI); g.fillText(s, 0, 2); g.restore(); };
  for (let i = 0; i < 8; i++) { pon('abcdefgh'[i], m + i * q + q / 2, girar ? m / 2 : 1152 - m / 2); pon(String(8 - i), girar ? 1152 - m / 2 : m / 2, m + i * q + q / 2); }
  t.needsUpdate = true;
}

/* La gráfica se comparte entre vídeos (0.70.0): preparar sus programas es lo que más tarda, y así solo se hace una vez.
   Lo del vídeo anterior se suelta cuando el siguiente ya ha dibujado, para que no se pierdan. */
let GL = null, ANTES = null;
function grafica() {
  if (GL && !GL.gl.getContext().isContextLost()) return GL; if (ANTES) { ANTES = null; }
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(1); gl.setClearColor(0, 0); gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  /* Reflejos: un estudio pequeño de paneles */
  const e = new T.Scene(), p = (x, y, z, w, h, k, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .1), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: '#30343c', side: T.BackSide })));
  p(0, 12, 0, 9, 9, 5, '#fff6e6'); p(-11, 5, 5, 4, 8, 4, '#ffe2b8'); p(11, 5, -5, 4, 8, 5, '#b9d6ff'); p(0, 4, -13, 12, 3, 4, '#d9e6ff'); p(0, 4, 13, 12, 3, 2, '#ffffff');
  const pm = new T.PMREMGenerator(gl), entorno = pm.fromScene(e, .03).texture; pm.dispose(); e.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return GL = { gl, entorno };
}
/* Deja la gráfica lista antes de abrir el primer vídeo */
export function calentar() {
  if (GL) return; const g = { t: 0, dur: 9, movs: [], flechas: [{ de: 'e2', a: 'e4', c: 'g', t: 0 }], marcas: [{ s: 'e4', c: 'g', t: 0 }], etiquetas: [], grupos: [], mira: [] }, fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', c = document.createElement('canvas'); c.width = 108; c.height = 192;
  const v = Clase3D(c, { titulo: '', yo: 0, duracion: 9, escenas: [{ i: 0, t: 0, dur: 9, truco: '', titulo: '-', fijate: '', tono: '', fen, fin: fen.split(' ')[0], ult: null, golpes: [g] }] }); v.draw(3); v.cerrar();
}

export function Clase3D(canvas, C) {
  const g = canvas.getContext('2d'), NEGRAS = C.yo === 1;   // los tiempos se leen del guion en cada fotograma: reproductor.js los afina mientras llega la voz
  const esc = canvas.width / W;
  const { gl, entorno } = grafica(); let anterior = ANTES; ANTES = null; gl.setSize(Math.round(W * esc), Math.round(VH * esc), false);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(35, W / VH, .5, 80), geo = geometrias();

  sc.environment = entorno; sc.environmentIntensity = .5;
  const lado = NEGRAS ? -1 : 1, sol = new T.DirectionalLight('#fff1da', 2.1); sol.position.set(-5 * lado, 11, 3.5 * lado); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 2, far: 24 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 4; sc.add(sol);
  sc.add(new T.HemisphereLight('#ffffff', '#5b6b50', .35));

  /* El tablero */
  const tex = texturaTablero(); coordenadas(tex, NEGRAS);
  const tapa = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshStandardMaterial({ map: tex, roughness: .5 })); tapa.rotation.x = -Math.PI / 2; tapa.receiveShadow = true; sc.add(tapa);
  const madera = new T.Mesh(new T.BoxGeometry(9.16, .42, 9.16), new T.MeshStandardMaterial({ color: '#3a2b20', roughness: .4 })); madera.position.y = -.22; sc.add(madera);

  /* Casillas iluminadas y aros: unas pocas que se reutilizan en cada fotograma */
  const plano = new T.PlaneGeometry(1, 1), aroG = new T.RingGeometry(.4, .49, 40), luces = [], aros = [];
  const reserva = (lista, geom, n, y) => { for (let i = 0; i < n; i++) { const m = new T.Mesh(geom, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = y + i * .0004; m.visible = false; m.renderOrder = 1; sc.add(m); lista.push(m); } };
  reserva(luces, plano, 24, .006); reserva(aros, aroG, 16, .02);
  let nl = 0, na = 0;
  const luz = (s, c, a) => { const m = luces[nl++]; if (!m) return; m.visible = a > .01; m.position.x = X(s); m.position.z = Z(s); m.material.color.set(c); m.material.opacity = a; };
  const aro = (s, c, a, k) => { const m = aros[na++]; if (!m) return; m.visible = a > .01; m.position.x = X(s); m.position.z = Z(s); m.scale.setScalar(k); m.material.color.set(c); m.material.opacity = a; };

  /* Chispas de las capturas y confeti del mate */
  const chispas = Array.from({ length: 60 }, () => { const m = new T.Mesh(new T.BoxGeometry(.09, .09, .02), new T.MeshBasicMaterial({ transparent: true, toneMapped: false })); m.visible = false; sc.add(m); return m; });

  /* Prepara cada escena: sus piezas con el recorrido de cada una, y sus flechas */
  const BLANCO = new T.Color('#f6e6c4'), NEGRO = new T.Color('#33302f'), SOMBRA = new T.Color('#565a60');
  function modelo(tipo, color) {
    const m = new T.MeshStandardMaterial({ color: color === 'w' ? BLANCO : NEGRO, roughness: color === 'w' ? .34 : .28, metalness: color === 'w' ? 0 : .12, transparent: false });
    const gr = new T.Group(); geo[tipo].forEach((x, i) => { const me = new T.Mesh(x, tipo === 'N' && i > 1 ? new T.MeshStandardMaterial({ color: color === 'w' ? '#3a2f22' : '#d8cbb0', roughness: .3 }) : m); me.castShadow = true; me.receiveShadow = true; gr.add(me); });
    // el caballo, algo de lado, para que se reconozca el perfil desde la cámara
    if (tipo === 'N') gr.rotation.y = (color === 'w' ? 0 : Math.PI) + (color === 'w' ? .62 : .62);
    gr.userData.mat = m; return gr;
  }
  const flechaMat = {};
  function crearFlecha(f, gp, ocup, S) {
    const c = COL[f.c] || COL.o, mat = flechaMat[f.c] || (flechaMat[f.c] = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .45, roughness: .5, envMapIntensity: .2 }));
    const h = s => ocup[s] ? ALTO[ocup[s][1]] : 0, a = new T.Vector3(X(f.de), Math.max(.18, h(f.de) * .72), Z(f.de)), b = new T.Vector3(X(f.a), h(f.a) ? h(f.a) + .06 : .1, Z(f.a)), d = Math.hypot(a.x - b.x, a.z - b.z);
    const cv = new T.QuadraticBezierCurve3(a, new T.Vector3((a.x + b.x) / 2, Math.max(a.y, b.y) + .3 + d * .15, (a.z + b.z) / 2), b);
    const tubo = new T.Mesh(new T.TubeGeometry(cv, 48, .075, 10), mat), punta = new T.Mesh(new T.ConeGeometry(.21, .44, 24), mat); tubo.castShadow = punta.castShadow = true;
    tubo.visible = punta.visible = false; S.grupo.add(tubo, punta); return Object.defineProperties({ tubo, punta, cv, n: tubo.geometry.index.count, de: f.de, a: f.a, c: f.c }, { t: { get: () => f.t }, fin: { get: () => gp.t + gp.dur } });
  }
  const ESC = C.escenas.map(e => {
    const S = { e, grupo: new T.Group(), piezas: [], flechas: [] }, en = {}; S.grupo.visible = false; sc.add(S.grupo);
    const ini = leerFen(e.fen), prev = e.i && C.escenas[e.i - 1].fin; S.cae = prev !== e.fen.split(' ')[0];
    for (const s in ini) { const m = modelo(ini[s][1], ini[s][0]); S.grupo.add(m); en[s] = { s, tipo: ini[s][1], color: ini[s][0], m, kf: [], get muere() { return this.muerte ? this.muerte.t + DUR_MOV * .8 : 0; }, cor: null }; S.piezas.push(en[s]); }
    // las jugadas y las flechas, por orden de tiempo, para saber qué hay en cada casilla cuando sale cada flecha
    const cosas = []; for (const gp of e.golpes) { gp.movs.forEach(m => cosas.push({ t: m.t, m })); gp.flechas.forEach(f => cosas.push({ t: f.t + 1e-4, f, gp })); }
    cosas.sort((a, b) => a.t - b.t);
    for (const { m, f, gp } of cosas) {
      if (f) { const oc = {}; for (const s in en) oc[s] = en[s].color + en[s].tipo; S.flechas.push(crearFlecha(f, gp, oc, S)); continue; }
      const de = m.u.slice(0, 2), a = m.u.slice(2, 4), p = en[de]; let v = en[a], donde = a;
      if (p.tipo === 'P' && de[0] !== a[0] && !v) { donde = a[0] + de[1]; v = en[donde]; }
      if (v) { v.muerte = m; v.dir = [X(a) - X(de), Z(a) - Z(de)]; delete en[donde]; m.come = donde; }
      p.kf.push({ get t() { return m.t; }, de, a }); delete en[de]; en[a] = p;
      if (p.tipo === 'K' && Math.abs(col(de) - col(a)) === 2) { const r = a[0] === 'g' ? ['h', 'f'] : ['a', 'd'], tr = en[r[0] + a[1]]; tr.kf.push({ get t() { return m.t + .22; }, de: r[0] + a[1], a: r[1] + a[1] }); delete en[r[0] + a[1]]; en[r[1] + a[1]] = tr; }
      if (m.u[4]) { const q = modelo(m.u[4].toUpperCase(), p.color); S.grupo.add(q); p.cor = { get t() { return m.t + DUR_MOV; }, m: q }; }
    }
    S.rey = lado => S.piezas.find(p => p.tipo === 'K' && p.color === lado);
    S.movs = e.golpes.flatMap(x => x.movs);
    // la pieza involucrada en cada momento se ve entera; el resto se apaga un poco
    for (const gp of e.golpes) gp.foco = new Set([...(gp.flechas.flatMap(f => [f.de, f.a])), ...gp.marcas.map(m => m.s), ...gp.etiquetas.map(x => x.s), ...gp.movs.map(m => m.u.slice(2, 4)), ...(gp.mira || [])]);
    return S;
  });

  /* La cámara de cada golpe: general, cerca de lo que se explica, o desde arriba */
  const CAMS = []; let ng = 0;
  for (const S of ESC) for (const gp of S.e.golpes) {
    const ss = [...gp.foco], modo = gp.cam || 'medio', k = { general: 0, medio: .42, cerca: .78, arriba: .15 }[modo], n = ss.length || 1;
    const cx = ss.reduce((a, s) => a + X(s), 0) / n, cz = ss.reduce((a, s) => a + Z(s), 0) / n, radio = Math.max(1.2, ...ss.map(s => Math.hypot(X(s) - cx, Z(s) - cz)));
    const lleno = 19.2, d = ss.length ? mezcla(lleno, Math.max(9.5, 6.5 + radio * 2.6), k) : lleno;
    CAMS.push({ get t() { return gp.t; }, x: cx * k, z: Math.max(-2.1, Math.min(2.1, cz * k)) + .75 * lado, d: Math.min(lleno, d), el: modo === 'arriba' ? 76 : modo === 'cerca' ? 53 : 60, az: (ng++ % 2 ? 1 : -1) * (modo === 'cerca' ? 12 : 6) });
  }
  const v3 = new T.Vector3();
  function camara(t, S, tiembla) {
    let i = 0; while (i + 1 < CAMS.length && CAMS[i + 1].t <= t) i++;
    const b = CAMS[i], a = CAMS[Math.max(0, i - 1)], k = ease((t - b.t) / 1.05), c = {}; for (const q of ['x', 'z', 'd', 'el', 'az']) c[q] = mezcla(a[q], b[q], k);
    const lt = t - S.e.t; let giro = 0; if (S.cae) { const x = 1 - ease(lt / 1.1); giro = x * (S.e.i ? 38 : 70); c.d += x * 4; c.el += x * 8; }
    c.d *= 1 - .035 * lim((t - b.t) / 6);                  // acercamiento lento: el plano nunca está quieto del todo
    const az = (c.az + giro + Math.sin(t * .45) * 2.2) * Math.PI / 180 + (NEGRAS ? Math.PI : 0), el = Math.min(80, c.el) * Math.PI / 180;
    const sx = tiembla * Math.sin(t * 71) * .12, sy = tiembla * Math.cos(t * 83) * .12;
    cam.position.set(c.x + Math.sin(az) * Math.cos(el) * c.d + sx, Math.sin(el) * c.d + sy, c.z + Math.cos(az) * Math.cos(el) * c.d); cam.lookAt(c.x + sx, .1 + sy, c.z); cam.updateMatrixWorld();
  }
  const enPantalla = (s, y) => { v3.set(X(s), y, Z(s)).project(cam); return [(v3.x + 1) / 2 * W, VY + (1 - v3.y) / 2 * VH]; };

  /* ───── Lo que va en 2D encima ───── */
  const caja = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const fuente = (n, peso) => { g.font = `${peso || 800} ${n}px ${LETRA}`; };
  function lineas(s, ancho) { const out = []; let l = ''; for (const w of s.split(' ')) { const x = l ? l + ' ' + w : w; if (g.measureText(x).width > ancho && l) { out.push(l); l = w; } else l = x; } if (l) out.push(l); return out; }
  function escala(cx, cy, k, f) { g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); f(); g.restore(); }
  function ojo(x, y, r, c) { g.save(); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = r * .22; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y - r * 1.15, x + r, y); g.quadraticCurveTo(x, y + r * 1.15, x - r, y); g.stroke(); g.beginPath(); g.arc(x, y, r * .34, 0, 7); g.fill(); g.restore(); }

  // Rótulo pegado a una casilla, con su pico; si pisa a otro, sube
  function etiqueta(x, puestos, t, ocup) {
    const k = rebote((t - x.t) / .35); if (k <= 0) return; const p = ocup[x.s], [px, py] = enPantalla(x.s, p ? ALTO[p] + .12 : .15), c = COL[x.c] || COL.o;
    fuente(42); const w = g.measureText(x.txt).width + 48, h = 70; let bx = Math.max(16, Math.min(W - 16 - w, px - w / 2)), by = Math.max(VY + 6, py - h - 34);
    for (let n = 0; n < 4; n++) for (const q of puestos) if (bx < q[0] + q[2] && bx + w > q[0] && by < q[1] + h + 8 && by + h + 8 > q[1]) by = q[1] - h - 12;
    puestos.push([bx, by, w]);
    escala(px, py, k, () => { g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = c; caja(bx, by, w, h, 18); g.fill(); const qx = Math.max(bx + 34, Math.min(bx + w - 34, px)); g.beginPath(); g.moveTo(qx - 18, by + h - 2); g.lineTo(px, Math.max(by + h + 10, py - 4)); g.lineTo(qx + 18, by + h - 2); g.fill(); g.restore();
      g.fillStyle = x.c === 'r' ? '#fff' : '#14160f'; g.textAlign = 'center'; fuente(42); g.fillText(x.txt, bx + w / 2, by + 50); g.textAlign = 'left'; });
  }
  // La insignia de la jugada, como en chess.com: !! ! ? ??
  function insignia(m, t) {
    const k = rebote((t - m.t - DUR_MOV) / .3); if (k <= 0) return; const [px, py] = enPantalla(m.u.slice(2, 4), 1.05), c = { '!!': '#1fc7b6', '!': '#5c9be0', '?!': '#f2b632', '?': '#ff8b3d', '??': '#fa3b30' }[m.nota] || '#8fdc3f', x = px + 62, y = py - 8;
    escala(x, y, k, () => { g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.fillStyle = c; g.beginPath(); g.arc(x, y, 44, 0, 7); g.fill(); g.restore(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 44, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; fuente(52, 900); g.fillText(m.nota, x, y + 19); g.textAlign = 'left'; });
  }
  // Subtítulos: grupos cortos, la palabra que suena en amarillo
  function subtitulos(gp, t) {
    const gr = gp.grupos; let i = -1; for (let j = 0; j < gr.length; j++) if (t >= gr[j][0].t - .05) i = j; if (i < 0 || t > gp.t + gp.dur) return;
    const ws = gr[i]; fuente(68, 900); const esp = g.measureText(' ').width, fila = [[]]; let an = 0;
    for (const w of ws) { const l = g.measureText(w.x).width; if (an + l > 960 && fila[fila.length - 1].length) { fila.push([]); an = 0; } fila[fila.length - 1].push([w, l]); an += l + esp; }
    const y0 = 1574 - (fila.length - 1) * 40, k = .86 + .14 * rebote((t - ws[0].t + .05) / .18);
    escala(W / 2, 1550, k, () => { g.lineJoin = 'round'; fila.forEach((f, r) => { let x = (W - f.reduce((a, q) => a + q[1] + esp, -esp)) / 2; const y = y0 + r * 82;
      for (const [w, l] of f) { const suena = t >= w.t && t < w.f; g.strokeStyle = 'rgba(0,0,0,.92)'; g.lineWidth = 15; g.strokeText(w.x, x, y); g.fillStyle = suena ? '#ffe14a' : '#fff'; g.fillText(w.x, x, y); x += l + esp; } }); });
  }
  function fondo(t) {
    const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#1b2230'); d.addColorStop(.45, '#26384a'); d.addColorStop(.75, '#1a2432'); d.addColorStop(1, '#0e131c'); g.fillStyle = d; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const x = (azar(i) * W + Math.sin(t * .14 + i) * 90), y = azar(i + 20) * 1500 + Math.cos(t * .11 + i * 2) * 60, r = 120 + azar(i + 40) * 190, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, i % 3 ? 'rgba(120,190,255,.07)' : 'rgba(150,220,90,.08)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }
  function cabecera(S, t) {
    const e = S.e, n = ESC.length, w = (W - 60 - (n - 1) * 8) / n; for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255,255,255,.22)'; caja(30 + i * (w + 8), 34, w, 9, 5); g.fill(); const k = lim((t - ESC[i].e.t) / ESC[i].e.dur); if (k > 0) { g.fillStyle = '#fff'; caja(30 + i * (w + 8), 34, Math.max(9, w * k), 9, 5); g.fill(); } }
    fuente(28, 700); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('♞ Profesor Araña', 32, 86); g.textAlign = 'right'; g.fillText(C.titulo, W - 32, 86); g.textAlign = 'left';
    const lt = t - e.t, k = rebote(lt / .4), c = TONO[e.tono] || TONO['']; let y = 116;
    escala(W / 2, 200, Math.max(.01, k), () => {
      if (e.truco) { fuente(38, 900); const an = g.measureText(e.truco).width + 48; g.fillStyle = c; caja((W - an) / 2, y, an, 58, 29); g.fill(); g.fillStyle = e.tono === 'r' ? '#fff' : '#14160f'; g.textAlign = 'center'; g.fillText(e.truco, W / 2, y + 43); y += 70; }
      let tam = 76; fuente(tam, 900); while (g.measureText(e.titulo).width > W - 70 && tam > 54) fuente(tam -= 2, 900);
      g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 12; g.fillStyle = '#fff'; lineas(e.titulo, W - 60).slice(0, 2).forEach((l, i) => { g.strokeText(l, W / 2, y + tam * .9 + i * tam * 1.04); g.fillText(l, W / 2, y + tam * .9 + i * tam * 1.04); }); g.textAlign = 'left'; });
  }
  function fijate(e, t) {
    if (!e.fijate) return; const lt = t - e.t - .5, k = ease(lt / .4); if (k <= 0) return; const y = 1684 + (1 - k) * 260, c = TONO[e.tono] || TONO[''];
    fuente(46, 700); const ls = lineas(e.fijate, W - 60 - 84 - 150).slice(0, 2); g.fillStyle = 'rgba(8,12,18,.82)'; caja(30, y, W - 60, 172, 28); g.fill(); g.fillStyle = c; caja(30, y, 14, 172, 7); g.fill();
    ojo(112, y + 72, 40, c); fuente(27, 900); g.textAlign = 'center'; g.fillStyle = c; g.fillText('FÍJATE', 112, y + 142); g.textAlign = 'left';
    g.fillStyle = '#fff'; fuente(46, 700); ls.forEach((l, i) => g.fillText(l, 196, y + (ls.length > 1 ? 74 : 102) + i * 58));
  }
  const cabe = (s, n, peso) => { do fuente(n, peso); while (g.measureText(s).width > W - 340 && --n > 24); };
  function lista(gp, t) {   // la chuleta del final: las ideas, una a una, tapando el tablero a medias
    const L = gp.lista; if (!L) return; const k0 = ease((t - gp.t) / .4); g.fillStyle = `rgba(10,14,20,${.72 * k0})`; g.fillRect(0, 0, W, H);
    const alto = 170, y0 = VY + (VH - L.length * (alto + 26)) / 2; L.forEach((x, i) => { const k = rebote((t - x.t) / .4); if (k <= 0) return; const y = y0 + i * (alto + 26);
      escala(W / 2, y + alto / 2, k, () => { g.fillStyle = '#fff'; caja(70, y, W - 140, alto, 30); g.fill(); g.fillStyle = COL.g; g.beginPath(); g.arc(160, y + alto / 2, 52, 0, 7); g.fill(); g.fillStyle = '#14160f'; g.textAlign = 'center'; fuente(60, 900); g.fillText(i + 1, 160, y + alto / 2 + 21); g.textAlign = 'left'; g.fillStyle = '#161a22'; cabe(x.txt, 56, 900); g.fillText(x.txt, 240, y + (x.sub ? 78 : 104)); if (x.sub) { cabe(x.sub, 38, 600); g.fillStyle = '#4c5563'; g.fillText(x.sub, 240, y + 130); } }); });
  }
  function pausa(gp, t) {
    if (!gp.pausa) return; const q = t - (gp.t + gp.dur - gp.pausa); if (q < 0) return; const quedan = gp.pausa - q, n = Math.ceil(quedan), f = quedan - Math.floor(quedan) || 1, cx = W / 2, cy = 1545;
    g.lineWidth = 16; g.strokeStyle = 'rgba(0,0,0,.55)'; g.fillStyle = 'rgba(8,12,18,.85)'; g.beginPath(); g.arc(cx, cy, 92, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#ffd83d'; g.beginPath(); g.arc(cx, cy, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * quedan / gp.pausa); g.stroke();
    escala(cx, cy, 1 + .25 * f * f * f, () => { g.fillStyle = '#fff'; g.textAlign = 'center'; fuente(104, 900); g.fillText(n, cx, cy + 37); g.textAlign = 'left'; });
  }
  function mate(m, t, malo) {
    const lt = t - m.t - DUR_MOV; if (lt < 0 || lt > 2.6) return; const k = rebote(lt / .35), a = 1 - ease((lt - 2.2) / .4); g.save(); g.globalAlpha = a; g.translate(W / 2, VY + 170); g.rotate(-.05); g.scale(k, k); g.textAlign = 'center'; fuente(132, 900); g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#141414'; g.strokeText('¡JAQUE MATE!', 0, 0); g.fillStyle = malo ? '#ff5b52' : '#ffe14a'; g.fillText('¡JAQUE MATE!', 0, 0); g.restore();
  }

  let sombraKey = '';
  function draw(t) {
    t = Math.max(0, Math.min(t, C.duracion - .001)); const S = ESC.find(q => t < q.e.t + q.e.dur) || ESC[ESC.length - 1], e = S.e, lt = t - e.t;
    const gp = e.golpes.find(q => t < q.t + q.dur) || e.golpes[e.golpes.length - 1];
    for (const q of ESC) q.grupo.visible = q === S;
    nl = na = 0; const hechas = S.movs.filter(m => t >= m.t), ultima = hechas[hechas.length - 1];
    let tiembla = 0; if (ultima && ultima.come) tiembla = .35 * (1 - lim((t - ultima.t - DUR_MOV * .8) / .3)) * (t > ultima.t + DUR_MOV * .8); if (ultima && ultima.mate && t > ultima.t + DUR_MOV) tiembla = 1.2 * (1 - lim((t - ultima.t - DUR_MOV) / .5));
    camara(t, S, tiembla);

    /* Piezas */
    const ini = gp.flechas.concat(gp.marcas, gp.etiquetas).reduce((a, x) => Math.min(a, x.t), Infinity), apaga = gp.apaga === false || !gp.foco.size ? 0 : .62 * ease((t - ini) / .4);
    const ocup = {}; let quieto = lt > 1.4;
    S.piezas.forEach((p, i) => {
      let s = p.s, x = X(s), z = Z(s), y = 0, vivo = true, esc3 = 1, rot = 0;
      for (const k of p.kf) if (t >= k.t) { const q = ease((t - k.t) / DUR_MOV), d = Math.hypot(X(k.a) - X(k.de), Z(k.a) - Z(k.de)); x = mezcla(X(k.de), X(k.a), q); z = mezcla(Z(k.de), Z(k.a), q); y = Math.sin(q * Math.PI) * (p.tipo === 'N' ? 1.5 : .35 + d * .1); s = k.a; if (q < 1) quieto = false; }
      if (S.cae) { const q = lim((lt - .05 - .35 * ((col(p.s) + fil(p.s)) / 14)) / DUR_CAE); y += (1 - (q < 1 ? q * q : 1)) * 7; if (q >= 1) y += Math.abs(Math.sin(lim((lt - .05 - .35 * ((col(p.s) + fil(p.s)) / 14) - DUR_CAE) / .22) * Math.PI)) * .12; }
      if (p.muere && t >= p.muere) { const q = (t - p.muere) / .55; quieto = false; if (q >= 1) vivo = false; else { const n = Math.hypot(...p.dir) || 1; x += p.dir[0] / n * q * 2.2; z += p.dir[1] / n * q * 2.2; y += 3 * q - 1.5 * q * q; rot = q * 5; esc3 = 1 - q * q; } }
      else if (vivo) ocup[s] = p.tipo;
      const m = p.cor && t >= p.cor.t ? p.cor.m : p.m; if (p.cor) { p.m.visible = p.cor.m.visible = false; if (t >= p.cor.t) ocup[s] = 'Q'; }
      m.visible = vivo; if (!vivo) return; m.position.set(x, y, z); m.scale.setScalar(esc3); m.rotation.z = rot;
      const fuera = !gp.foco.has(s), mat = m.userData.mat, b = p.color === 'w' ? BLANCO : NEGRO; mat.color.copy(b); if (apaga && fuera) mat.color.lerp(SOMBRA, p.color === 'w' ? apaga : apaga * .35);
      mat.emissive.set(0); if (apaga && !fuera && p.color === 'b') { mat.emissive.set('#2a2622'); mat.emissiveIntensity = apaga; }
    });

    /* Casillas */
    const um = ultima ? ultima.u : e.ult; if (um && !(S.cae && lt < .6)) { luz(um.slice(0, 2), '#f5f03c', .42); luz(um.slice(2, 4), '#f5f03c', ultima ? .6 * lim((t - ultima.t) / DUR_MOV) : .42); }
    if (ultima && ultima.jaque && t > ultima.t + DUR_MOV * .9) { const r = S.rey(ultima.lado === 'w' ? 'b' : 'w'); let s = r.s; for (const k of r.kf) if (t >= k.t) s = k.a; const f = t - ultima.t - DUR_MOV * .9; luz(s, '#ff2020', .55 + .25 * Math.sin(f * 7)); aro(s, '#ff3030', 1 - (f * 1.1 % 1), 1 + (f * 1.1 % 1) * 1.1); }
    for (const m of gp.marcas) { const k = ease((t - m.t) / .3); if (k > 0) { const f = t - m.t, c = COL[m.c] || COL.o; luz(m.s, c, k * (.62 + .14 * Math.sin(f * 5))); aro(m.s, c, k * (1 - f * .9 % 1), 1 + (f * .9 % 1) * .6); } }
    for (let i = nl; i < luces.length; i++) luces[i].visible = false; for (let i = na; i < aros.length; i++) aros[i].visible = false;

    /* Flechas: crecen desde la pieza hasta la casilla */
    for (const f of S.flechas) { const k = ease((t - f.t) / .45), ver = k > .02 && t < f.fin; f.tubo.visible = f.punta.visible = ver; if (!ver) continue; if (k < 1) quieto = false;
      const L = f.cv.getLength(), cab = Math.min(.42, .4 / L), u = Math.max(.03, k * (1 - cab)); f.tubo.geometry.setDrawRange(0, Math.floor(f.n * u / 60) * 60); const p0 = f.cv.getPointAt(u), dir = f.cv.getPointAt(Math.min(1, u + cab)).sub(p0).normalize(); f.punta.position.copy(p0).addScaledVector(dir, .17); f.punta.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); }

    /* Chispas y confeti */
    chispas.forEach(c => { c.visible = false; }); if (ultima && (ultima.come || ultima.mate)) { const es = ultima.mate && e.tono !== 'r', t1 = ultima.t + DUR_MOV * (ultima.mate ? 1 : .8), f = t - t1, dur = es ? 2.2 : .6; if (f > 0 && f < dur) { const s = ultima.u.slice(2, 4), n = es ? 60 : 16; for (let i = 0; i < n; i++) { const c = chispas[i], a = azar(i) * 6.28, v = es ? 1.5 + azar(i + 99) * 4 : 1.2 + azar(i + 99) * 2, vy = es ? 6 + azar(i + 50) * 4 : 2 + azar(i + 50) * 3; c.visible = true; c.position.set(X(s) + Math.cos(a) * v * f, .5 + vy * f - 5 * f * f, Z(s) + Math.sin(a) * v * f); c.rotation.set(f * 7 + i, f * 5 + i, 0); c.material.color.set(es ? ['#ffe14a', '#8fdc3f', '#38c6ff', '#ff5a7a', '#ffffff'][i % 5] : '#ffe9a8'); c.material.opacity = 1 - ease((f - dur * .6) / (dur * .4)); if (c.position.y < 0) c.visible = false; } } }

    /* Las sombras solo se rehacen si algo se ha movido */
    const key = e.i + '|' + hechas.length + '|' + S.flechas.filter(f => f.tubo.visible).length; if (!quieto || key !== sombraKey) gl.shadowMap.needsUpdate = true; sombraKey = quieto ? key : '';
    gl.render(sc, cam); if (anterior) { anterior(); anterior = null; }

    g.save(); g.setTransform(esc, 0, 0, esc, 0, 0); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; fondo(t); g.drawImage(gl.domElement, 0, VY, W, VH);
    const v0 = g.createLinearGradient(0, VY - 2, 0, VY + 110); v0.addColorStop(0, 'rgba(29,40,54,1)'); v0.addColorStop(1, 'rgba(29,40,54,0)'); g.fillStyle = v0; g.fillRect(0, VY - 2, W, 112);
    const fin = VY + VH, v1 = g.createLinearGradient(0, fin - 170, 0, fin - 6); v1.addColorStop(0, 'rgba(18,25,36,0)'); v1.addColorStop(1, 'rgba(18,25,36,1)'); g.fillStyle = v1; g.fillRect(0, fin - 170, W, 170); const v2 = g.createLinearGradient(0, fin, 0, H); v2.addColorStop(0, 'rgba(18,25,36,1)'); v2.addColorStop(1, 'rgba(14,19,28,1)'); g.fillStyle = v2; g.fillRect(0, fin - 6, W, H - fin + 6);
    if (e.tono === 'r' && ultima && (ultima.nota === '??' || ultima.nota === '?')) { const f = 1 - lim((t - ultima.t - DUR_MOV) / .8); if (f < 1 && f > 0) { g.fillStyle = `rgba(255,30,30,${.22 * f})`; g.fillRect(0, 0, W, H); } }
    const puestos = []; for (const x of gp.etiquetas) if (t >= x.t) etiqueta(x, puestos, t, ocup);
    if (ultima && ultima.nota && t < ultima.t + 3.2) insignia(ultima, t);
    if (ultima && ultima.mate) mate(ultima, t, e.tono === 'r'); else if (ultima && ultima.jaque && t > ultima.t + DUR_MOV && t < ultima.t + DUR_MOV + 1.3) { const f = t - ultima.t - DUR_MOV; escala(W / 2, VY + 150, rebote(f / .3), () => { g.globalAlpha = 1 - ease((f - 1) / .3); fuente(104, 900); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = '#141414'; g.strokeText('¡JAQUE!', W / 2, VY + 185); g.fillStyle = '#ff5b52'; g.fillText('¡JAQUE!', W / 2, VY + 185); g.globalAlpha = 1; g.textAlign = 'left'; }); }
    lista(gp, t); cabecera(S, t); fijate(e, t); pausa(gp, t); if (!(gp.pausa && t > gp.t + gp.dur - gp.pausa)) subtitulos(gp, t);
    if (S.cae && e.i && lt < .22) { g.fillStyle = `rgba(255,255,255,${.6 * (1 - lt / .22)})`; g.fillRect(0, 0, W, H); }
    g.restore(); return e;
  }
  return { draw, get TOTAL() { return C.duracion; }, escenas: C.escenas, listo: () => true, cerrar: () => { if (anterior) { anterior(); anterior = null; } if (ANTES) ANTES(); ANTES = () => { sc.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); tex.dispose(); sol.dispose(); }; } };
}
