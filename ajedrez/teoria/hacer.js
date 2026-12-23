// Hace los vídeos de la teoría: node ajedrez/teoria/hacer.js [tema…] [--prueba --fotos 3,12.5 carpeta]
// Sin temas, hace los que faltan. Escribe teoria/<tema>.json y teoria/<tema>.m4a (el dibujo se hace en el aparato, con clases/tres/clase3d.js).
// Usa la misma voz y los mismos sonidos que las clases (ver ../clases/hacer.js: necesita sherpa-onnx y ffmpeg).
'use strict';
const fs = require('fs'), path = require('path'), M = require('../motor.js'), T = require('./temas.js'), { voz, dur } = require('../clases/hacer.js'), { hacer } = require('../clases/tres/hacer3d.js');
(async () => {
  const a = process.argv.slice(2), k = a.findIndex(x => x.startsWith('--')), ids = k < 0 ? a : a.slice(0, k), resto = k < 0 ? [] : a.slice(k);
  for (const t of T.TEMAS) {
    if (!t.escenas || (ids.length ? !ids.includes(t.id) : fs.existsSync(path.join(__dirname, t.id + '.m4a')))) continue;
    const C = await hacer(T.guion(t, M), resto, { voz, dur, carpeta: __dirname }); if (C) console.log(`${t.id}: ${C.duracion} s`);
  }
})().catch(e => { console.error(e.message || e); process.exit(1); });
