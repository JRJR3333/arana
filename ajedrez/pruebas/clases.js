// Prueba de las clases del profesor (0.63.0): node ajedrez/pruebas/clases.js
// Cada fuente tiene jugadas legales y flechas bien escritas, y cada clase del índice tiene su .json, su .m4a y las mismas escenas que su fuente.
'use strict';
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..', 'clases');
const { construir } = require(path.join(D, 'hacer.js')), { tiempos } = require(path.join(D, 'dibujo.js')).ClaseAjedrez;
let fallos = 0; const mal = m => { fallos++; console.log('✗', m); };
const fuentes = fs.readdirSync(path.join(D, 'fuentes')).filter(f => f.endsWith('.js'));
const porN = {};
for (const f of fuentes) { const F = require(path.join(D, 'fuentes', f)); try { porN[F.n] = construir(F); } catch (e) { mal(`${f}: ${e.message}`); } }
const idx = JSON.parse(fs.readFileSync(path.join(D, 'indice.json'), 'utf8'));
for (const c of idx) {
  const nn = String(c.n).padStart(2, '0');
  if (!fs.existsSync(path.join(D, nn + '.m4a'))) mal(`clase ${nn}: falta el audio`);
  const C = JSON.parse(fs.readFileSync(path.join(D, nn + '.json'), 'utf8'));
  if (!porN[c.n]) mal(`clase ${nn}: falta su fuente`); else if (JSON.stringify(porN[c.n].map(e => e.moves)) !== JSON.stringify(C.escenas.map(e => e.moves))) mal(`clase ${nn}: el .json no coincide con su fuente (vuelva a ejecutar hacer.js)`);
  if (C.escenas.some(e => !(e.vozDur > 0))) mal(`clase ${nn}: alguna escena no tiene voz`);
  const T = tiempos(C); if (Math.abs(T - C.duracion) > .2) mal(`clase ${nn}: dura ${T} y el índice dice ${C.duracion}`);
}
console.log(fallos ? `${fallos} fallos` : `Clases bien: ${idx.length} en el índice, ${fuentes.length} fuentes.`); process.exit(fallos ? 1 : 0);
