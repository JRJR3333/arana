// Clase 4 (aperturas), en 3D: la Escocesa entera, a lo ancho. Cómo se escribe un guion: ../tres/guion.js.
// Juan (2026-12-23): las clases de aperturas van «más horizontales»: cómo se llega, objetivo clave, formas de jugarla,
// respuestas del rival, comparación, trucos, qué estudiar y qué ideas valen en otras partidas. Poca profundidad en cada rama.
// «Lo que más te juegan» sale de sus partidas con blancas en chess.com hasta el 2026-12-22 (147 con 4.Cxd4):
// 4...Cxd4 66 (54 % de puntos) · 4...Ac5 24 (60 %) · 4...Df6 17 (35 %) · 4...Cf6 14 (50 %) · 4...d6 11 (59 %). Gambito 4.Ac4: 113 (55 %).
// Stockfish del repo (profundidad 15-16, desde las blancas): 4.Cxd4 +0,3 · 4.Ac4 0,0 · 4.c3 0,0 · 4...Cxd4 5.Dxd4 +0,7 · 4...Ac5 5.Ae3 Df6 6.c3 +0,2 ·
// 4...Df6 5.Ae3 +0,3 · 4...Cf6 5.Cxc6 bxc6 6.e5 +0,2 · 4...Dh4 5.Cc3 +0,8 · 3...d6 4.d5 +0,9 · 3...Cf6 4.dxe5 +1,0
// 6...Ae7? 7.Dxg7 +2,9 · 5...Cf6? 6.Cxc6 +6,0
const L = ['e4', 'e5', 'Nf3', 'Nc6', 'd4'], X = L.concat(['exd4']), E = X.concat(['Nxd4']);
module.exports = { formato: 3, n: 4, tema: 'Aperturas', titulo: 'Clase 4 · Aperturas', nombre: 'La Escocesa entera: qué te van a jugar y qué contestas', yo: 0, escenas: [
  { truco: 'CÓMO SE LLEGA', titulo: 'La Escocesa, entera', fijate: 'Peón, caballo y peón: e4, Cf3 y d4.', tono: 'v', golpes: [
    { voz: 'Toda la Escocesa: qué te van a jugar y qué contestas.', cam: 'general' },
    { voz: '|Peón a e4, |peón a e5. |Caballo a f3, |caballo a c6. Y ahora, ¡|peón a d4!', an: ['e4', 'e5', 'Nf3', 'Nc6', 'd4 !'], cam: 'medio' }] },
  { truco: 'OBJETIVO', titulo: 'Centro abierto y piezas fuera', fijate: 'Quieres piezas activas antes que él.', tono: 'v', pre: E, golpes: [
    { voz: 'Tu objetivo clave: *un caballo fuerte en d4, *los dos alfiles libres, y enrocarte pronto.', senala: [['d4 g Tu pieza clave'], ['c1-g5 g', 'f1-c4 g']], cam: 'medio' },
    { voz: 'Él va a por *d4 y a por *e4. Casi todas sus respuestas atacan uno de los dos.', senala: [['d4 r Ataca aquí'], ['e4 r O aquí']] }] },
  { truco: 'TUS OPCIONES', titulo: 'Tres formas de jugarla', fijate: 'Elige una y juégala siempre.', tono: '', pre: X, golpes: [
    { voz: 'Cuando él come, tienes tres caminos. Uno: *comer con el caballo. Es el principal.', senala: [['f3-d4 g', 'd4 g Principal']], cam: 'medio' },
    { voz: 'Dos: *alfil a c4, el gambito escocés. Das un peón a cambio de ataque.', senala: [['f1-c4 o', 'c4 o Gambito escocés']] },
    { voz: 'Tres: *peón a c3, el gambito Göring. Más arriesgado. Hoy vamos con el principal.', senala: [['c2-c3 r', 'c3 r Gambito Göring']] }] },
  { truco: 'RESPUESTA 1', titulo: 'Te cambia el caballo', fijate: 'Es lo que más te juegan: casi la mitad.', tono: 'v', pre: E, golpes: [
    { voz: 'Lo que más te juegan: |cambia caballos, y |tu dama come.', an: ['Nxd4', 'Qxd4 !'] },
    { voz: 'Tu dama manda en el centro. Después, *caballo a c3, *alfil fuera, y enroque largo.', senala: [['b1-c3 g', 'd4 g Dama fuerte'], ['c1-g5 g']], cam: 'medio' }] },
  { truco: 'RESPUESTA 2', titulo: 'Alfil a c5: ataca d4', fijate: 'Alfil a e3 defiende y amenaza a la vez.', tono: 'v', pre: E, golpes: [
    { voz: 'Dos: |alfil a c5. *Ataca tu caballo.', an: ['Bc5'], senala: [['c5-d4 r', 'd4 r']] },
    { voz: 'Contestas |alfil a e3. *Lo defiendes, y miras a su alfil.', an: ['Be3 !'], senala: [['e3-d4 g', 'c5 o Sin defensa']], cam: 'medio' }] },
  { truco: 'RESPUESTA 3', titulo: 'Dama a f6: ¿qué juegas?', fijate: 'Aquí es donde peor te va. Apréndetela.', tono: 'r', pre: E, golpes: [
    { voz: 'Tres: |dama a f6. *Dos piezas atacan d4. ¿Cómo lo defiendes?', an: ['Qf6'], senala: [['f6-d4 r', 'c6-d4 r', 'd4 r Dos ataques']], pausa: 4, cam: 'medio', apaga: false },
    { voz: 'Igual que antes: ¡|alfil a e3! Si |alfil a c5, |peón a c3, y *d4 aguanta.', an: ['Be3 !', 'Bc5', 'c3 !'], senala: [['c3-d4 g', 'e3-d4 g']] }] },
  { truco: 'RESPUESTA 4', titulo: 'Caballo a f6: ataca e4', fijate: 'Primero cambias; luego avanzas y lo echas.', tono: 'v', pre: E, golpes: [
    { voz: 'Cuatro: |caballo a f6. *Va a por e4.', an: ['Nf6'], senala: [['f6-e4 r', 'e4 r']] },
    { voz: '|Cambias en c6, |él come, y ¡|peón a e5! *Le echas el caballo.', an: ['Nxc6', 'bxc6', 'e5 !'], senala: [['e5-f6 g', 'f6 r ¡Fuera!']], cam: 'medio' }] },
  { truco: 'RESPUESTA 5', titulo: 'Dama a h4: sale muy pronto', fijate: 'Desarrolla atacando y su dama sufrirá.', tono: 'v', pre: E, golpes: [
    { voz: 'Cinco, más rara: |dama a h4, contra e4. |Caballo a c3 y lo defiendes.', an: ['Qh4', 'Nc3 !'] },
    { voz: 'Tu idea: *saltar a b5 y atacar c7.', senala: [['d4-b5 g', 'c7 r Punto débil']], cam: 'medio' }] },
  { truco: '¿Y SI NO COME?', titulo: 'Si no come en d4', fijate: 'Si no resuelve el centro, ganas espacio.', tono: 'v', pre: L, golpes: [
    { voz: 'Si juega |peón a d6, avanza: |peón a d5, y *echas al caballo.', an: ['d6', 'd5 !'], senala: [['d5-c6 g', 'c6 r ¡Fuera!']] }] },
  { truco: '¿Y SI NO COME?', titulo: 'Si contraataca e4', fijate: 'Come en e5: atacas su caballo.', tono: 'v', pre: L, golpes: [
    { voz: 'Y si saca |el caballo a f6, |come en e5. *Vuelve a tener que moverlo.', an: ['Nf6', 'dxe5 !'], senala: [['e5-f6 g', 'f6 r Atacado']] }] },
  { truco: 'COMPARACIÓN', titulo: 'Todas, de un vistazo', pre: E, golpes: [
    { voz: 'Compara. *La más común: cambiar caballos. *Las mejores para él: alfil a c5 y caballo a f6. *La que más te cuesta: dama a f6. *Y la que más te ayuda: dama a h4.', lista: [['Cambia en d4', 'La más común: come la dama'], ['Ac5 y Cf6', 'Las mejores: Ae3, o cambio y e5'], ['Df6', 'La que más te cuesta: Ae3 y c3'], ['Dh4', 'La que más te ayuda: Cc3']], cam: 'general' }] },
  { truco: 'TRUCO 1', titulo: 'Tu dama vigila g7', fijate: 'Si su alfil se mueve, mira g7.', tono: 'v', pre: E.concat(['Nxd4', 'Qxd4', 'd6', 'Nc3']), golpes: [
    { voz: 'Dos trucos. Si |mueve este alfil, *suelta g7. ¡|Dama come!', an: ['Be7 ?', 'Qxg7 !'], senala: [['g7-h8 g', 'g7 g Peón gratis']], cam: 'cerca' }] },
  { truco: 'TRUCO 2', titulo: 'El ataque escondido', fijate: 'Al irse el caballo, tu alfil ataca c5.', tono: 'v', pre: E.concat(['Bc5', 'Be3']), golpes: [
    { voz: 'Y aquí, si |saca el caballo, |comes en c6. *Atacas la dama y *el alfil a la vez.', an: ['Nf6 ?', 'Nxc6 !'], senala: [['c6-d8 g', 'd8 r Ataque 1'], ['e3-c5 g', 'c5 r Ataque 2']], cam: 'medio' }] },
  { truco: 'ESTUDIA ESTO', titulo: 'Para tu repertorio', pre: E, golpes: [
    { voz: 'Qué estudiar, por orden. *Uno: comer con la dama en d4. *Dos: alfil a e3 y peón a c3. *Tres: cambiar en c6 y avanzar a e5.', lista: [['Dama a d4', 'Si cambia caballos'], ['Ae3 y c3', 'Contra Ac5 y contra Df6'], ['Cxc6 y e5', 'Contra Cf6']], cam: 'general' }] },
  { truco: 'VALE SIEMPRE', titulo: 'Úsalo en otras partidas', pre: E, golpes: [
    { voz: 'Y esto te vale en cualquier apertura. *Cuenta quién ataca y quién defiende. *Echa sus piezas con tus peones. *Y si su dama sale pronto, desarrolla atacándola. ¡Hasta la próxima!', lista: [['Cuenta', 'Atacantes y defensores'], ['Gana tiempo', 'Echa sus piezas con peones'], ['¿Dama pronto?', 'Desarrolla atacándola']], cam: 'general' }] }
] };
