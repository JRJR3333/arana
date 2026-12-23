# Las clases en 3D

- `clase3d.js`: dibuja una clase en 3D (vertical, 1080×1920). `Clase3D(canvas, clase)` devuelve lo mismo que `ClaseAjedrez.Clase` de `../dibujo.js` (`draw(t)`, `TOTAL`, `escenas`, `listo()`), así que vale para verla en directo y para grabarla.
- `guion.js`: comprueba el guion y pone los tiempos; arriba explica cómo se escribe. Lo usan las clases y el profesor.
- `errores.js`: los errores de una partida → guion. Las ideas de cada jugada salen de `../../ideas.js`. `reproductor.js`: el motor de los vídeos (los hechos en el móvil y los publicados); la pantalla es `../../visor.js`. `partida.js`: lo graba desde el ordenador.
- `hacer3d.js`: convierte un guion de `../fuentes/` con `formato: 3` en `NN.json` + `NN.m4a` (y el `.mp4` con `--video`). Se llama desde `../hacer.js`.
- `sonido.js`: los efectos (pieza, captura, jaque, tictac…) y la música de fondo. Son sonidos generados aquí, sin derechos de nadie.
- `three.min.js`: three.js 0.188.0 (MIT, ver `LICENSE-three.txt`), solo con las partes que usa `clase3d.js`. Se hizo con `esbuild --bundle --minify --format=esm` a partir del paquete `three` de npm. No se modifica a mano; si `clase3d.js` necesita otra parte de three.js, hay que volver a hacerlo.
