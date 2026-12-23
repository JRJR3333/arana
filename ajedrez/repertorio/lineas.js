/* El repertorio de Juan (0.68.0, lo pidió él): uno FIJO y otro para ir CAMBIANDO.
   Fijo (dicho por Juan): Caro-Kann con negras y Escocesa con blancas. Lo demás lo propuso Claude para su nivel (~1476 en
   rápidas) mirando sus partidas de marzo de 2025 a diciembre de 2026 (1.791): donde lo que ya juega es sano y le va bien,
   se deja; donde pierde, se cambia. Los porcentajes de los textos (puntos: tablas = medio) salen de ahí.
   Cada línea es: [nombre, jugadas]. Las jugadas van en notación inglesa (la de motor.js; la página las enseña en español)
   y detrás de una jugada puede ir una nota: {texto | flechas y casillas}. Flecha: c8f5v (v verde, r roja, o naranja).
   Casilla marcada: d5. Las notas hablan a Juan de tú, como las clases.
   «mapa» es qué estudiar primero, por orden: [jugada del rival, la suya, para qué, línea, veces que se lo han jugado desde
   marzo de 2025 (0: sin contar)]. «otras» son ideas de esa apertura que sirven en cualquier partida.
   Regla: en una misma posición, una apertura solo tiene UNA jugada de Juan (si no, no se puede practicar). Todo pasa por
   ajedrez/pruebas/repertorio.js (jugadas legales, regla anterior y, con --stockfish, que ninguna jugada suya sea mala). */
(function (root) {
'use strict';
const ESC = 'e4 e5 Nf3 Nc6 d4 {Abres el centro enseguida: es la idea de toda la Escocesa. | d4e5r d2d4v} exd4 Nxd4 {Caballo en el centro y líneas abiertas para tus alfiles. | d4 c1g5o f1c4o} ';
const CK = 'e4 c6 {Preparas d5 con el peón de c detrás, sin encerrar el alfil de c8. | d7d5o c6d5v} d4 d5 {Atacas e4 ya. | d5e4v} ';
const GD = 'd4 d5 c4 e6 {Defiendes d5, tu ancla. | e6d5v} Nc3 Nf6 ';

const A = [
/* ═════════ FIJO ═════════ */
{ id: 'escocesa', grupo: 'fijo', color: 0, nombre: 'Escocesa', contra: '1.e4 e5', pre: 'e4 e5 Nf3 Nc6 d4', clase: 4,
  por: 'La elegiste tú y es lo que más juegas con blancas: 199 partidas en menos de dos años, 49 % de puntos. Aquí están las respuestas que más te hacen.',
  plan: ['Peón a d4 cuanto antes y caballo fuerte en d4.', 'Sacas los dos alfiles y te enrocas pronto.', 'Tu ventaja es el espacio: el peón de e4 (o de e5) les molesta.'],
  truco: '¿Quién defiende mi caballo de d4?',
  ojo: 'Antes de mover, cuenta quién ataca y quién defiende tu caballo de d4.',
  mapa: [
    ['Nxd4', 'Qxd4', 'Dama fuerte en el centro. Luego Cc3 y enroque largo.', '4…Cxd4: lo que más te juegan', 61],
    ['d6', 'd4', 'Contra la Philidor: abres el centro y tienes más espacio.', '2…d6: la Philidor', 49],
    ['Nf6', 'Nxe5', 'Contra la Petrov: come y vuelve a f3.', '2…Cf6: la Petrov', 33],
    ['Bc5', 'Be3', 'Defiendes d4 y amenazas ganar el alfil de c5.', '4…Ac5: atacan tu caballo', 24],
    ['d6', 'd5', 'Si no comen en d4, echas al caballo.', '3…d6: no comen en d4', 19],
    ['Qf6', 'Be3', 'Defiendes d4 y sigues con c3.', '4…Df6: atacan d4 otra vez', 16]
  ],
  otras: ['Quien acaba antes su desarrollo ataca antes: vale en toda posición abierta.', 'Una dama en el centro es fuerte si ningún caballo puede echarla.', 'Si mueven la pieza que defendía algo, mira qué ha quedado suelto.'],
  lineas: [
  ['4…Cxd4: lo que más te juegan', ESC + 'Nxd4 Qxd4 {Dama en el centro y nadie puede echarla: ya no tienen el caballo de c6. | d4} d6 Nc3 Nf6 Bg5 {Clavas el caballo. | g5d8r f6} Be7 O-O-O {Enroque largo y torre contra d6. Luego f4 o h4. | d1d6o h2h4o}'],
  ['4…Cxd4 y 5…c5', ESC + 'Nxd4 Qxd4 c5 {Echan a tu dama, pero dejan un agujero en d5 y un peón atrasado en d7. | c5d4r d5 d7} Qe3 {Retirada sana: no pierdas tiempo dando jaques. | d4e3v} d6 Nc3 {Rumbo a d5. | c3d5v} Nf6 Be2 Be7 O-O O-O Rd1 {Torre contra el peón débil de d6. | d1d6r}'],
  ['4…Cxd4 y 6…Ae7?', ESC + 'Nxd4 Qxd4 d6 Nc3 Be7 {Ese alfil era quien defendía g7. | f8g7o} Qxg7 {Peón gratis y ataque a la torre. | g7h8r}'],
  ['4…Cxd4 y 5…Df6', ESC + 'Nxd4 Qxd4 Qf6 e5 {Avanzas ganando tiempo. | e5f6r} Qb6 Qxb6 {Cambia: les estropeas los peones. | d4b6v} axb6 Nc3 {Vas a d5 o b5 y su estructura está rota. | c3d5v c3b5v b6 b7}'],
  ['4…Ac5: atacan tu caballo', ESC + 'Bc5 Be3 {Defiendes el caballo y amenazas Cxc6, que descubre tu alfil sobre c5. | e3d4v d4c6o e3c5r} Qf6 c3 {Tercer defensor de d4. | c3d4v} Nge7 Bc4 {El alfil a su mejor diagonal, mirando a f7. | c4f7o} O-O O-O {Rey a salvo. Luego Cd2 y f4. | f2f4o}'],
  ['4…Ac5 y 5…Cf6?', ESC + 'Bc5 Be3 Nf6 {Natural… y pierde una pieza. | e3c5r} Nxc6 {Al irse el caballo, tu alfil ataca c5. | d4c6v e3c5r} bxc6 Bxc5 {Pieza de más. | e3c5v}'],
  ['4…Df6: atacan d4 otra vez', ESC + 'Qf6 Be3 {Defiendes d4 y preparas c3. Aquí sacas solo el 38 %: apréndetela. | e3d4v} Bc5 c3 {Es la misma posición que con 4…Ac5. | c3d4v} Nge7 Bc4 O-O O-O {Mismo plan: Cd2 y f4. | f2f4o}'],
  ['4…Ac5 y 5…Axd4', ESC + 'Bc5 Be3 Bxd4 Bxd4 Nxd4 Qxd4 {Tu dama domina el centro y ataca g7. | d4g7r d4} Qf6 e5 {Con tiempo: echas a la dama. | e5f6r} Qb6 Qxb6 axb6 Nc3 {Final cómodo: sus peones de b están doblados y tu caballo va a b5 o d5. | c3b5v c3d5v b6 b7}'],
  ['4…Cf6: atacan e4', ESC + 'Nf6 Nxc6 {Cambias primero para poder avanzar. | d4c6v} bxc6 e5 {Echas al caballo. | e5f6r} Qe7 {Clavan tu peón contra el rey. | e7e5r} Qe2 {Defiendes e5 y sigues atacando el caballo. | e2e5v} Nd5 c4 {Otra patada al caballo. | c4d5r} Ba6 b3 {Sostienes c4: su alfil de a6 choca contra un muro. | b3c4v a6c4r}'],
  ['4…Cf6 y 8…Cb6', ESC + 'Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Nb6 Nc3 {Desarrollas; sus piezas están torpes. | c3 b6} Qe6 Qe4 {Centralizas la dama y liberas el alfil de f1. | f1d3o e4}'],
  ['4…Dh4: van a por e4', ESC + 'Qh4 Nc3 {Defiendes e4 desarrollando. | c3e4v} Bb4 Be2 {Regalas el peón: su dama y su rey lo van a pagar. | h4e4r} Qxe4 Nb5 {Amenazas Cxc7+, un doble a rey y torre. | b5c7r c7e8o c7a8o} Bxc3+ bxc3 Kd8 {Ya no puede enrocarse. | d8} O-O {Un peón menos, pero su rey está en el centro y tú tienes los dos alfiles. | c1a3o e2f3o d8}'],
  ['4…Ab4+: jaque', ESC + 'Bb4+ c3 {Tapas y echas al alfil: ganas un tiempo. | c3b4r} Bc5 Be3 {Como siempre: defender d4 y mirar a c5. | e3d4v e3c5o}'],
  ['4…d6: tranquilos', ESC + 'd6 Nc3 {Desarrollas y sostienes e4. | c3e4v} Nf6 Bb5 {Clavas el caballo. | b5e8r} Bd7 O-O {Más espacio y rey seguro. | g1 d4}'],
  ['3…d6: no comen en d4', 'e4 e5 Nf3 Nc6 d4 d6 d5 {Ganas espacio echando al caballo. Ya lo juegas. | d5c6r} Nce7 c4 {Cadena de peones hacia el lado de dama. | c4d5v e4d5v} Nf6 Nc3 g6 Be2 Bg7 O-O O-O b4 {Tu ataque va por ese lado: luego c5. | c4c5o}'],
  ['3…Cf6: contraatacan', 'e4 e5 Nf3 Nc6 d4 Nf6 dxe5 {Come y ataca el caballo. | e5f6r} Nxe4 Qe2 {Atacas el caballo sin defender nada: va a tener que irse. | e2e4r} Nc5 Nc3 {Desarrollas; tu peón de e5 les ahoga. | c3 e5}'],
  ['2…Cf6: la Petrov', 'e4 e5 Nf3 Nf6 Nxe5 {Lo que ya juegas: 59 % de puntos. | f3e5v} d6 Nf3 {Vuelve antes de que te lo coman. | e5f3v} Nxe4 d4 d5 Bd3 {Atacas el caballo de e4. | d3e4r} Be7 O-O {Igualado y sano. Luego c4 contra d5. | c2c4o}'],
  ['Petrov con 3…Cxe4?', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 {El error típico. | e4 e8} Qe2 {Atacas el caballo, y detrás está su rey. | e2e4r e4e8o} Nf6 {Si se va el caballo… | f6} Nc6+ {¡Jaque descubierto y ataque a la dama! | e2e8r c6d8r} Be7 Nxd8 {Dama ganada. | d8}'],
  ['2…Ac5?: se dejan el peón', 'e4 e5 Nf3 Bc5 Nxe5 {¡Cómelo! Sueles jugar d4 aquí, pero e5 está gratis. | f3e5v} Qe7 d4 {Defiendes y echas al alfil. | d4e5v d4c5r}'],
  ['2…Df6: dama temprana', 'e4 e5 Nf3 Qf6 Nc3 {Amenazas Cd5 contra la dama y c7. | c3d5o d5f6r d5c7r} c6 d4 {Abres el centro con su dama en medio. | d4e5r}'],
  ['2…d6: la Philidor', 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 {Defiendes e4. | c3e4v} Be7 Bf4 O-O Qd2 {Preparas el enroque largo y avanzar los peones del lado de su rey. | d2h6o}'],
  ['2…f6?: ¡castígalo!', 'e4 e5 Nf3 f6 Nxe5 {¡Sí! Regalas el caballo porque su rey queda abierto. | d1h5v h5e8r} fxe5 Qh5+ {Si tapa con g6, Dxe5+ ataca rey y torre a la vez. | h5e8r h5e5o} Ke7 Qxe5+ Kf7 Bc4+ {Todas las piezas con jaque. | c4f7r} d5 Bxd5+ Kg6 h4 {La amenaza es h5+. Su rey no tiene dónde esconderse. | h4h5r g6}']
  ] },

{ id: 'e4-resto', grupo: 'fijo', color: 0, nombre: 'Si no juegan 1…e5', dicho: 'Contra otras defensas', contra: '1.e4 y otra cosa', pre: 'e4',
  por: 'Lo demás con ideas parecidas a la Escocesa: peones en e4 y d4 y a desarrollar. Contra la Francesa y la Caro-Kann cambio lo que juegas: el cambio en d5 te da solo el 43-45 %.',
  plan: ['Contra casi todo: d4 y, si te atacan e4, avanza a e5.', 'Con el peón en e5 atacas en el lado del rey.', 'Contra la Siciliana, siempre Cf3, d4, Cxd4, Cc3 y Ae2: el mismo montaje contra todo.'],
  truco: 'Peones en e4 y d4, y a desarrollar.',
  ojo: 'Si tienes peones en e5 y d4, el rival atacará d4. Cuéntale los defensores en cada jugada.',
  mapa: [
    ['Qxd5', 'd4', 'Escandinava: centro primero, y echas a la dama más tarde.', 'Escandinava: 2…Dxd5', 76],
    ['c6', 'd4', 'Contra la Caro-Kann: centro y luego avance a e5.', 'Contra tu propia Caro-Kann', 71],
    ['e6', 'd4', 'Contra la Francesa: igual, centro y e5.', 'Francesa', 70],
    ['Nc6', 'd4', 'Siciliana: abres y recuperas con el caballo.', 'Siciliana: 2…Cc6', 37],
    ['d6', 'd4', 'Pirc: dos peones en el centro, Ae3 y Dd2.', 'Pirc y Moderna', 32]
  ],
  otras: ['Con más espacio, evita cambiar piezas: el rival está ahogado.', 'Una cadena de peones se ataca por la base. Defiende la tuya ahí.', 'Con enroques opuestos gana quien llega antes: no pierdas jugadas.'],
  lineas: [
  ['Siciliana: 2…Cc6', 'e4 c5 Nf3 Nc6 d4 {Lo que ya juegas, y muy bien: 71 % de puntos. | d2d4v} cxd4 Nxd4 {Caballo centrado, como en la Escocesa. | d4} Nf6 Nc3 {Defiendes e4. | c3e4v} d6 Be2 {Desarrollo tranquilo y enroque. | e2 g1}'],
  ['Siciliana: 2…d6 y …g6', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 {Siempre lo mismo: caballo a c3 para sostener e4. | c3e4v} g6 Be2 {Aquí vas al 47 %: juega sencillo y enrócate. | e2} Bg7 O-O O-O Be3 {Refuerzas d4 contra su alfil. | e3d4v g7d4r} Nc6 f4 {Luego a por el rey con f5. | f4f5o}'],
  ['Siciliana: 2…d6 y …a6', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 {El mismo montaje contra todo. | e2} e5 Nb3 {El caballo se retira y deja libre d5 como objetivo. | b3 d5} Be7 O-O O-O Be3 {Vigilas d5. | c3d5v e4d5v}'],
  ['Siciliana: 2…e6', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be2 {Sin líos: desarrollo. | e2} a6 O-O Nf6 Be3 {Todo fuera. Luego f4. | f2f4o}'],
  ['Francesa', 'e4 e6 d4 {Mejor que tu 2.Cf3 de siempre. | d4 e4} d5 e5 {Ganas espacio y encierras su alfil de c8. | c8 e5} c5 c3 {Cadena de peones: c3 defiende d4 y d4 defiende e5. | c3d4v d4e5v} Nc6 Nf3 Qb6 a3 {Preparas b4 para ganar espacio en ese lado. | b2b4o} c4 Nbd2 {Su centro ya no presiona: tienes las manos libres en el lado del rey. | f3 h7}'],
  ['Francesa con 5…Ad7', 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2 {Desarrollo tranquilo. | e2} Nge7 O-O {Rey seguro primero. | g1}'],
  ['Contra tu propia Caro-Kann', 'e4 c6 d4 d5 e5 Bf5 Nf3 {Sin prisa: no intentes cazar el alfil. | f5} e6 Be2 c5 Be3 {Defiendes d4, que es donde te van a atacar. | e3d4v c5d4r}'],
  ['Escandinava: 2…Dxd5', 'e4 d5 exd5 Qxd5 d4 {Lo que ya juegas: centro primero (57 %). | d4} Nf6 Nf3 Bg4 Be2 {Te quitas la clavada. | e2f3v} e6 O-O Be7 h3 {Primero preguntas al alfil. | h3g4r} Bh5 c4 {Y ahora echas a la dama. | c4d5r}'],
  ['Escandinava: 3…Cc6', 'e4 d5 exd5 Qxd5 d4 Nc6 Nf3 {Defiendes d4. | f3d4v} Bg4 Be2 {Rompes la clavada. | e2f3v} O-O-O c4 {Echas a la dama y ganas espacio. | c4d5r} Qf5 Be3 {Refuerzas d4 contra la torre. | e3d4v d8d4r}'],
  ['Escandinava: 2…Cf6', 'e4 d5 exd5 Nf6 d4 {No te aferres al peón de d5: lo que quieres es el centro. | d4} Nxd5 Nf3 g6 c4 {Echas al caballo. | c4d5r} Nb6 Nc3 {Más espacio y mejor desarrollo. | c4 d4}'],
  ['Pirc y Moderna', 'e4 d6 d4 Nf6 Nc3 g6 Be3 {La receta contra el alfil de g7: Ae3, Dd2 y a por el rey. | e3h6o} Bg7 Qd2 O-O O-O-O {Enroques opuestos: gana quien ataque antes. | c1 g8} c6 f3 {Sujetas e4 y evitas …Cg4. | f3g4v f3e4v} b5 h4 {¡Al ataque! | h4h5r g8}'],
  ['Moderna: 1…g6', 'e4 g6 d4 Bg7 Nc3 {Los dos peones y a desarrollar. | c3e4v} d6 Be3 {La misma receta: Dd2 y enroque largo. | d1d2o e3h6o}'],
  ['Alekhine: 1…Cf6', 'e4 Nf6 e5 {Acepta la invitación. | e5f6r} Nd5 d4 d6 Nf3 Bg4 Be2 {Te quitas la clavada. | e2f3v} e6 O-O {Más espacio y rey a salvo. | e5 d4}']
  ] },

{ id: 'carokann', grupo: 'fijo', color: 1, nombre: 'Caro-Kann', contra: '1.e4', pre: 'e4 c6',
  por: 'La elegiste tú y es tu mejor arma: 54 % de puntos contra 1.e4. He dejado lo que ya juegas bien y arreglado donde pierdes.',
  plan: ['…c6, …d5 y el alfil de c8 fuera ANTES de jugar …e6.', 'Si avanzan a e5, golpea enseguida con …c5 y suma piezas contra d4.', 'Cambia piezas: en los finales tu estructura suele ser mejor.'],
  truco: '¿Ya ha salido el alfil de c8? Entonces …e6.',
  ojo: 'El error más típico: jugar …e6 con el alfil todavía en c8. Pregúntate antes: ¿ya ha salido?',
  mapa: [
    ['d4', 'Bg4', 'La más repetida: clavas el caballo y presionas d4.', '2.Cf3 y cambio: la más repetida', 56],
    ['e5', 'c5', 'Contra el avance: golpeas la base de su cadena.', 'Avance: 3…c5 y 4.c3', 69],
    ['Nf3', 'cxd4', 'Cambia antes de sacar el alfil: aquí pierdes puntos.', 'Avance: 3…c5 y 4.c3', 18],
    ['Bb3', 'Nf6', 'Contra 2.Ac4: ya tienes el centro, desarróllate.', '2.Ac4 y 4.Ab3', 27],
    ['Nxe4', 'Bf5', 'Clásica: alfil fuera atacando el caballo.', 'Clásica: 3.Cc3', 12],
    ['Bb5+', 'Bd7', 'Cambias alfiles y se acaba la presión.', '2.Ac4 y 4.Ab5+', 11]
  ],
  otras: ['Saca el alfil malo antes de encerrarlo con tus peones.', 'Contra un peón aislado: bloquéalo con un caballo y luego atácalo.', 'Si te atacan por un lado, responde en el centro.'],
  lineas: [
  ['Avance: 3…c5 y 4.c3', CK + 'e5 c5 {Lo que ya juegas siempre: 57 % en 69 partidas. | c5d4r} c3 Nc6 {Segundo atacante contra d4. | c6d4r} Nf3 cxd4 {Cambia ANTES de sacar el alfil. Con 5…Ag4 vas al 34 %. | c5d4v} cxd4 Bg4 {Ahora sí: clavas al defensor de d4. | g4d1r c6d4r} Be2 e6 {El alfil ya está fuera; cierra con …e6. | e6d5v} O-O Nge7 {Y a f5, contra d4. | e7f5o f5d4r}'],
  ['Avance: 5.Ab5', CK + 'e5 c5 c3 Nc6 Bb5 Bd7 {Rompes la clavada. | d7b5v} Nf3 e6 {Sólido, y sigues atacando d4. | c5d4r}'],
  ['Avance: 3…c5 y 4.Cf3', CK + 'e5 c5 Nf3 cxd4 {Quitas el peón que sostiene e5. | c5d4v} Nxd4 Nc6 {Atacas d4 y e5. | c6d4r c6e5r} Bb5 Bd7 {Sin prisa: rompes la clavada y desarrollas. | d7b5r} Nxc6 bxc6 {Más peones en el centro y columna b para tu torre. | c6d5v a8b8o} Bd3 e6 {Firme. Luego …c5 y …Ce7. | c6c5o g8e7o}'],
  ['Avance: 3…c5 y 4.dxc5', CK + 'e5 c5 dxc5 e6 {Vas a recuperar el peón con el alfil. | f8c5v} Nf3 Bxc5 Bd3 Nc6 {Presionas e5. | c6e5r} O-O Nge7 {Desarrollo sano; vigila el sacrificio en h7. | d3h7r}'],
  ['Cambio: 4.Ad3', CK + 'exd5 cxd5 Bd3 Nc6 {Atacas d4. | c6d4r} c3 Nf6 Bf4 Bg4 {Otra vez el alfil fuera antes de …e6. | c8g4v} Qb3 {Ataca b7. | b3b7r} Qd7 {Defiendes b7 y sigues. | d7b7v} Nd2 e6 Ngf3 Bxf3 Nxf3 Bd6 {Cambias su otro alfil bueno. Luego enroque y …b5-b4. | d6f4v b7b5o}'],
  ['2.Cf3 y cambio: la más repetida', 'e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4 {Lo que ya juegas. Clavas el caballo que defiende d4. | g4d1r} Be2 e6 {No regales el alfil con …Axf3: mantén la presión. | e6d5v g4f3o} O-O Nc6 {Segundo atacante contra d4. | c6d4r} c3 Bd6 {Mira a h2. Luego …Cge7 y enroque. | d6h2r g8e7o}'],
  ['2.Cf3 y cambio con h3', 'e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4 h3 Bxf3 {Aquí sí se cambia: te lo han preguntado. | g4f3v} Qxf3 Nc6 {Atacas d4. | c6d4r} Be3 e6 {Sólido. | e6d5v}'],
  ['2.Cf3 y avance', 'e4 c6 Nf3 d5 e5 Bg4 {El alfil sale antes de …e6. | c8g4v} d4 e6 Be2 c5 {La ruptura de siempre. | c5d4r}'],
  ['Panov: 4.c4', CK + 'exd5 cxd5 c4 Nf6 Nc3 e6 {Aquí sí se juega …e6 pronto: hay que sostener d5. | e6d5v c4d5r} Nf3 Bb4 {Clavas el caballo que ataca d5. | b4e1r c3} cxd5 Nxd5 {Tu caballo bloquea el peón aislado de d4. Ese peón es tu objetivo. | d5 d4}'],
  ['Cambio: 4.Cc3', CK + 'exd5 cxd5 Nc3 Nf6 {Defiendes d5 desarrollando. | f6d5v} Nf3 Nc6 {Y luego …Ag4. | c6d4r c8g4o}'],
  ['Clásica: 3.Cc3', CK + 'Nc3 dxe4 Nxe4 Bf5 {Atacas el caballo al sacar el alfil. | f5e4r} Ng3 Bg6 h4 {Amenaza h5. | h4h5r} h6 {Dale una casilla al alfil en h7. | g6h7v} Nf3 Nd7 {Controlas e5 para que no entre su caballo. | d7e5v} h5 Bh7 Bd3 Bxd3 Qxd3 e6 {Sólido como una roca. Luego …Cgf6 y …Ae7. | g8f6o}'],
  ['Clásica: 5.Ad3?', CK + 'Nc3 dxe4 Nxe4 Bf5 Bd3 {Se olvida de d4. | d8d4v} Qxd4 {¡Peón gratis! | d4} Nf3 Qd8 {Vuelve a casa sin miedo: tienes un peón de más. | d8}'],
  ['Fantasía: 3.f3', CK + 'f3 dxe4 fxe4 e5 {Golpe en el centro aprovechando que f2 está abierta. | e5d4r} Nf3 Bg4 {Clavas el caballo. | g4d1r} c3 Nd7 {Sostienes e5. | d7e5v} Bc4 Bd6 {Protege e5 y prepara …Cgf6. ¡No juegues ya …Cgf6: Axf7+! | d6e5v c4f7r}'],
  ['Fantasía: 5.dxe5??', CK + 'f3 dxe4 fxe4 e5 dxe5 {El error típico. | d8h4v h4e1r} Qh4+ {¡Jaque! Si g3, cae e4 y luego la torre. | h4e1r h4e4o} g3 Qxe4+ {Ataca rey y torre a la vez. | e4e1r e4h1r} Qe2 Qxh1 {Torre de ventaja. | h1}'],
  ['Dos caballos: 2.Cc3 y 3.Cf3', 'e4 c6 Nc3 d5 Nf3 Bg4 {Aquí el alfil va a g4: con …Af5 te ganarían tiempos. | c8g4v} h3 Bxf3 {Cambia sin dudar. | g4f3v} Qxf3 e6 {Estructura perfecta y sin alfil malo. | e6d5v}'],
  ['2.d3: el plan tranquilo', 'e4 c6 d3 d5 Nd2 e5 {Si no ocupan el centro, ocúpalo tú. | d5 e5} Ngf3 Bd6 {Defiendes e5. | d6e5v} g3 Nf6 Bg2 O-O {Juega cómodo: luego …Te8. | f8e8o}'],
  ['2.Ac4 y 4.Ab3', 'e4 c6 Bc4 d5 {Atacas el alfil y el peón a la vez. | d5c4r d5e4r} exd5 cxd5 Bb3 Nf6 {Lo que ya juegas: 67 %. | f6d5v} d4 Nc6 {Desarrollo y presión en d4. | c6d4r} Nf3 e6 {Firme. Luego …Ae7 y enroque. | f8e7o}'],
  ['2.Ac4 y 4.Ab5+', 'e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Bd7 {Tu …Cc6 no es mala jugada, pero sacas el 39 %. Así cambias alfiles y se acabó su presión. | d7b5v} Bxd7+ Nxd7 {Desarrollas al recapturar. | b8d7v} d4 e6 {Sin alfil malo y con el centro firme. | e6d5v}'],
  ['2.f4: el avance de peones', 'e4 c6 f4 d5 e5 Bf5 {Fuera antes de …e6. | c8f5v} Nf3 e6 d4 c5 {Contra la base de la cadena. | c5d4r}']
  ] },

{ id: 'contra-d4', grupo: 'fijo', color: 1, nombre: 'Contra 1.d4 y el resto', dicho: 'Contra d4 y el resto', contra: '1.d4, 1.c4, 1.Cf3', pre: 'd4 d5', clase: 2,
  por: 'Contra 1.d4 juegas cada vez una cosa (…d5, …Cf6, …f5, …c6) y sacas el 48 %. Aquí tienes una sola respuesta, la de tu clase 2.',
  plan: ['…d5, …e6, …Cf6, …Ae7 y enroque: casi siempre en ese orden.', 'Contra el Gambito de Dama, libera tu alfil de c8 con …c6, …dxc4, …Cd5 y …e5.', 'Contra Londres y Colle, golpea con …c5 y saca el caballo a c6.'],
  truco: 'd5 es tu ancla: siempre defendida.',
  ojo: 'Si comes en c4, no intentes guardar el peón con …b5: pierdes la torre de a8.',
  mapa: [
    ['c4', 'e6', 'Defiendes d5 y montas …Cf6, …Ae7 y enroque.', 'Gambito de Dama: el plan entero', 37],
    ['Bf4', 'Nf6', 'Contra el Londres: …e6, …c5 y …Ad6 para cambiar su alfil.', 'Londres: 2.Af4', 29],
    ['e3', 'd5', 'Contra 1.e3, el mismo montaje.', '1.e3', 30],
    ['c4', 'e5', 'Contra la Inglesa, ocupa tú el centro.', 'Inglesa: 1.c4', 20],
    ['Nf3', 'd5', 'Contra la Réti, lo mismo: …d5, …Cf6, …e6.', 'Réti: 1.Cf3', 17]
  ],
  otras: ['Un montaje que conoces ahorra reloj: guárdalo para el medio juego.', 'Si estás apretado, cambia piezas para respirar.', 'Una clavada contra la dama no es absoluta: busca un jaque intermedio.'],
  lineas: [
  ['Gambito de Dama: el plan entero', GD + 'Bg5 Nbd7 {Invitas a la trampa del elefante. | b8d7v} e3 Be7 {Rompes la clavada. | e7f6v} Nf3 O-O Rc1 c6 {Refuerzas d5. | c6d5v} Bd3 dxc4 {Ahora sí: su alfil ya gastó una jugada. | d5c4v} Bxc4 Nd5 {Cambias piezas para respirar. | d5c3v e7g5v} Bxe7 Qxe7 O-O Nxc3 Rxc3 e5 {¡Conseguido! El alfil de c8 ya puede salir. | e5d4v}'],
  ['La trampa del elefante', GD + 'Bg5 Nbd7 cxd5 exd5 Nxd5 {Cree que tu caballo está clavado. | g5d8r} Nxd5 {¡Regalas la dama! | f8b4o b4e1r} Bxd8 Bb4+ {Solo puede tapar con la dama. | b4e1v} Qd2 Bxd2+ Kxd2 Kxd8 {Ganas un caballo entero. | d8}'],
  ['Gambito de Dama: cambio en d5', GD + 'cxd5 exd5 {Tu alfil de c8 queda libre. | c8f5o} Bg5 Be7 e3 c6 {Sostienes d5. | c6d5v} Bd3 Nbd7 Nf3 O-O {Sigue con …Te8 y …Cf8. | f8e8o d7f8o}'],
  ['Catalana: 4.g3', 'd4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4 {Aquí sí puedes comer: su alfil ya no puede recapturar. | d5c4v} Qc2 a6 {Amenazas guardar el peón con …b5. | b7b5o}'],
  ['Londres: 2.Af4', 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 {Golpea el centro. | c5d4r} c3 Nc6 Nbd2 Bd6 {Cambia su mejor pieza. | d6f4v} Bg3 O-O {Igualado y sin problemas. | g8}'],
  ['Colle: 2.Cf3 y 3.e3', 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 O-O Bd6 {Montaje en espejo, preparado para …e5. | e6e5o d6e5v c6e5v}'],
  ['Blackmar: 2.e4', 'd4 d5 e4 dxe4 {Come. | d5e4v} Nc3 Nf6 f3 exf3 Nxf3 e6 {Un peón de más y sólido. Ahora …Ae7 y enroque. | f8e7o}'],
  ['1.e3', 'e3 d5 {El mismo montaje que contra d4. | d5} d4 Nf6 Nf3 e6 {Y sigue …c5, …Cc6 y …Ad6. | c7c5o f8d6o}'],
  ['Inglesa: 1.c4', 'c4 e5 {Lo que ya juegas, y te va de maravilla (90 %). | e5d4v} Nc3 Nf6 g3 d5 {Abres el centro con piezas activas. | d5c4r} cxd5 Nxd5 Bg2 Nb6 {Apartas el caballo del alfil. | g2b7r b6}'],
  ['Réti: 1.Cf3', 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 {Espacio en el lado de dama: ese es tu lado. | c5 b7b5o}']
  ] },

/* ═════════ PARA IR CAMBIANDO ═════════ */
{ id: 'gambito-escoces', grupo: 'cambiante', color: 0, nombre: 'Gambito Escocés', contra: '1.e4 e5', pre: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4',
  por: 'Empieza igual que tu Escocesa y cambia en la jugada 4: aprendes algo nuevo sin partir de cero.',
  plan: ['En vez de recuperar el peón, desarrollas el alfil contra f7.', 'Si juegan …Cf6, avanzas a e5.', 'Quieres abrir líneas antes de que se enroquen.'],
  truco: 'Cada jugada, una amenaza.',
  ojo: 'Has dado un peón: si gastas jugadas sin amenazar nada, te lo guardan.',
  mapa: [
    ['Nf6', 'e5', 'Atacas el caballo antes de recuperar el peón.', '4…Cf6: la principal', 0],
    ['Bc5', 'c3', 'Preparas d4 otra vez y abres líneas.', '4…Ac5 y 5…Cf6', 0],
    ['dxc3', 'Bxf7+', 'El truco: recuperas la pieza con jaque doble.', '4…Ac5 y 5…dxc3', 0]
  ],
  otras: ['Un peón por dos jugadas de desarrollo suele valer la pena.', 'Alfil en c4 y rey sin enrocar: mira siempre f7.'],
  lineas: [
  ['4…Cf6: la principal', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 {Dejas el peón y miras a f7. | c4f7r} Nf6 e5 {Atacas el caballo. | e5f6r} d5 Bb5 {Clavas el caballo de c6. | b5e8r} Ne4 Nxd4 {Recuperas el peón y atacas c6 dos veces. | d4c6r b5c6r} Bd7 Bxc6 bxc6 O-O {Buen centro y rey seguro. Luego f3. | f2f3o f3e4r}'],
  ['4…Ac5 y 5…dxc3', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 dxc3 Bxf7+ {¡Truco! | c4f7r d1d5o} Kxf7 Qd5+ {Doble: rey y alfil de c5. | d5f7r d5c5r} Kf8 Qxc5+ {Recuperas la pieza y su rey ya no se enroca. | c5f8r} Qe7 Qxe7+ Ngxe7 Nxc3 {Final igualado y fácil de jugar. | c3}'],
  ['4…Ac5 y 5…Cf6', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 Nf6 e5 {Otra vez el avance. | e5f6r} d5 Bb5 Ne4 cxd4 {Centro fuerte y atacas el alfil. | d4c5r d4e5v} Bb6 Nc3 {Pones en duda su caballo de e4. | c3e4r}']
  ] },
{ id: 'italiana', grupo: 'cambiante', color: 0, nombre: 'Italiana tranquila', contra: '1.e4 e5', pre: 'e4 e5 Nf3 Nc6 Bc4',
  por: 'La otra cara de tu clase 1: menos choques al principio y más partida de planes.',
  plan: ['Ac4, c3, d3 y enroque.', 'Caballo de b1 a d2, f1 y g3.', 'Cuando estés listo, d4.'],
  truco: 'c3, d3, enroque y luego d4.',
  ojo: 'No corras con Cg5 si f7 está bien defendido.',
  mapa: [
    ['Bc5', 'c3', 'Preparas d4 y guardas el alfil.', '3…Ac5', 0],
    ['Nf6', 'd3', 'Defiendes e4 y montas tu plan.', '3…Cf6', 0],
    ['Nd4', 'Nxd4', 'No caigas en la trampa: cambia.', '3…Cd4: la trampa', 0]
  ],
  otras: ['Si no hay táctica, mejora tu peor pieza.', 'Antes de comer un peón gratis, mira qué jaques quedan.'],
  lineas: [
  ['3…Ac5', 'e4 e5 Nf3 Nc6 Bc4 {Mira a f7. | c4f7r} Bc5 c3 {Preparas d4 y das una casilla al alfil en c2. | d2d4o} Nf6 d3 {Sostienes e4. | d3e4v} d6 O-O O-O Re1 a6 Bb3 {Guardas el alfil antes de …Ca5. | c4b3v}'],
  ['3…Cf6', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 {Tranquilo: defiendes e4. | d3e4v} Be7 O-O O-O Re1 d6 c3 {El mismo montaje de siempre. | d3d4o}'],
  ['3…Cd4: la trampa', 'e4 e5 Nf3 Nc6 Bc4 Nd4 {Quiere que comas en e5: Cxe5?? Dg5 y sufres. | f3e5r d8g5r} Nxd4 {Cambia y listo. | f3d4v} exd4 O-O {Vas por delante en desarrollo. | g1}']
  ] },
{ id: 'londres', grupo: 'cambiante', color: 0, nombre: 'Sistema Londres', contra: 'cualquier cosa', pre: 'd4 d5 Bf4',
  por: 'Para salir de 1.e4: el mismo montaje contra casi todo y poca memoria.',
  plan: ['d4, Af4, e3, c3, Cd2, Cf3 y Ad3.', 'Caballo a e5 y ataque en el lado del rey.', 'Si te atacan b2 con …Db6, contesta Db3.'],
  truco: 'El alfil sale antes de e3.',
  ojo: 'Saca el alfil a f4 antes de jugar e3, o se queda encerrado.',
  mapa: [
    ['Nc6', 'Nd2', 'La pirámide y tus piezas detrás.', 'Contra …d5', 0],
    ['Qb6', 'Qb3', 'Defiendes b2 y ofreces el cambio.', 'Contra …Db6', 0],
    ['g6', 'e3', 'El mismo montaje contra la India de Rey.', 'Contra la India de Rey', 0]
  ],
  otras: ['Saca el alfil antes de cerrar con peones: igual que en tu Caro-Kann.', 'Alfil en d3 y caballo en e5 apuntan juntos al enroque.'],
  lineas: [
  ['Contra …d5', 'd4 d5 Bf4 {El alfil sale antes de e3. | c1f4v} Nf6 e3 c5 c3 {La pirámide: c3, d4, e3. | c3d4v e3d4v} Nc6 Nd2 e6 Ngf3 Bd6 Bg3 {Que cambien ellos: te abren la columna h. | h1h7o} O-O Bd3 {Apuntas a h7. | d3h7r}'],
  ['Contra …Db6', 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 {Ataca b2. | b6b2r} Qb3 {Defiendes y ofreces el cambio. | b3b2v b3b6v}'],
  ['Contra la India de Rey', 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 {Casilla para tu alfil si te lo atacan. | f4h2v} Nbd7 O-O {Y luego c4. | c2c4o}']
  ] },
{ id: 'vienesa', grupo: 'cambiante', color: 0, nombre: 'Vienesa con f4', contra: '1.e4 e5', pre: 'e4 e5 Nc3',
  por: 'Agresiva y con trampas: buena para blitz, donde el rival tiene que pensar.',
  plan: ['Cc3 primero y f4 después.', 'Abrir la columna f para tu torre.', 'Si comen en f4, avanza e5.'],
  truco: 'Con f4, vigila el jaque en h4.',
  ojo: 'Con f4 debilitas tu rey: vigila siempre …Dh4+.',
  mapa: [
    ['Nf6', 'f4', 'La ruptura que abre tu columna f.', '2…Cf6 3.f4 d5', 0],
    ['exf4', 'e5', 'El caballo se queda sin casilla.', '3…exf4?', 0],
    ['Nc6', 'Bc4', 'Montaje tranquilo, con f4 para luego.', '2…Cc6', 0]
  ],
  otras: ['Un caballo sin casillas es un objetivo.', 'Si mueves el peón de f, vigila los jaques en la diagonal h4-e1.'],
  lineas: [
  ['2…Cf6 3.f4 d5', 'e4 e5 Nc3 Nf6 f4 {La ruptura. | f4e5r} d5 fxe5 Nxe4 Nf3 {Desarrollas y evitas …Dh4+. | f3h4v} Be7 d4 {Centro fuerte. | d4 e5} O-O Bd3 {Atacas el caballo y miras a h7. | d3e4r d3h7o}'],
  ['3…exf4?', 'e4 e5 Nc3 Nf6 f4 exf4 e5 {El caballo no tiene buena casilla. | e5f6r} Qe7 Qe2 {Desclavas y sigues atacando. | e2e5v} Ng8 {¡De vuelta a casa! | g8} Nf3 {Te sobran jugadas de desarrollo. | f3 e5}'],
  ['2…Cc6', 'e4 e5 Nc3 Nc6 Bc4 Nf6 d3 {Montaje sólido; f4 puede llegar luego. | f2f4o d3e4v} Bc5 Na4 {Vas a cambiar su alfil bueno. | a4c5r}']
  ] },

{ id: 'e5', grupo: 'cambiante', color: 1, nombre: '1…e5 clásico', dicho: 'Peón a e5 clásico', contra: '1.e4', pre: 'e4 e5', clase: 1,
  por: 'Ya viste la Italiana con negras en tu clase 1. Te enseña a jugar posiciones abiertas.',
  plan: ['…e5, …Cc6, …Cf6 y enroque.', 'Vigila f7 hasta que te enroques.', 'La ruptura que buscas es …d5.'],
  truco: '¿Quién ataca f7?',
  ojo: 'Tras 4.Cg5 d5 5.exd5, nunca …Cxd5: juega …Ca5.',
  mapa: [
    ['exd5', 'Na5', 'La jugada que hay que saber: nunca …Cxd5.', 'Italiana con 4.Cg5', 0],
    ['d3', 'Bc5', 'Desarrollo sano mirando a f2.', 'Italiana tranquila', 0],
    ['Bb5', 'a6', 'Preguntas al alfil.', 'Española', 0],
    ['Nxd4', 'Nf6', 'Contra tu Escocesa: atacas e4.', 'Contra la Escocesa', 0]
  ],
  otras: ['Dos atacantes contra f7: corta la diagonal con …d5.', 'Ganar tiempo atacando piezas vale tanto como un peón.'],
  lineas: [
  ['Italiana con 4.Cg5', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 {Dos piezas contra f7. | g5f7r c4f7r} d5 {Cortas la diagonal. | d5c4v} exd5 Na5 {¡No recaptures con el caballo! | a5c4v} Bb5+ c6 dxc6 bxc6 Be2 h6 {Un peón menos, pero ganas tiempos. | h6g5v}'],
  ['Italiana tranquila', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 {Tu alfil también mira a f2. | c5f2o} c3 d6 O-O O-O {Y …a6 para guardar el alfil en a7. | a7a6o}'],
  ['Española', 'e4 e5 Nf3 Nc6 Bb5 a6 {Pregúntale al alfil. | a6b5v} Ba4 Nf6 O-O Be7 Re1 {Ahora sí amenaza e5. | f3e5r} b5 {Echas al alfil para siempre. | b5a4v} Bb3 d6 {Sólido. Luego enroque. | d6e5v}'],
  ['Contra la Escocesa', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 {La defensa que más te molesta a ti con blancas. | f6e4r} Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6 {Presionas c4. | a6c4r}'],
  ['Gambito de Rey', 'e4 e5 f4 exf4 {Acéptalo. | e5f4v} Nf3 d5 {Devuelves el peón y te desarrollas. | d5e4r} exd5 Nf6 {Sin problemas. | f6d5v}']
  ] },
{ id: 'carokann-af5', grupo: 'cambiante', color: 1, nombre: 'Caro-Kann con 3…Af5', dicho: 'Caro-Kann con alfil a f5', contra: '1.e4', pre: 'e4 c6 d4 d5 e5 Bf5',
  por: 'La otra respuesta al avance. Tu …c5 es igual de buena; esta es más sólida y la que verás en la mayoría de los vídeos.',
  plan: ['El alfil a f5 antes de …e6.', '…e6 y después …c5 contra d4.', 'Si te persiguen el alfil con peones, frena con …h5.'],
  truco: 'El alfil sale antes de e6.',
  ojo: 'Después de 4.h4, ¡…h5! Con 4…e6 llega g4 y pasas apuros.',
  mapa: [
    ['Nf3', 'e6', 'Alfil fuera y ahora sí cierras.', 'Avance: 4.Cf3', 0],
    ['h4', 'h5', 'Frenas sus peones.', 'Avance: 4.h4', 0],
    ['Bd3', 'Bxd3', 'Cambias su alfil bueno.', 'Avance: 4.Ad3', 0]
  ],
  otras: ['Cambia el alfil bueno del rival por el tuyo malo.', 'Ante peones que avanzan contra tu alfil, dale una casilla de retirada.'],
  lineas: [
  ['Avance: 4.Cf3', CK + 'e5 Bf5 {El alfil sale antes de …e6. Esto es media Caro-Kann. | c8f5v} Nf3 e6 Be2 c5 {Atacas la base de su cadena. | c5d4r} Be3 cxd4 Nxd4 Ne7 {Defiendes el alfil. Si te lo cambian, recapturas con el caballo. | e7f5v}'],
  ['Avance: 4.h4', CK + 'e5 Bf5 h4 {Amenaza g4 y h5 para cazar tu alfil. | g2g4r h4h5r} h5 {Frenas en seco sus peones. ¡Con 4…e6? 5.g4 pasas apuros! | h5g4v} Bd3 Bxd3 Qxd3 e6 {Sin tu alfil «malo» y con una posición muy sólida. | e6d5v}'],
  ['Avance: 4.Cc3 y 5.g4', CK + 'e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 {Si te atacan por un lado, golpea el centro. | c5d4r} h4 h5 {Le das una casilla a tu alfil y paras los peones. | h5g4v}'],
  ['Avance: 4.Ad3', CK + 'e5 Bf5 Bd3 Bxd3 {Encantado: es su alfil bueno. | f5d3v} Qxd3 e6 Nf3 Qb6 {Miras a b2 y d4, y preparas …Da6. | b6b2r b6d4r b6a6o} O-O Qa6 {Ofreces cambiar damas. En el final estás muy cómodo. | a6d3v}']
  ] },
{ id: 'eslava', grupo: 'cambiante', color: 1, nombre: 'Eslava', contra: '1.d4', pre: 'd4 d5 c4 c6',
  por: 'Prima hermana de tu Caro-Kann: …c6 y …d5, con el alfil de c8 libre.',
  plan: ['…c6 y …d5: d5 defendido sin encerrar el alfil.', '…dxc4 y …Af5 en el momento justo.', 'Luego …e6, …Ab4 y enroque.'],
  truco: 'd5 defendido y el alfil libre.',
  ojo: 'Si juegan a4 es para que no puedas defender c4 con …b5.',
  mapa: [
    ['Nc3', 'dxc4', 'Comes cuando ya amenazas …b5.', 'Principal', 0],
    ['a4', 'Bf5', 'El alfil sale fuera de la cadena.', 'Principal', 0],
    ['e3', 'Bf5', 'En el cambio, copias su montaje.', 'Cambio', 0]
  ],
  otras: ['Una casilla que un peón ya no controla es buena para tus piezas.', 'En posiciones simétricas, no tengas prisa.'],
  lineas: [
  ['Principal', 'd4 d5 c4 c6 {Defiendes d5 como en la Caro-Kann. | c6d5v} Nf3 Nf6 Nc3 dxc4 {Amenazas …b5. | b7b5o} a4 Bf5 {El alfil, fuera. | c8f5v} e3 e6 Bxc4 Bb4 {Aprovechas la casilla que dejó a4. | b4c3v} O-O O-O {Muy sólido. | g8}'],
  ['Cambio', 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 {Copias su montaje sin miedo. | c8f5v} Nf3 e6 {Igualado. | e6d5v}']
  ] },
{ id: 'india-rey', grupo: 'cambiante', color: 1, nombre: 'India de Rey', contra: '1.d4', pre: 'd4 Nf6 c4 g6',
  por: 'Para cuando quieras atacar con negras: les dejas el centro y luego lo revientas.',
  plan: ['…Cf6, …g6, …Ag7, …d6 y enroque, contra casi todo menos 1.e4.', '…e5 cuando estés enrocado.', 'Si cierran con d5, ataca con …f5.'],
  truco: 'Primero enroque, luego e5.',
  ojo: 'Es de doble filo: si no atacas, su espacio te ahoga.',
  mapa: [
    ['Be2', 'e5', 'Enrocado ya, rompes el centro.', 'Principal', 0],
    ['d5', 'Ne7', 'Centro cerrado: preparas …f5.', 'Principal', 0],
    ['Be3', 'c5', 'Contra la Sämisch, rompe con …c5.', 'Sämisch: 5.f3', 0]
  ],
  otras: ['Con el centro cerrado se ataca por los lados, hacia donde apuntan tus peones.', 'Dejar el centro al rival solo vale si luego lo golpeas.'],
  lineas: [
  ['Principal', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 {Paras e5. | d6e5v} Nf3 O-O Be2 e5 {La ruptura. | e5d4r} O-O Nc6 {Obligas a decidir. | c6d4r} d5 Ne7 {Ahora …Cd7 y …f5. | f7f5o f5e4r}'],
  ['Sämisch: 5.f3', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 c5 {Aquí mejor …c5: abres la diagonal de tu alfil. | g7b2o c5d4r}'],
  ['Contra el Londres', 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 d6 {Quitas e5 a su alfil y a su caballo. | d6e5v} Be2 O-O O-O Nbd7 {Preparas …e5. | e7e5o}']
  ] },
{ id: 'escandinava', grupo: 'cambiante', color: 1, nombre: 'Escandinava', contra: '1.e4', pre: 'e4 d5',
  por: 'La estructura es casi la de tu Caro-Kann (…c6 y …e6), pero tú mandas desde la jugada 1.',
  plan: ['…d5, …Dxd5 y …Da5.', '…c6 para que tu dama tenga retirada.', 'El alfil a f5 antes de …e6.'],
  truco: 'La dama a a5 y peón a c6.',
  ojo: 'Tu dama sale pronto: mira cada jugada si te la pueden atacar.',
  mapa: [
    ['Nc3', 'Qa5', 'Tu dama se va a una casilla activa.', 'Principal: 3…Da5', 0],
    ['Nf3', 'c6', 'Le das retirada a la dama.', 'Principal: 3…Da5', 0],
    ['e5', 'Bf5', 'Caro-Kann con una jugada de más.', 'Si avanzan 2.e5', 0]
  ],
  otras: ['Si sacas la dama pronto, prepárale antes la retirada.', 'Misma estructura, mismos planes: lo de tu Caro-Kann vale aquí.'],
  lineas: [
  ['Principal: 3…Da5', 'e4 d5 {Al ataque desde el primer momento. | d5e4r} exd5 Qxd5 Nc3 Qa5 {Buena casilla: clavarás el caballo de c3 si juegan d4. | a5e1o} d4 Nf6 Nf3 c6 {Retirada para la dama. | a5c7v a5d8v} Bc4 Bf5 {Antes de …e6. | c8f5v} Bd2 e6 {Como una Caro-Kann. | e6}'],
  ['Si avanzan 2.e5', 'e4 d5 e5 Bf5 {Una Caro-Kann con ventaja: aún no has gastado …c6. | c8f5v} d4 e6 {Y ahora …c5 de una sola vez. | c7c5o}']
  ] }
];

/* ───── De texto a jugadas ───── */
// «e4 {nota | c8f5v d5} c6» → [{san, nota, flechas:[[de,a,color]], marcas:[]}]
function leerLinea(txt) {
  const out = []; let m; const re = /\{([^}]*)\}|(\S+)/g;
  while ((m = re.exec(txt))) {
    if (m[2]) { out.push({ san: m[2], nota: '', flechas: [], marcas: [] }); continue; }
    const j = out[out.length - 1]; if (!j) continue;
    const [t, d] = m[1].split('|'); j.nota = t.trim();
    for (const x of (d || '').trim().split(/\s+/).filter(Boolean)) {
      const f = /^([a-h][1-8])([a-h][1-8])([vro])$/.exec(x);
      if (f) j.flechas.push([f[1], f[2], f[3]]); else if (/^[a-h][1-8]$/.test(x)) j.marcas.push(x); else throw new Error('Marca mal escrita: ' + x);
    }
  }
  return out;
}
const API = { APERTURAS: A, leerLinea };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.RepertorioLineas = API;
})(typeof self !== 'undefined' ? self : this);
