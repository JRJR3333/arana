// Clase 3 (táctica), en 3D (0.64.0): jaques, capturas y amenazas. Cómo se escribe un guion: ../tres/hacer3d.js.
// Todas las líneas comprobadas con el Stockfish del repo (profundidad 18, evaluación desde las blancas):
// Damiano 4.Dh5+ +4,3 · Italiana 3...Cd4: 4.Cxe5? −0,9, 5.Cxf7?? −6,5 y mate; 4.Cxd4 +1,0
// Ópera (Morphy, París 1858) 7.Db3 +2,8 y 8.Dxb7 +3,0; 16.Db8+ mate en 2.
const D4 = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4'];
const O = ['e4', 'e5', 'Nf3', 'd6', 'd4', 'Bg4', 'dxe5', 'Bxf3', 'Qxf3', 'dxe5', 'Bc4', 'Nf6'];
const P = O.concat(['Qb3', 'Qe7', 'Nc3', 'c6', 'Bg5', 'b5', 'Nxb5', 'cxb5', 'Bxb5+', 'Nbd7', 'O-O-O', 'Rd8', 'Rxd7', 'Rxd7', 'Rd1', 'Qe6', 'Bxd7+', 'Nxd7']);
module.exports = { formato: 3, n: 3, tema: 'Táctica', titulo: 'Clase 3 · Táctica', nombre: 'Jaques, capturas y amenazas: las tres preguntas de cada jugada', yo: 0, escenas: [
  { truco: 'EL RETO', titulo: 'Hay mate en 2. ¿Lo ves?', pre: P, golpes: [
    { voz: 'Juegas con blancas y tienes una pieza menos. Pero hay *mate en dos.', senala: [['e8 r ¡A por el rey!']], cam: 'general' },
    { voz: '¿No lo ves? Con estos tres trucos lo vas a encontrar tú solo.', mira: ['e8', 'b3', 'd1', 'g5'], cam: 'cerca' }] },
  { truco: 'TRUCO 1', titulo: 'Mira primero los jaques', fijate: 'Un jaque deja al rival casi sin respuestas.', tono: 'v', pre: ['e4', 'e5', 'Nf3', 'f6'], golpes: [
    { voz: 'Truco uno: busca primero los jaques. Las negras acaban de mover *este peón.', senala: [['f6 o Abre la diagonal']] },
    { voz: '|Caballo come en e5, |peón come…', an: ['Nxe5 !', 'fxe5'] },
    { voz: '¡Y |dama a h5, jaque! Mira *la diagonal: no hay nadie en medio.', an: ['Qh5+ !'], senala: [['h5-e8 g', 'g6 o', 'f7 o']], cam: 'cerca' },
    { voz: 'Si tapa con el |peón, |dama come en e5. Otro jaque.', an: ['g6', 'Qxe5+'] },
    { voz: 'Y fíjate: atacas *al rey y *a la torre a la vez. La torre cae.', senala: [['e5-e8 g', 'e8 r Rey'], ['e5-h8 g', 'h8 g ¡Torre gratis!']], cam: 'cerca' }] },
  { truco: 'TRUCO 2', titulo: 'No comas sin mirar', fijate: 'Antes de comer: ¿qué me ataca él después?', tono: 'r', pre: D4, golpes: [
    { voz: 'Truco dos: las capturas. El rival te regala *este peón. ¿Lo comes?', senala: [['f3-e5 o', 'e5 o ¿Gratis?']] },
    { voz: '|Caballo come en e5. ¡Has caído en la trampa!', an: ['Nxe5 ?'] },
    { voz: '|Dama a g5. Ataca *tu caballo y *tu peón a la vez.', an: ['Qg5 !'], senala: [['g5-e5 r', 'e5 r Ataque 1'], ['g5-g2 r', 'g2 r Ataque 2']], cam: 'medio' },
    { voz: '|Comes en f7, |dama come en g2, |torre a f1, y |dama come en e4, jaque.', an: ['Nxf7 ??', 'Qxg2', 'Rf1', 'Qxe4+'] },
    { voz: '|Tapas con el alfil, y |caballo a f3. ¡Jaque mate!', an: ['Be2', 'Nf3# !!'], cam: 'cerca' },
    { voz: 'Tu alfil no puede comer el caballo: *está clavado delante de tu rey.', senala: [['e4-e1 r', 'e2 r ¡Clavado!']], cam: 'cerca' }] },
  { truco: 'LO BUENO', titulo: 'Mira todas las capturas', fijate: 'No juegues la primera captura que veas.', tono: 'v', pre: D4, golpes: [
    { voz: 'Había otra captura mejor. |Caballo come en d4, |peón come, y |te enrocas.', an: ['Nxd4 !', 'exd4', 'O-O'] },
    { voz: '*Tu rey está seguro, y tú estás mejor. Así de fácil.', senala: [['g1 g Rey seguro', 'c4-f7 o']] }] },
  { truco: 'TRUCO 3', titulo: 'Amenaza dos cosas a la vez', fijate: 'Dos amenazas en una jugada: solo puede parar una.', tono: 'v', pre: O, golpes: [
    { voz: 'Truco tres: las amenazas. La mejor es la doble. |Dama a b3.', an: ['Qb3 !'] },
    { voz: 'Amenaza una: *comer en f7. Amenaza dos: *comer en b7.', senala: [['c4-f7 g', 'f7 r Amenaza 1'], ['b3-b7 g', 'b7 r Amenaza 2']], cam: 'cerca' },
    { voz: 'El rival |defiende f7… y tú |comes en b7. Peón de regalo, y *la torre en peligro.', an: ['Qe7', 'Qxb7'], senala: [['b7-a8 g', 'a8 r ¡Torre atacada!']] }] },
  { truco: 'TU TURNO', titulo: 'Mate en 2: encuéntralo', fijate: 'Busca todos los jaques, hasta el más raro.', pre: P, golpes: [
    { voz: 'Vuelve al reto. Usa el truco uno: mira todos los jaques, hasta el más raro. ¡Tiempo!', senala: [['e8 r Rey en el centro']], pausa: 5, cam: 'medio', apaga: false }] },
  { truco: 'SOLUCIÓN', titulo: 'Entrega la dama', fijate: 'Un sacrificio sirve para quitar al defensor.', tono: 'v', pre: P, golpes: [
    { voz: '¡|Dama a b8, jaque!', an: ['Qb8+ !!'], cam: 'medio' },
    { voz: 'Parece una locura, pero |el caballo está obligado a comer.', an: ['Nxb8'] },
    { voz: 'Fíjate: el caballo se ha ido, y *la columna de tu torre queda abierta.', senala: [['d1-d8 g', 'd7 o', 'd8 g ¡Entrada libre!']], cam: 'cerca' },
    { voz: '|Torre a d8. ¡Jaque mate!', an: ['Rd8# !!'], cam: 'cerca' },
    { voz: 'El rey no puede comer: *el alfil protege la torre.', senala: [['g5-d8 a', 'd8 a Protegida']], cam: 'medio' }] },
  { truco: 'GUÁRDATE ESTO', titulo: 'Antes de cada jugada', pre: P, golpes: [
    { voz: 'Antes de mover, tres preguntas. *Jaques, *capturas, y *amenazas.', lista: [['Jaques', '¿Puedo dar alguno?'], ['Capturas', '¿Cuáles hay? Míralas todas'], ['Amenazas', '¿Puedo atacar dos cosas?']], cam: 'general' },
    { voz: '*Primero, tus piezas. *Luego, lo mismo con las de tu rival. Y *en bala, al menos sus jaques. ¡Hasta mañana!', lista: [['Tus piezas', 'Jaques, capturas, amenazas'], ['Las de tu rival', 'Las mismas tres preguntas'], ['En bala', 'Al menos, sus jaques']], cam: 'general' }] }
] };
