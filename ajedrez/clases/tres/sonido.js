/* El sonido de las clases en 3D: la voz delante, efectos cortos en cada jugada y una música suave de fondo que baja cuando habla.
   Todo se genera aquí (no hay archivos de nadie). */
(function (root) {
'use strict';
const NODE = typeof module !== 'undefined' && module.exports, fs = NODE && require('fs'), path = NODE && require('path'), { execFileSync } = NODE ? require('child_process') : {};
const SR = 44100, PI2 = Math.PI * 2; let sem = 7; const ruido = () => { sem = (sem * 16807) % 2147483647; return sem / 1073741823.5 - 1; };
const nota = m => 440 * 2 ** ((m - 69) / 12);
function hacerSon(d, f) { const a = new Float32Array(Math.round(d * SR)); for (let i = 0; i < a.length; i++) a[i] = f(i / SR, i); return a; }
const campana = (ns, d, v) => hacerSon(d, t => ns.reduce((s, [m, r]) => { const q = t - r; return q < 0 ? s : s + (Math.sin(PI2 * nota(m) * q) + .3 * Math.sin(PI2 * nota(m) * 2 * q)) * Math.exp(-q * 7) * Math.min(1, q * 300); }, 0) * v);
function golpe(f, v, brillo) { let lp = 0; return hacerSon(.16, t => { lp += (ruido() - lp) * brillo; return (Math.sin(PI2 * f * t) * Math.exp(-t * 42) * .8 + Math.sin(PI2 * f * 2.7 * t) * Math.exp(-t * 70) * .35 + lp * Math.exp(-t * 110) * 1.1) * v; }); }
let EF = null;
const efectos = () => EF || (EF = {
  pieza: golpe(230, .5, .35), captura: (() => { const a = golpe(190, .62, .6), b = golpe(330, .4, .7), o = new Float32Array(Math.round(.24 * SR)); a.forEach((x, i) => { o[i] += x; }); b.forEach((x, i) => { o[i + Math.round(.055 * SR)] += x; }); return o; })(),
  jaque: (() => { const a = golpe(230, .5, .4), b = campana([[76, 0], [83, .07]], .5, .16); a.forEach((x, i) => { b[i] += x; }); return b; })(),
  mate: (() => { const b = campana([[72, 0], [76, .09], [79, .18], [84, .27], [88, .38]], 1.5, .17), a = golpe(120, .9, .5); a.forEach((x, i) => { b[i] += x; }); return b; })(),
  bien: campana([[79, 0], [86, .08]], .6, .11), mal: hacerSon(.5, t => Math.sin(PI2 * (170 - 90 * t) * t) * Math.exp(-t * 6) * .36 * Math.min(1, t * 200)),
  senal: campana([[88, 0]], .25, .05), tic: golpe(900, .22, .8), cambio: (() => { let lp = 0; return hacerSon(.45, t => { const e = Math.sin(Math.PI * Math.min(1, t / .45)); lp += (ruido() - lp) * (.03 + .22 * e); return lp * e * e * .38; }); })()
});
function musica(total) {   // 84 pulsos por minuto: acordes suaves, bajo, bombo y platillo flojos
  const N = Math.round(total * SR), o = new Float32Array(N), p = 60 / 84, compas = p * 4, AC = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 59, 64], [55, 59, 62, 67]];
  const suma = (t0, s) => { const i0 = Math.round(t0 * SR); for (let i = 0; i < s.length && i0 + i < N; i++) if (i0 + i >= 0) o[i0 + i] += s[i]; };
  const bombo = hacerSon(.3, t => Math.sin(PI2 * (48 * t + 5 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 13) * .55), plat = hacerSon(.05, t => ruido() * Math.exp(-t * 90) * .07);
  const caja = hacerSon(.16, t => (ruido() * .16 + Math.sin(PI2 * 190 * t) * .12) * Math.exp(-t * 26));
  const cuerdas = AC.map(a => hacerSon(compas + .5, t => a.reduce((s, m) => s + Math.sin(PI2 * nota(m) * t + .5 * Math.sin(PI2 * 4.6 * t)) + .25 * Math.sin(PI2 * nota(m + 12) * t), 0) * .04 * Math.min(1, t * 5) * Math.min(1, (compas + .5 - t) * 2)));
  const bajos = AC.map(a => hacerSon(p * 1.6, t => Math.sin(PI2 * nota(a[0] - 12) * t) * .26 * Math.exp(-t * 2.2) * Math.min(1, t * 90)));
  const arp = AC.map(a => a.map(m => hacerSon(.5, t => Math.sin(PI2 * nota(m + 12) * t) * Math.exp(-t * 8) * .07 * Math.min(1, t * 200))));
  for (let c = 0; c * compas < total; c++) { const t = c * compas, k = c % 4; suma(t, cuerdas[k]); suma(t, bajos[k]); suma(t + p * 2.5, bajos[k]); suma(t, bombo); suma(t + p * 2.5, bombo); suma(t + p, caja); suma(t + p * 3, caja); for (let i = 0; i < 8; i++) { suma(t + p * i / 2, plat); suma(t + p * i / 2, arp[k][[0, 2, 1, 3, 2, 3, 1, 2][i]]); } }
  for (let i = 0; i < N; i++) o[i] *= Math.min(1, i / SR, (N - i) / SR / 1.5); return o;
}
function wav(f, a) { const b = Buffer.alloc(44 + a.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + a.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(a.length * 2, 40); for (let i = 0; i < a.length; i++) b.writeInt16LE(Math.max(-1, Math.min(1, a[i])) * 32767, 44 + i * 2); fs.writeFileSync(f, b); }
function leer(f) { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'], { maxBuffer: 1 << 28 }), a = new Float32Array(b.length >> 1); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; }
function mezclar({ audios, sonidos, total, tmp, salida, musica: con }) {
  const N = Math.round(total * SR), voz = new Float32Array(N), fx = new Float32Array(N), pon = (o, t, s) => { const i0 = Math.round(t * SR); for (let i = 0; i < s.length && i0 + i < N; i++) o[i0 + i] += s[i]; };
  for (const a of audios) pon(voz, a.t, leer(a.archivo)); for (const s of sonidos) pon(fx, s.t, efectos()[s.k]);
  const F = n => path.join(tmp, n + '.wav'); wav(F('voz'), voz); wav(F('fx'), fx); wav(F('mus'), con ? musica(total) : new Float32Array(N));
  // la voz, algo más clara y pareja; la música baja sola mientras habla
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', F('voz'), '-i', F('fx'), '-i', F('mus'), '-filter_complex',
    '[0]highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=2.5,asplit[v][k];[2]volume=0.42[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=450[m];[1]volume=0.75[f];[v][f][m]amix=inputs=3:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=44100[o]',
    '-map', '[o]', '-ac', '1', '-c:a', 'aac', '-b:a', '72k', '-t', String(total), salida]);
}
/* Lo mismo para el navegador, sin ffmpeg: voces [{t, pcm, sr}] → una sola pista de 44100 Hz */
function mezclarPCM({ voces, sonidos, total, musica: con }) {
  const N = Math.round(total * SR), o = new Float32Array(N), habla = new Uint8Array(Math.ceil(total * 20) + 2);
  for (const v of voces) {
    const i0 = Math.round(v.t * SR), k = v.sr / SR, n = Math.floor(v.pcm.length / k); let pico = .01; for (const x of v.pcm) pico = Math.max(pico, Math.abs(x)); const g = .82 / pico;
    for (let i = 0; i < n && i0 + i < N; i++) { const x = i * k, a = Math.floor(x), b = v.pcm[a] || 0; o[i0 + i] += (b + ((v.pcm[a + 1] || 0) - b) * (x - a)) * g; }
    for (let q = Math.floor(v.t * 20); q <= (v.t + n / SR) * 20 && q < habla.length; q++) habla[q] = 1;
  }
  for (const s of sonidos) { const e = efectos()[s.k], i0 = Math.round(s.t * SR); for (let i = 0; i < e.length && i0 + i < N; i++) o[i0 + i] += e[i] * .55; }
  if (con !== false) { const m = musica(total); let g = .3; for (let i = 0; i < N; i++) { g += ((habla[Math.floor(i / SR * 20)] ? .11 : .3) - g) * .00012; o[i] += m[i] * g; } }
  for (let i = 0; i < N; i++) o[i] = Math.tanh(o[i] * 1.05) * .92;
  return { pcm: o, sr: SR };
}
/* Para el reproductor: 4 compases de música que se pueden repetir sin que se note el corte, y los efectos sueltos */
let BUCLE = null;
function bucle() { if (BUCLE) return BUCLE; const n = Math.round(60 / 84 * 16 * SR), m = musica(60 / 84 * 48); return BUCLE = m.slice(n, 2 * n); }
if (NODE) module.exports = { mezclar, mezclarPCM, bucle, efectos }; else root.Sonido3D = { mezclarPCM, bucle, efectos, SR };
})(typeof self !== 'undefined' ? self : this);
