// Clase 2 (aperturas): negras contra 1.d4, el plan sólido del Gambito de Dama Rehusado. Colores: g verde (bien), r roja (peligro), o naranja (idea).
// Todas las líneas comprobadas con el Stockfish del repo (profundidad 18, evaluación desde las blancas):
// 2...e6 +0,2 · plan con Cbd7 +0,2 · liberación con ...Cd5 y ...e5 +0,5 · 3...b5? 4.a4 c6 5.axb5 cxb5 6.Df3 +4,4 · 6.Cxd5?? −4,6 · Londres con ...Ad6 +0,2.
const V = 'g', R = 'r', N = 'o', E = [];
const Q = ['d4', 'd5', 'c4', 'e6'], L = Q.concat(['Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'Nbd7']);
const T = Q.concat(['Nc3', 'Nf6', 'Bg5', 'Nbd7', 'cxd5', 'exd5', 'Nxd5']);
E.push({ titulo: 'Clase 2 · Aperturas', texto: 'Negras contra 1.d4: un plan sólido y la trampa del elefante', pre: Q, flechas: [['c4', 'd5', R], ['e6', 'd5', V]], marcas: ['d5', 'e6'],
  voz: 'Hola, Juan. Hoy, qué hacer con negras cuando el rival empieza con peón d cuatro. Contestas d cinco, y si juega c cuatro, que es el gambito de dama, defiendes con peón a e seis. Es el plan más sólido que hay, y lo juegan desde principiantes hasta campeones del mundo.', min: 3 });
E.push({ titulo: '✗ El error típico: guardar el peón', texto: 'Si comes en c4, no lo defiendas con ...b5: 4.a4 c6 5.axb5 cxb5 6.Df3 y la torre de a8 cae.', pre: ['d4', 'd5', 'c4', 'dxc4', 'e3'], an: ['b5', 'a4', 'c6', 'axb5', 'cxb5', 'Qf3'],
  flechas: [['f3', 'a8', R], ['a1', 'a7', R]], marcas: ['a8', 'b8'], tono: 'r',
  voz: 'Primero, el error más típico a tu nivel. Si comes el peón de c cuatro, no intentes quedártelo con peón a b cinco. Peón a cuatro, peón c seis, peón come en b cinco, peón come en b cinco, y dama a f tres. La dama ataca la torre de a ocho por la diagonal, y además la torre blanca de a uno también mira hacia arriba. Pierdes material. Por eso hoy defendemos d cinco con e seis.' });
E.push({ titulo: 'El plan: Cf6, Ae7, enroque, Cbd7', texto: 'Ae7 tapa la clavada del alfil de g5. Todo defiende d5.', pre: Q, an: ['Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'Nbd7'],
  flechas: [['g5', 'f6', R], ['e7', 'f6', V], ['f6', 'd5', V]], marcas: ['d5', 'g8'],
  voz: 'El plan es sencillo. Caballo a f seis. Si el alfil va a g cinco y clava tu caballo, alfil a e siete y se acabó la clavada. Luego enroque y caballo b d siete. Tus piezas están juntas y todas defienden d cinco. Stockfish lo da prácticamente igualado.' });
E.push({ titulo: 'Tu problema: el alfil de c8', texto: 'El peón de e6 lo encierra. El plan para sacarlo: ...c6, ...dxc4, ...Cd5 y ...e5.', pre: L,
  flechas: [['c8', 'e6', R], ['e6', 'e5', N], ['c7', 'c6', N]], marcas: ['c8', 'e6'], tono: 'r',
  voz: 'Esta apertura tiene un precio. Tu alfil de c ocho está encerrado detrás del peón de e seis. Si no haces nada, juegas toda la partida con una pieza menos. El plan para liberarlo es peón c seis, comer en c cuatro, caballo a d cinco para cambiar piezas, y por fin peón e cinco.' });
E.push({ titulo: '✓ Así se libera', texto: '7.Tc1 c6 8.Ad3 dxc4 9.Axc4 Cd5 10.Axe7 Dxe7 11.O-O Cxc3 12.Txc3 e5', pre: L, an: ['Rc1', 'c6', 'Bd3', 'dxc4', 'Bxc4', 'Nd5', 'Bxe7', 'Qxe7', 'O-O', 'Nxc3', 'Rxc3', 'e5'],
  flechas: [['e5', 'd4', V], ['d7', 'f6', N]], marcas: ['c8', 'e5'], tono: 'v',
  voz: 'Mira cómo se hace. Torre c uno, peón c seis. Alfil d tres, y ahora comes en c cuatro, porque el alfil ya ha gastado un tiempo. Alfil come en c cuatro, caballo a d cinco. Cambias dos parejas de piezas, y peón e cinco. Ahora tu caballo de d siete se aparta y el alfil de c ocho sale. Posición sólida y casi igualada.' });
E.push({ titulo: 'La trampa del elefante', texto: 'Con 4...Cbd7, muchos rivales comen 5.cxd5 exd5 6.Cxd5?? pensando que Cf6 está clavado.', pre: Q.concat(['Nc3', 'Nf6', 'Bg5']), an: ['Nbd7', 'cxd5', 'exd5', 'Nxd5'],
  flechas: [['g5', 'd8', R], ['c3', 'd5', N]], marcas: ['f6', 'd5'],
  voz: 'Ahora, una trampa a tu favor. Si en vez de alfil e siete juegas antes caballo b d siete, mucha gente de tu nivel cae. Peón come en d cinco, peón come en d cinco, y caballo come en d cinco. Las blancas creen que tu caballo de f seis está clavado contra la dama, y que se llevan un peón gratis.' });
E.push({ titulo: '¿Qué juegas tú?', texto: 'Las blancas se han comido el peón de d5. ¿Está de verdad clavado tu caballo?', pre: T,
  flechas: [['g5', 'd8', R], ['f8', 'b4', N]], marcas: ['d5', 'e1'], pausa: 6,
  voz: 'Tu turno. El caballo blanco se ha comido tu peón de d cinco. Parece que tu caballo de f seis no se puede mover, porque detrás está la dama. Pero mira bien al rey blanco, que sigue en e uno. ¿Qué jugarías tú? Para el vídeo y piensa.' });
E.push({ titulo: '✓ 6...Cxd5! 7.Axd8 Ab4+', texto: '8.Dd2 Axd2+ 9.Rxd2 Rxd8: das la dama, recuperas dama y ganas un caballo.', pre: T, an: ['Nxd5', 'Bxd8', 'Bb4+', 'Qd2', 'Bxd2+', 'Kxd2', 'Kxd8'],
  flechas: [['b4', 'e1', V], ['d5', 'b4', N]], marcas: ['d8', 'd2'], tono: 'v',
  voz: 'Caballo come en d cinco. Sí, regalas la dama. Alfil come en d ocho, y ahora alfil a b cuatro, jaque. Las blancas solo pueden tapar con la dama. Alfil come en d dos jaque, el rey come, y tú comes el alfil con el rey. Has cambiado las damas y tienes una pieza de más. Stockfish da más de cuatro peones de ventaja para ti.' });
E.push({ titulo: 'Contra el Londres, lo mismo', texto: '1.d4 d5 2.Af4: Cf6, e6, c5, Cc6 y ...Ad6 para cambiar su mejor alfil.', pre: ['d4', 'd5', 'Bf4'], an: ['Nf6', 'e3', 'e6', 'Nf3', 'c5', 'c3', 'Nc6', 'Nbd2', 'Bd6'],
  flechas: [['d6', 'f4', V], ['c5', 'd4', N]], marcas: ['d6', 'f4'],
  voz: 'Muchos rivales no juegan c cuatro, sino el sistema Londres, con alfil a f cuatro. Usas las mismas piezas: caballo f seis, e seis, y aquí además peón c cinco y caballo c seis. Luego alfil a d seis, para cambiar su alfil de f cuatro, que es su mejor pieza.' });
E.push({ titulo: 'La idea que vale para todo', texto: 'd5 es tu ancla: tenla siempre defendida. Y antes de la jugada 12, piensa cómo sacar el alfil de c8.', pre: L,
  flechas: [['e6', 'd5', V], ['f6', 'd5', V], ['c4', 'd5', R]], marcas: ['d5', 'c8'],
  voz: 'La idea que te llevas: el peón de d cinco es tu ancla. Mientras esté bien defendido, las blancas no tienen nada. Y no te olvides del alfil de c ocho: antes de la jugada doce, ten un plan para sacarlo.' });
E.push({ titulo: 'Rápidas y bala', texto: 'En bala, contra todo lo que no sea 1.e4: d5, e6, Cf6, Ae7, enroque. Sin pensar.', pre: L,
  flechas: [['e7', 'f6', V], ['e6', 'd5', V]], marcas: ['d5', 'e6', 'f6', 'e7', 'g8'],
  voz: 'Un consejo de reloj. En partidas de un minuto, contra cualquier cosa que no sea e cuatro, pon siempre lo mismo: d cinco, e seis, caballo f seis, alfil e siete y enroque. Son cinco jugadas casi gratis en el reloj. En rápidas, guarda tu tiempo para el momento de liberar el alfil.' });
E.push({ titulo: 'Resumen', texto: '1. Contra 2.c4: ...e6 y no guardes el peón con ...b5.  2. Cf6, Ae7, enroque, Cbd7.  3. Libera el alfil: c6, dxc4, Cd5, e5.  4. Si 6.Cxd5??, ¡Cxd5!', pre: L,
  flechas: [['e6', 'd5', V], ['c8', 'e6', R]], marcas: ['d5', 'c8'],
  voz: 'Resumen. Contra el gambito de dama, peón e seis, y si alguna vez comes en c cuatro, no lo defiendas con b cinco. El plan: caballo f seis, alfil e siete, enroque y caballo b d siete. Libera tu alfil con c seis, comer en c cuatro, caballo d cinco y e cinco. Y si te comen en d cinco con el caballo, recuerda la trampa del elefante. Hasta mañana.', min: 5 });
module.exports = { n: 2, tema: 'Aperturas', titulo: 'Clase 2 · Contra 1.d4', nombre: 'Negras contra 1.d4: un plan sólido y la trampa del elefante', yo: 1, rival: 'Rival (1480)', juan: 'JRJ3333 (1476)', escenas: E };
