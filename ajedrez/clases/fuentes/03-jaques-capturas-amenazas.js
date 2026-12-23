// Clase 3 (táctica): jaques, capturas y amenazas. Rehecha en la 0.72.0 como modelo del formato largo que pidió Juan (2026-12-23):
// vertical y animada, pero explicada con calma, sin «¿qué harías?» ni pausas. Cómo se escribe un guion: ../tres/guion.js.
// Todas las líneas comprobadas con el Stockfish del repo (profundidad 17-18, evaluación desde las blancas):
// Damiano 3.Cxe5 +1,9; 3...fxe5 4.Dh5+ g6 +4,1; 4...Re7 +4,6 · Italiana 3...Cd4: 4.Cxd4 +1,1, 4.O-O +0,9, 4.Cxe5? −0,8, 5.Cxf7?? −6,6 y mate
// Pastor 3...g6 −0,3, 3...Cf6?? mate en 1 · Ópera (Morphy, París 1858) 7.Db3 +3,0; 7...De7 8.Dxb7 Db4+ 9.Dxb4 +3,2; 16.Db8+ mate en 2.
const D4 = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4'], PASTOR = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4'];
const O = ['e4', 'e5', 'Nf3', 'd6', 'd4', 'Bg4', 'dxe5', 'Bxf3', 'Qxf3', 'dxe5', 'Bc4', 'Nf6'];
const P = O.concat(['Qb3', 'Qe7', 'Nc3', 'c6', 'Bg5', 'b5', 'Nxb5', 'cxb5', 'Bxb5+', 'Nbd7', 'O-O-O', 'Rd8', 'Rxd7', 'Rxd7', 'Rd1', 'Qe6', 'Bxd7+', 'Nxd7']);
module.exports = { formato: 3, n: 3, tema: 'Táctica', titulo: 'Clase 3 · Táctica', nombre: 'Jaques, capturas y amenazas: las tres preguntas de cada jugada', yo: 0, escenas: [
  { truco: 'DE QUÉ VA', titulo: 'Tres preguntas que ganan partidas', fijate: 'Jaques, capturas, amenazas. Siempre en ese orden.', pre: P, golpes: [
    { voz: 'Hoy te llevas un método para no dejarte nada en el tablero. Son tres preguntas, y se hacen antes de cada jugada.', cam: 'general' },
    { voz: 'Mira esta posición. Juegan blancas, tienen una pieza menos, y aun así *ganan en dos jugadas.', senala: [['e8 r ¡A por el rey!']], cam: 'medio' },
    { voz: 'Es de una partida real, de Paul Morphy, en París, en 1858. Al final del vídeo volvemos aquí, y vas a entender cada jugada.', mira: ['e8', 'b3', 'd1', 'g5'], cam: 'cerca' },
    { voz: 'Las preguntas son estas. *¿Qué jaques hay? *¿Qué capturas hay? Y *¿qué amenazas puedo crear?', lista: [['Jaques', 'Lo más forzado'], ['Capturas', 'Mira qué pasa después'], ['Amenazas', 'Mejor si son dos']], cam: 'general' }] },
  { truco: 'POR QUÉ ESE ORDEN', titulo: 'De más forzado a menos', fijate: 'Cuantas menos respuestas tenga él, más fácil calculas.', pre: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6'], golpes: [
    { voz: 'El orden no es casual. *Con un jaque, tu rival está obligado a salvar al rey, y casi no tiene respuestas.', senala: [['c4-f7 g', 'e8 r Obligado']] },
    { voz: '*Con una captura tiene alguna más: normalmente *recupera la pieza, pero no siempre está obligado.', senala: [['f3-e5 g', 'e5 g Captura'], ['c6-e5 r']] },
    { voz: 'Y *con una amenaza tiene todavía más opciones. Por eso empiezas por lo más forzado: es lo más fácil de calcular.', senala: [['f3-g5 o', 'g5-f7 o', 'f7 o Amenaza']] }] },
  { truco: '1 · JAQUES', titulo: 'El peón que abre al rey', fijate: 'El peón de f protege a tu rey. No lo muevas pronto.', tono: 'r', pre: ['e4', 'e5', 'Nf3'], golpes: [
    { voz: 'Primera pregunta: los jaques. Atacas el peón de e5, y las negras lo defienden con |este otro peón.', an: ['f6 ?'], senala: [['f3-e5 o', 'f6-e5 a']] },
    { voz: 'Parece lógico, pero tiene un problema grave. *Esta diagonal era la puerta del rey, y se acaba de abrir.', senala: [['h5-e8 r', 'f7 r', 'g6 r', 'e8 r Rey al aire']], cam: 'cerca' },
    { voz: 'Además, ese peón ocupa la casilla natural del caballo. *El caballo quería salir a f6, y ya no puede.', senala: [['g8-f6 o', 'f6 o Ocupada']] }] },
  { truco: '1 · JAQUES', titulo: 'Entregas un caballo… y ganas', fijate: 'Jaque y ataque a otra pieza a la vez: pieza ganada.', tono: 'v', pre: ['e4', 'e5', 'Nf3', 'f6'], golpes: [
    { voz: 'Así que las blancas entregan el caballo. |Caballo come en e5, y |el peón lo recupera.', an: ['Nxe5 !', 'fxe5'] },
    { voz: 'Ahora mira los jaques. Hay uno muy bueno: |dama a h5. Llega por la diagonal que abrió el peón.', an: ['Qh5+ !'], senala: [['h5-e8 g', 'g6 o', 'f7 o']], cam: 'cerca' },
    { voz: 'Las negras solo tienen dos respuestas. Una es tapar con |el peón en g6. Entonces |la dama come en e5, y vuelve a ser jaque.', an: ['g6', 'Qxe5+'], cam: 'medio' },
    { voz: 'Y aquí está la clave: es un ataque doble. La dama ataca *al rey, y también *a la torre de la esquina.', senala: [['e5-e8 g', 'e8 r Rey'], ['e5-h8 g', 'h8 g Torre']], cam: 'cerca' },
    { voz: 'El rival tiene que salvar al rey, porque es jaque. |Tapa con la dama, y tú |te comes la torre. Ganas mucho más de lo que diste.', an: ['Qe7', 'Qxh8'], cam: 'medio' }] },
  { truco: '1 · JAQUES', titulo: '¿Y si el rey sale andando?', fijate: 'Si el rey sale, sigue dando jaques con más piezas.', tono: 'v', pre: ['e4', 'e5', 'Nf3', 'f6', 'Nxe5', 'fxe5', 'Qh5+'], golpes: [
    { voz: 'La otra respuesta es mover el |rey a e7. Es peor. |La dama come en e5 con jaque, y |el rey tiene que seguir andando.', an: ['Ke7', 'Qxe5+', 'Kf7'] },
    { voz: 'Ahora entra otra pieza con jaque: |alfil a c4. El rey está solo en medio del tablero, y todas tus piezas le llegan.', an: ['Bc4+ !'], senala: [['c4-f7 g', 'f7 r Sin refugio']], cam: 'cerca' },
    { voz: 'Lo importante no es aprenderte esta línea. Es la costumbre: cuando se abre una diagonal hacia el rey, busca el jaque.' }] },
  { truco: '2 · CAPTURAS', titulo: 'El peón que es una trampa', fijate: 'Si te regalan algo, pregunta qué gana él.', tono: 'r', pre: D4, golpes: [
    { voz: 'Segunda pregunta: las capturas. Es una apertura italiana, y las negras acaban de poner *el caballo en d4.', senala: [['d4 o']] },
    { voz: 'Con eso han dejado de defender el peón de e5. Tu caballo *lo puede comer, y parece gratis.', senala: [['f3-e5 o', 'e5 o Parece gratis']], cam: 'cerca' },
    { voz: 'Pues no lo es. En esta trampa cae muchísima gente. Vamos a ver por qué es un error comer.' }] },
  { truco: '2 · CAPTURAS', titulo: 'Qué pasa si te lo comes', fijate: 'Antes de comer, mira qué puede atacar su dama.', tono: 'r', pre: D4, golpes: [
    { voz: '|El caballo come en e5. Y las negras contestan con |dama a g5.', an: ['Nxe5 ?', 'Qg5 !'] },
    { voz: 'La dama hace dos cosas a la vez. Ataca *tu caballo, y ataca *el peón de g2, que protege tu torre.', senala: [['g5-e5 r', 'e5 r Ataque 1'], ['g5-g2 r', 'g2 r Ataque 2']], cam: 'cerca' },
    { voz: 'Lo tentador es |comer en f7, porque atacas la dama y la torre. Pero es justo lo que quieren las negras.', an: ['Nxf7 ??'], senala: [['f7-g5 o', 'f7-h8 o']], cam: 'medio' },
    { voz: '|La dama come en g2 y ataca tu torre. |La torre se aparta, y |la dama come en e4 con jaque.', an: ['Qxg2', 'Rf1', 'Qxe4+'] },
    { voz: 'Si |tapas con el alfil, llega |caballo a f3. Y es jaque mate.', an: ['Be2', 'Nf3# !!'], cam: 'cerca' },
    { voz: '¿Por qué es mate, si el alfil toca esa casilla? Porque *está clavado: si se mueve, la dama negra se come al rey.', senala: [['e4-e1 r', 'e2 r ¡Clavado!']], cam: 'cerca' },
    { voz: 'Tus propias piezas le quitan al rey el resto de casillas. El rey no estaba enrocado, y eso lo ha pagado.', cam: 'medio' }] },
  { truco: '2 · CAPTURAS', titulo: 'La buena era la otra captura', fijate: 'Haz la lista de capturas y compáralas.', tono: 'v', pre: D4, golpes: [
    { voz: 'Volvemos atrás. Había dos capturas, no una. La buena es comer *el caballo, que es la pieza que hace funcionar la trampa.', senala: [['f3-d4 g', 'd4 g La buena']] },
    { voz: '|Caballo come en d4, y |el peón come. Has cambiado la única pieza activa del rival.', an: ['Nxd4 !', 'exd4'] },
    { voz: 'Ahora |te enrocas. *Tu rey está seguro, tu torre entra en juego, y él todavía no ha sacado ninguna pieza.', an: ['O-O'], senala: [['g1 g Rey seguro', 'c4-f7 o']] },
    { voz: 'Esa es la idea que la otra captura no seguía. Comer el peón ganaba un peón, pero dejaba a tu rey en el centro. Esta te deja mejor, y sin riesgos.' }] },
  { truco: '3 · AMENAZAS', titulo: 'Dos amenazas en una jugada', fijate: 'Dos amenazas a la vez: solo puede parar una.', tono: 'v', pre: O, golpes: [
    { voz: 'Tercera pregunta: las amenazas. Una amenaza sola se suele parar. Dos a la vez, casi nunca.' },
    { voz: 'Volvemos a la partida de Morphy, unas jugadas antes. Las blancas juegan |dama a b3, una jugada tranquila, sin jaque y sin captura.', an: ['Qb3 !'] },
    { voz: 'Pero amenaza dos cosas. La primera, en f7: *el alfil y la dama apuntan los dos a la casilla más débil, porque solo la defiende el rey.', senala: [['c4-f7 g', 'b3-c4 g', 'f7 r Amenaza 1']], cam: 'cerca' },
    { voz: 'La segunda, en b7: *ese peón no lo defiende nadie, y *detrás está la torre.', senala: [['b3-b7 g', 'b7 r Amenaza 2'], ['b7-a8 o', 'a8 o']], cam: 'medio' }] },
  { truco: '3 · AMENAZAS', titulo: 'Él para una y tú cobras la otra', fijate: 'Cambia piezas cuando ya vas ganando.', tono: 'v', pre: O.concat(['Qb3']), golpes: [
    { voz: 'Las negras eligen lo más urgente. Ponen la |dama en e7 y defienden f7. Entonces |tu dama come en b7.', an: ['Qe7', 'Qxb7'] },
    { voz: 'Ahora la torre negra está en peligro. Su mejor salida es |dama a b4 con jaque, para cambiar las damas. |Las cambias, y |él recupera.', an: ['Qb4+', 'Qxb4', 'Bxb4+'] },
    { voz: 'No ha caído la torre, pero has ganado un peón limpio, y sin damas tu rival ya no tiene ataque. Así se gana una partida, poco a poco.' },
    { voz: 'Morphy ni siquiera comió ese peón: prefirió seguir sacando piezas para atacar al rey. Las dos ideas son buenas. La de comer es la más sencilla.' }] },
  { truco: 'LA OTRA MITAD', titulo: 'Sus amenazas también cuentan', fijate: 'Cada vez que él mueva: ¿qué quiere hacer ahora?', tono: 'r', pre: PASTOR, golpes: [
    { voz: 'Hasta ahora has mirado lo tuyo. Pero las tres preguntas valen igual para tu rival. Aquí imagina que llevas las negras.' },
    { voz: 'La dama y el alfil blancos *apuntan los dos a f7. Eso es una amenaza de mate en una jugada.', senala: [['h5-f7 r', 'c4-f7 r', 'f7 r ¡Mate!']], cam: 'cerca' },
    { voz: 'Si no lo ves, y atacas la dama con el |caballo a f6, |la dama come en f7. Y se acabó la partida.', an: ['Nf6 ??', 'Qxf7#'], cam: 'medio' },
    { voz: 'El rey no puede comer la dama, porque *el alfil la protege. Atacar la dama era una buena idea, pero no paraba la amenaza.', senala: [['c4-f7 a', 'f7 a Protegida']], cam: 'cerca' }] },
  { truco: 'LA OTRA MITAD', titulo: 'Para la amenaza ganando tiempo', fijate: 'La mejor defensa para la amenaza y ataca algo.', tono: 'v', pre: PASTOR, golpes: [
    { voz: 'Lo correcto es |mover el peón a g6. *Corta el camino de la dama, y además la ataca, así que tiene que moverse.', an: ['g6 !'], senala: [['g6-h5 g', 'h5-f7 r']] },
    { voz: 'Si va a |f3, vuelve a amenazar f7. Ahora sí, |caballo a f6: *tapa la columna y saca una pieza.', an: ['Qf3', 'Nf6 !'], senala: [['f3-f6 o', 'f6 g Tapa']] },
    { voz: 'Fíjate en la diferencia. Es la misma jugada de caballo que antes perdía, y ahora es buena, porque ya no hay mate. El orden lo cambia todo.' }] },
  { truco: 'TODO JUNTO', titulo: 'El final de Morphy', fijate: 'Mira todos los jaques, también los que dan miedo.', pre: P, golpes: [
    { voz: 'Volvemos a la posición del principio. Vamos a pasarle las tres preguntas, empezando por los jaques.' },
    { voz: 'El rey negro *no se ha enrocado. *Tu torre domina esta columna, y *tu alfil controla d8 y e7. Solo hay una pieza en medio: el caballo de d7.', senala: [['e8 r Sin enrocar'], ['d1-d7 g'], ['g5-d8 g', 'e7 g', 'd7 o Estorba']], cam: 'medio' },
    { voz: 'Si ese caballo desaparece, la torre entra hasta el fondo. Así que la pregunta es: ¿qué jaque obliga al caballo a irse?', mira: ['d7', 'd8', 'd1'], cam: 'cerca' }] },
  { truco: 'TODO JUNTO', titulo: 'La dama por el defensor', fijate: 'Un sacrificio sirve para quitar al defensor.', tono: 'v', pre: P, golpes: [
    { voz: 'Este: |dama a b8. ¡Jaque! Entregas la pieza más valiosa que tienes.', an: ['Qb8+ !!'], cam: 'medio' },
    { voz: 'Pero es jaque, y las negras solo tienen una jugada legal: |comer con el caballo.', an: ['Nxb8'] },
    { voz: 'Y mira lo que ha pasado. El caballo se ha ido de d7, y *la columna de tu torre está abierta de punta a punta.', senala: [['d1-d8 g', 'd8 g ¡Entrada libre!']], cam: 'cerca' },
    { voz: '|Torre a d8. ¡Jaque mate!', an: ['Rd8# !!'], cam: 'cerca' },
    { voz: 'El rey no se la puede comer, porque *tu alfil la protege. Y no puede salir por e7, porque *el alfil también controla esa casilla.', senala: [['g5-d8 a', 'd8 a Protegida'], ['e7 g']], cam: 'medio' },
    { voz: 'Le ha sobrado casi todo: una torre y un alfil han bastado. El que no miraba los jaques, aquí no veía nada.' }] },
  { truco: 'CÓMO USARLO', titulo: 'En tu próxima partida', pre: P, golpes: [
    { voz: 'Cómo hacerlo sin gastar todo el reloj. *Cuando el rival mueva, mira primero qué amenaza. *Luego, tus jaques. *Después, las capturas. *Y si no hay nada, busca una amenaza.', lista: [['Su amenaza', '¿Qué quiere hacer ahora?'], ['Tus jaques', 'Todos, hasta el raro'], ['Las capturas', '¿Y qué ataca él después?'], ['Tu amenaza', 'Mejor si son dos']], cam: 'general' },
    { voz: 'En rápidas tienes tiempo para las cuatro. En bala, quédate con dos: *qué amenaza él, y *qué jaques tienes.', lista: [['En rápidas', 'Las cuatro, cada jugada'], ['En bala', 'Su amenaza y tus jaques']], cam: 'general' },
    { voz: 'Resumen. *Los jaques obligan. *No todo lo que se puede comer es gratis. Y *dos amenazas valen más que una. ¡Hasta mañana!', lista: [['Los jaques obligan', 'Empieza por ahí'], ['Comer no siempre es gratis', 'Compara las capturas'], ['Dos amenazas', 'Solo puede parar una']], cam: 'general' }] }
] };
