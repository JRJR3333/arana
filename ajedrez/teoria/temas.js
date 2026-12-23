/* La teoría del profesor (lo pidió Juan): mates, finales, aperturas, táctica y estrategia para su nivel (~1476 en rápidas).
   De cada tema salen tres cosas: el vídeo en 3D (hacer.js, con la voz 1), el paso a paso de teoria.html y las prácticas.

   Un tema: tema(id, grupo, título, nombre, yo, [escena…], resumen, prácticas, extra)
     yo: 0 blancas | 1 negras (desde qué lado se ve) · resumen: tres ideas [corta, explicación]; hace la última escena
   Escena: e(truco, título, fíjate (máx. 62 letras), tono 'v'|'r'|'', posición, golpe…)
     posición: jugadas separadas por espacios desde el principio, o un FEN
   Golpe: g(voz, jugadas, señales, más)
     voz: «|palabra» hace la siguiente jugada y «*palabra» saca el siguiente grupo de señales (como en ../clases/tres/guion.js)
     jugadas: 'Nxe5? Qg5!' · señales: grupos separados por ' / ', señales por ', ': 'c4-f7 g, f7 r Débil / g1 g'
   Práctica: { t, pos, haz: 'linea' (sol: jugadas) | 'mate' | 'corona' | 'tablas' (contra Stockfish), pista, yo }
     en 'linea' juega quien es «yo» (por defecto, el que mueve) y la araña contesta.
   Todas las posiciones se comprueban con Stockfish: node ajedrez/pruebas/teoria.js --sf */
(function (root) {
'use strict';
const esFen = s => s.includes('/');
const jugadas = s => (s || '').split(/\s+/).filter(Boolean).map(x => x.replace(/^(.*?[^!?])([!?]+)$/, '$1 $2'));
const e = (truco, titulo, fijate, tono, pos, ...golpes) => Object.assign({ truco, titulo, fijate, tono, golpes }, esFen(pos) ? { desde: pos } : { pre: jugadas(pos) });
const g = (voz, an, senala, mas) => Object.assign({ voz, an: jugadas(an) }, senala ? { senala: senala.split(' / ').map(x => x.split(', ')) } : {}, mas || {});
const GRUPOS = [
  { id: 'mates', nombre: 'Jaques mate', txt: 'Rematar lo que ya está ganado.' },
  { id: 'finales', nombre: 'Finales', txt: 'Pocas piezas: aquí se ganan y se salvan partidas.' },
  { id: 'aperturas', nombre: 'Aperturas', txt: 'La idea de cada una, no listas de jugadas.' },
  { id: 'tactica', nombre: 'Táctica', txt: 'Los golpes que ganan material.' },
  { id: 'estrategia', nombre: 'Estrategia', txt: 'Qué hacer cuando no hay nada que comer.' }
];
const TEMAS = [];
function tema(id, grupo, titulo, nombre, yo, escenas, resumen, practicas, extra) { TEMAS.push(Object.assign({ id, grupo, titulo, nombre, yo, escenas, resumen, practicas: practicas || [] }, extra || {})); }
const CERCA = { cam: 'cerca' }, GENERAL = { cam: 'general' };

/* ───── Jaques mate ───── */
tema('escalera', 'mates', 'La escalera', 'Mate con dos torres', 0, [
  e('LA IDEA', 'Una corta, la otra da jaque', 'Una torre es la pared. La otra empuja.', 'v', '8/8/4k3/8/8/8/8/RR4K1 w - - 0 1',
    g('Dos torres contra un rey solo. Es el mate más fácil si haces la escalera.', '', '', GENERAL),
    g('|Torre a a5: esa fila es *una pared. El rey ya no puede bajar.', 'Ra5!', 'a5-h5 g'),
    g('El rey |se mueve, y la otra torre |da jaque. Lo empujas una fila.', 'Kd6 Rb6+')),
  e('CUIDADO', 'Si se acerca, vete lejos', 'Si el rey ataca tu torre, llévala al otro lado.', '', '8/8/1R1k4/R7/8/8/8/6K1 b - - 0 1',
    g('El rey |ataca *tu torre. No la defiendas.', 'Kc7', 'c7-b6 r'),
    g('|Llévala al otro lado, en la misma fila. Y |cuando se acerque a la otra, |igual.', 'Rh6! Kb7 Rg5!')),
  e('EL MATE', 'Sube el último escalón', 'Corta, jaque, corta, jaque… y mate.', 'v', '8/1k6/7R/6R1/8/8/8/6K1 b - - 0 1',
    g('El rey |vuelve, y tú sigues: |jaque, |sube…', 'Kc7 Rg7+ Kd8'),
    g('¡Y |torre a h8, jaque mate!', 'Rh8#!!', '', CERCA))
], [['Una corta', 'Es la pared: el rey no pasa'], ['La otra da jaque', 'Y lo empuja una fila'], ['Si se acerca', 'La torre, al otro lado']],
[{ t: 'Dé mate con las dos torres', pos: '8/8/8/3k4/8/8/8/RR4K1 w - - 0 1', haz: 'mate', pista: 'Una torre corta una fila; la otra da jaque en la siguiente.' }]);

tema('dama', 'mates', 'Rey y dama', 'Mate con la dama sin ahogar al rey', 0, [
  e('EL TRUCO', 'La dama, a salto de caballo', 'Dama a salto de caballo del rey: sin jaques.', 'v', '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
    g('No des jaques. Pon la dama *a salto de caballo de su rey.', '', 'e5 o Rey, g4 g ¡Aquí!'),
    g('|Dama a g4. El rey |se va, y tú |lo copias.', 'Qg4! Kd5 Qf4'),
    g('|Otra vez, y |otra. *Su caja es cada vez más pequeña.', 'Kc5 Qe4', 'e4-a4 g, e4-e8 g')),
  e('¡CUIDADO!', 'No lo ahogues', 'Sin jaque y sin jugadas: son tablas.', 'r', 'k7/8/8/1Q6/8/8/8/4K3 w - - 0 1',
    g('En la esquina, para de copiar. |Dama a b6 es un desastre.', 'Qb6??'),
    g('El rey no tiene *ninguna casilla, y no está en jaque. ¡Son tablas!', '', 'a7 r, b7 r, b8 r', CERCA)),
  e('EL MATE', 'Trae a tu rey', 'La dama sola no puede: necesita a su rey.', 'v', '1k6/3Q4/8/2K5/8/8/8/8 w - - 0 1',
    g('Con el rey encerrado en el borde, |acerca el tuyo.', 'Kb6!'),
    g('El rey |solo puede ir y venir, y |dama a b7: jaque mate.', 'Ka8 Qb7#!!', '', CERCA),
    g('*Tu rey protege a la dama.', '', 'b6-b7 a, b7 a Protegida', CERCA))
], [['Salto de caballo', 'La dama encierra sin dar jaques'], ['En la esquina, para', 'Déjale siempre una casilla'], ['Trae a tu rey', 'Y mate con la dama protegida']],
[{ t: 'Dé mate con rey y dama', pos: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', haz: 'mate', pista: 'Dama a salto de caballo del rey; al llegar al borde, acerque el suyo.' },
 { t: 'Remate sin ahogar', pos: 'k7/3Q4/8/2K5/8/8/8/8 w - - 0 1', haz: 'linea', sol: 'Kb6 Kb8 Qb7#', pista: 'La dama ya lo tiene encerrado: falta su rey.' }]);

tema('torre', 'mates', 'Rey y torre', 'Mate con una sola torre', 0, [
  e('LA CAJA', 'Encierra al rey', 'La torre hace una caja. Tú la haces más pequeña.', 'v', '8/8/8/3k4/8/8/8/4K2R w - - 0 1',
    g('|Torre a h4. *Esta fila es la tapa de la caja.', 'Rh4!', 'h4-a4 g'),
    g('El rey |ataca, |tu rey se acerca, |ataca la torre…', 'Ke5 Ke2 Kf5'),
    g('|Sigue acercando al rey. Y si |toca tu torre, |llévala lejos, por la misma fila.', 'Ke3 Kg5 Ra4!')),
  e('LA CLAVE', 'Rey frente a rey: jaque', 'Reyes cara a cara: entonces, jaque.', 'v', '3k4/8/3K4/8/8/8/8/7R w - - 0 1',
    g('Los dos reyes, *cara a cara. Tu rey tapa *tres casillas.', '', 'd6-d8 g / c7 g, d7 g, e7 g'),
    g('Ahora sí: |torre a h8, jaque mate.', 'Rh8#!!', '', CERCA)),
  e('EL TRUCO', 'La jugada de espera', '¿No están cara a cara? Espera con la torre.', 'v', '4k3/8/3K4/8/8/8/8/7R w - - 0 1',
    g('Aquí no están cara a cara. *Un jaque ahora no sirve: haz una jugada de espera.', '', 'e8 o'),
    g('|Torre a f1. El rey |está obligado a ponerse enfrente.', 'Rf1! Kd8'),
    g('Y |torre a f8: mate.', 'Rf8#!!', '', CERCA))
], [['Haz la caja', 'La torre corta filas o columnas'], ['Cara a cara: jaque', 'Pierde una fila o es mate'], ['¿No lo están?', 'Espera con la torre']],
[{ t: 'Mate en 2: la jugada de espera', pos: '4k3/8/3K4/8/8/8/8/7R w - - 0 1', haz: 'linea', sol: 'Rf1 Kd8 Rf8#', pista: 'Oblíguele a ponerse frente a su rey.' },
 { t: 'Dé mate con rey y torre', pos: '8/8/8/3k4/8/8/8/4K2R w - - 0 1', haz: 'mate', pista: 'Caja, rey cerca, y jaque solo cuando estén cara a cara.' }]);

tema('pasillo', 'mates', 'El mate del pasillo', 'El mate que más partidas decide', 0, [
  e('EL MATE', 'Encerrado por sus peones', 'Tres peones sin mover delante del rey: peligro.', 'v', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    g('Mira *al rey: sus propios peones no le dejan salir.', '', 'f7 r, g7 r, h7 r'),
    g('|Torre a d8 y es mate.', 'Rd8#!!', '', CERCA)),
  e('EL GOLPE', 'Entrega la dama', 'Cuenta quién defiende la última fila.', 'v', 'r3r1k1/pp3ppp/8/8/8/2P5/PP2QPPP/4R1K1 w - - 0 1',
    g('*Dos torres defienden la fila. Pero tú atacas *dos veces.', '', 'a8 o, e8 o / e2-e8 g'),
    g('|¡Dama come en e8! La torre |come, y |la tuya remata.', 'Qxe8+!! Rxe8 Rxe8#', '', CERCA)),
  e('PARA TI', 'Hazle una ventana', 'Una ventana a tiempo (h3) evita el mate.', '', '3r2k1/5ppp/8/8/8/8/1R3PPP/6K1 w - - 0 1',
    g('Y a ti te puede pasar igual: *esta torre amenaza mate.', '', 'd8-d1 r, d1 r ¡Mate!'),
    g('|Peón a h3. *Tu rey ya tiene por dónde salir.', 'h3!', 'g1-h2 g, h2 g Ventana'))
], [['Mira la última fila', 'La suya y la tuya'], ['Cuenta defensores', 'Si atacas más veces, entra'], ['Hazte una ventana', 'h3 o h6, con tiempo']],
[{ t: 'Mate en 2', pos: 'r3r1k1/pp3ppp/8/8/8/2P5/PP2QPPP/4R1K1 w - - 0 1', haz: 'linea', sol: 'Qxe8+ Rxe8 Rxe8#', pista: 'La última fila tiene dos defensores. ¿Y atacantes?' },
 { t: 'Mate en 1', pos: '6k1/5ppp/8/8/8/2n5/1r3PPP/4R1K1 w - - 0 1', haz: 'linea', sol: 'Re8#', pista: 'Los peones le encierran.' }], { causas: ['mate-permitido', 'mate-perdido'] });

tema('coz', 'mates', 'El mate de la coz', 'El caballo remata al rey ahogado', 0, [
  e('EL RETO', 'Dama y caballo', 'Jaque doble: el rey está obligado a moverse.', 'v', 'r6k/6pp/8/6N1/8/1Q6/6PP/6K1 w - - 0 1',
    g('|Caballo a f7, jaque. El rey |sale a g8.', 'Nf7+! Kg8'),
    g('Ahora |caballo a h6. *Jaque doble: dan jaque la dama y el caballo a la vez.', 'Nh6+!', 'b3-g8 g, h6-g8 g'),
    g('El rey |vuelve a la esquina.', 'Kh8')),
  e('LA COZ', 'Regala la dama', 'Que su propia torre le tape la salida.', 'v', 'r6k/6pp/7N/8/8/1Q6/6PP/6K1 w - - 0 1',
    g('|¡Dama a g8, jaque! El rey no puede comer: *el caballo la protege.', 'Qg8+!!', 'h6-g8 a'),
    g('La torre |tiene que comer… y *encierra a su rey.', 'Rxg8', 'g8 r, g7 r, h7 r'),
    g('|Caballo a f7. ¡Jaque mate!', 'Nf7#!!', '', CERCA))
], [['Caballo a f7', 'Jaque, con la dama en la diagonal'], ['Jaque doble en h6', 'El rey, a la esquina'], ['Dama a g8', 'La torre come, y mate en f7']],
[{ t: 'La coz completa', pos: 'r6k/6pp/8/6N1/8/1Q6/6PP/6K1 w - - 0 1', haz: 'linea', sol: 'Nf7+ Kg8 Nh6+ Kh8 Qg8+ Rxg8 Nf7#', pista: 'Empiece por el jaque de caballo.' }]);

tema('dibujos', 'mates', 'Tres mates de memoria', 'Dama pegada, mate árabe y mate de Anastasia', 0, [
  e('DIBUJO 1', 'La dama pegada', 'Peón en f6 + dama en h6 = mate en g7.', 'v', '6k1/5p1p/5PpQ/8/8/8/6PP/6K1 w - - 0 1',
    g('*Tu peón de f6 es un clavo al lado de su rey.', '', 'f6-g7 g, f6 g Clavo'),
    g('|Dama a g7: mate.', 'Qg7#!!', '', CERCA)),
  e('DIBUJO 2', 'El mate árabe', 'Caballo en f6: protege h7 y tapa g8.', 'v', '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',
    g('El caballo en f6 hace *dos trabajos a la vez.', '', 'f6-h7 a, f6-g8 g'),
    g('|Torre a h7. Mate.', 'Rh7#!!', '', CERCA)),
  e('DIBUJO 3', 'El mate de Anastasia', 'Caballo en e7: el rey no puede volver a g8 ni g6.', 'v', '5r1k/4Nppp/8/7Q/8/3R4/5PPP/6K1 w - - 0 1',
    g('El caballo en e7 quita *g8 y g6. Falta abrir la columna de la torre.', '', 'e7-g8 g, e7-g6 g'),
    g('|¡Dama come en h7! El rey |come…', 'Qxh7+!! Kxh7'),
    g('Y |torre a h3: mate.', 'Rh3#!!', '', CERCA))
], [['Clavo en f6', 'La dama remata en g7'], ['Caballo en f6', 'La torre remata en h7'], ['Caballo en e7', 'La torre remata por la columna h']],
[{ t: 'Mate en 2: Anastasia', pos: '5r1k/4Nppp/8/7Q/8/3R4/5PPP/6K1 w - - 0 1', haz: 'linea', sol: 'Qxh7+ Kxh7 Rh3#', pista: 'Abra la columna h, cueste lo que cueste.' },
 { t: 'Mate en 1: árabe', pos: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', haz: 'linea', sol: 'Rh7#', pista: 'El caballo protege una casilla junto al rey.' }]);

/* ───── Finales ───── */
tema('oposicion', 'finales', 'Rey y peón: la oposición', 'El final que hay que saber sí o sí', 0, [
  e('REGLA 1', 'El rey va delante', 'Tu rey, delante del peón. Nunca detrás.', 'v', '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    g('*Tu rey está en la sexta fila, delante del peón. Esto siempre se gana.', '', 'e6 g ¡Ganado!'),
    g('|Apartas el rey, |él se pone enfrente, y |avanza el peón.', 'Kd6 Kd8 e6'),
    g('|Vuelve, |avanzas, |sale… y |tu rey escolta al peón: *corona.', 'Ke8 e7 Kf7 Kd7', 'e7-e8 g, d7-e8 a')),
  e('REGLA 2', 'Gana la oposición', 'Cara a cara, y que le toque mover a él.', 'v', '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1',
    g('Reyes cara a cara, con *una casilla en medio. El que tiene que mover, pierde.', '', 'e5 o'),
    g('Te toca a ti… pero tienes |una jugada de espera con el peón.', 'e3!'),
    g('Ahora |él se aparta, y |tú entras por el otro lado.', 'Kd6 Kf5!', 'f5-f6 g')),
  e('PARA SALVARTE', 'Retrocede en línea recta', 'Con el peón encima: hacia atrás, siempre recto.', 'r', '8/4k3/4P3/4K3/8/8/8/8 b - - 0 1',
    g('Ahora defiendes con negras. *Solo hay una jugada buena.', '', 'e7 o ¿Adónde?'),
    g('|Recto hacia atrás. Él |se acerca, y |te pones enfrente.', 'Ke8! Kd6 Kd8!'),
    g('|Jaque, |te pones delante, |y rey ahogado: ¡tablas!', 'e7+ Ke8! Ke6', 'e8 g ¡Tablas!'))
], [['Rey delante', 'En sexta fila, siempre ganas'], ['La oposición', 'Cara a cara y mueve él'], ['Si defiendes', 'Atrás, siempre en línea recta']],
[{ t: 'Gane: consiga coronar', pos: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', haz: 'corona', pista: 'Necesita una jugada de espera.' },
 { t: 'Sálvese: haga tablas', pos: '8/4k3/4P3/4K3/8/8/8/8 b - - 0 1', haz: 'tablas', yo: 1, pista: 'Hacia atrás y en línea recta.' }]);

tema('cuadrado', 'finales', 'La regla del cuadrado', '¿Llega el rey a parar el peón?', 0, [
  e('EL TRUCO', 'Dibuja un cuadrado', 'Si el rey entra en el cuadrado, llega.', 'v', '8/8/8/8/P4k2/8/8/7K b - - 0 1',
    g('Desde el peón hasta la última fila, dibuja *un cuadrado.', '', 'a4 o, a8 o, e8 o, e4 o'),
    g('Mueve el rey negro. |Entra en el cuadrado, así que llega.', 'Ke5!'),
    g('|Corre, |corre, |corre, |corre, |corre, |y lo caza.', 'a5 Kd6 a6 Kc7 a7 Kb7', 'b7-a7 r')),
  e('AL REVÉS', 'Si se queda fuera, corona', 'No calcules: mira si el rey está dentro o fuera.', 'v', '8/8/8/8/P4k2/8/8/7K w - - 0 1',
    g('Misma posición, pero mueves tú. |El peón avanza, y *el cuadrado encoge.', 'a5!', 'a5 g, a8 g, d8 g, d5 g'),
    g('|Persigue, |corres, |persigue, |corres, |persigue… |¡y coronas!', 'Ke5 a6 Kd6 a7 Kc7 a8=Q')),
  e('LA JOYA', 'Dos ideas a la vez', 'Un rey en diagonal va a dos sitios a la vez.', 'v', '7K/8/k1P5/7p/8/8/8/8 w - - 0 1',
    g('Estudio de Réti. Tu rey está *lejísimos del peón negro. ¿Tablas? Sí.', '', 'h5-h1 r'),
    g('|En diagonal. |Persigue a un peón y |ayuda al otro.', 'Kg7! h4 Kf6'),
    g('Si |come tiempo, |tú también, y |si corre, |tú defiendes el tuyo. *Coronáis los dos.', 'Kb6 Ke5! h3 Kd6', 'd6-c7 g, c6-c8 g, h3-h1 r'))
], [['Dibuja el cuadrado', 'Del peón a la última fila'], ['Dentro, llega', 'Fuera, corona'], ['Rey en diagonal', 'Hace dos cosas a la vez']],
[{ t: 'Pare el peón', pos: '8/8/8/8/P4k2/8/8/7K b - - 0 1', haz: 'tablas', yo: 1, pista: '¿Qué casillas están dentro del cuadrado?' },
 { t: 'El estudio de Réti: tablas', pos: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', haz: 'tablas', pista: 'En diagonal: persiga un peón y ayude al otro.' }]);

tema('peones', 'finales', 'Finales de peones', 'El peón lejano y la ruptura', 0, [
  e('IDEA 1', 'El peón lejano distrae', 'El peón lejano es un cebo. Tu rey, a comer.', 'v', '8/8/4k1p1/7p/P3K2P/6P1/8/8 w - - 0 1',
    g('*Este peón está solo y lejos. No quieres coronarlo: quieres que su rey vaya a por él.', '', 'a4 o Cebo'),
    g('|Corre. |Lo persigue, |corre, |lo persigue.', 'a5 Kd6 a6 Kc6'),
    g('Y mientras |tu rey |entra |por el otro lado: |se come uno, |y tú comes todo.', 'Ke5! Kb6 Kf6 Kxa6 Kxg6', 'g6-h5 g')),
  e('IDEA 2', 'La ruptura', 'Tres contra tres: entrega dos y corona uno.', 'v', '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1',
    g('Tres contra tres, y tus peones están *más cerca de coronar.', '', 'a5 g, b5 g, c5 g'),
    g('|¡Peón a b6! Si |come el de a7…', 'b6!! axb6'),
    g('|¡Peón a c6! |Come otra vez, y |el tuyo de a pasa solo.', 'c6!! bxc6 a6!', 'a6-a8 g'))
], [['El peón lejano', 'Distrae a su rey'], ['Tu rey', 'Es una pieza: a comer peones'], ['La ruptura', 'Entrega dos y corona el tercero']],
[{ t: 'La ruptura: corone', pos: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1', haz: 'corona', pista: 'Empiece por el peón del medio.' },
 { t: 'Use el peón lejano', pos: '8/8/4k1p1/7p/P3K2P/6P1/8/8 w - - 0 1', haz: 'corona', pista: 'El peón lejano es un cebo.' }]);

tema('lucena', 'finales', 'Lucena: el puente', 'Torre y peón: cómo se gana', 0, [
  e('EL PROBLEMA', 'Tu rey tapa a tu peón', 'Rey en la octava y peón en séptima: Lucena.', '', '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1',
    g('Tu peón está a un paso, pero *tu rey le tapa la salida.', '', 'g8 r ¡Estorbo!, g7 g'),
    g('Si sales sin más, *la torre negra te da jaques sin parar.', '', 'h2-h8 r')),
  e('EL PUENTE', 'Torre a la cuarta fila', 'La torre, a la cuarta fila: es el puente.', 'v', '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1',
    g('|¡Torre a f4! Parece rara, pero *aquí vas a construir un puente.', 'Rf4!!', 'f4-g4 g, g4 g Puente'),
    g('|Él espera. |Jaque, y |su rey se aleja.', 'Rh1 Re4+ Kd7')),
  e('EL FINAL', 'Los jaques se acaban', 'Baja con el rey hasta que la torre te tape.', 'v', '6K1/3k2P1/8/8/4R3/8/8/7r w - - 0 1',
    g('Ahora |sale el rey. |Jaque, |avanzas; |jaque, |bajas; |jaque otra vez.', 'Kf7 Rf1+ Kg6 Rg1+ Kf6 Rf1+'),
    g('|Un paso más, |jaque… y |¡la torre tapa! *Ya no hay más jaques: coronas.', 'Kg5 Rg1+ Rg4!!', 'g4-g1 g, g7-g8 g'))
], [['Torre a la cuarta', 'Se prepara el puente'], ['Rey fuera', 'Baja, jaque a jaque'], ['La torre tapa', 'Y el peón corona']],
[{ t: 'Gane la posición de Lucena', pos: '6K1/4k1P1/8/8/8/8/7r/5R2 w - - 0 1', haz: 'corona', pista: 'La torre, a la cuarta fila.' }]);

tema('philidor', 'finales', 'Philidor: la defensa', 'Torre contra torre y peón: cómo salvarse', 1, [
  e('LA MURALLA', 'Torre en tu tercera fila', 'Torre en tu tercera fila: su rey no puede pasar.', 'v', '4k3/R7/7r/3KP3/8/8/8/8 b - - 0 1',
    g('Tienes un peón menos, pero son tablas. *Tu torre es una muralla: su rey no pasa.', '', 'h6-a6 g'),
    g('Solo tienes que |esperar sin salir de la fila. Si |da jaque, |te apartas; |otro, |y vuelves.', 'Rg6 Ra8+ Kf7 Ra7+ Ke8')),
  e('EL CAMBIO', 'Si el peón avanza, ¡abajo!', 'Peón en la sexta: tu torre, abajo del todo.', 'v', '4k3/R7/6r1/3KP3/8/8/8/8 w - - 0 1',
    g('Cuando |el peón avanza, amenaza *esconder a su rey aquí.', 'e6', 'd6 r Refugio'),
    g('Entonces, |¡torre abajo del todo!', 'Rg1!'),
    g('|Entra, y |le das jaque por detrás. *No tiene dónde esconderse.', 'Kd6 Rd1+', 'd1-d6 g'))
], [['Muralla', 'Torre en tu tercera fila'], ['Peón avanza', 'Torre abajo del todo'], ['Jaques por detrás', 'Hasta que sean tablas']],
[{ t: 'Aguante: tablas con Philidor', pos: '4k3/R7/7r/3KP3/8/8/8/8 b - - 0 1', haz: 'tablas', yo: 1, pista: 'No salga de la fila 6 hasta que el peón avance.' }]);

tema('torredetras', 'finales', 'Torre detrás del peón', 'La regla de oro de los finales de torres', 0, [
  e('LA REGLA', 'La torre, detrás', 'Torre detrás del peón pasado: tuyo o suyo.', 'v', 'r5k1/5ppp/P7/8/8/8/5PPP/R5K1 w - - 0 1',
    g('*Tu torre empuja al peón desde atrás. *La suya está atascada delante.', '', 'a1-a6 g / a8 r Atascada'),
    g('|Cada paso del peón te da más sitio a ti, y menos a él.', 'a7!'),
    g('|Su rey viene, |el tuyo también, |paso |a paso. Su torre no puede moverse.', 'Kf8 Kf1 Ke7 Ke2')),
  e('LA TRAMPA', 'Rey en la séptima, ¡castigo!', 'Rey en la misma fila que el peón: jaque lateral.', 'v', 'R7/P4k2/8/8/8/8/r5PP/6K1 w - - 0 1',
    g('Aquí tu torre está delante, mal puesta. Pero *su rey se ha equivocado de sitio.', '', 'f7 r ¡Mal sitio!'),
    g('|¡Torre a h8! Si |come el peón…', 'Rh8!! Rxa7'),
    g('|Jaque en h7, y *te llevas la torre.', 'Rh7+!', 'h7-a7 g, a7 r ¡Gratis!', CERCA))
], [['Torre detrás', 'Del peón pasado, siempre'], ['La suya, atascada', 'Trae a tu rey'], ['Ojo en la séptima', 'El jaque lateral gana la torre']],
[{ t: 'Gane la torre', pos: 'R7/P4k2/8/8/8/8/r5PP/6K1 w - - 0 1', haz: 'linea', sol: 'Rh8 Rxa7 Rh7+ Kg6 Rxa7', pista: 'Su rey y el peón están en la misma fila.' }]);

/* ───── Aperturas ───── */
tema('principios', 'aperturas', 'Las tres reglas', 'Cómo salir bien de cualquier apertura', 0, [
  e('LAS REGLAS', 'Centro, piezas, enroque', 'Cada jugada, una pieza nueva.', 'v', '',
    g('|Uno: un peón al centro.', 'e4!', 'e4-d5 g, e4 g'),
    g('|Dos: |saca las piezas, |cada una |una sola vez.', 'e5 Nf3! Nc6 Bc4!'),
    g('|Y tres: |enrócate pronto. *Tu rey, a salvo.', 'Bc5 O-O!', 'g1 g Rey seguro')),
  e('EL ERROR', 'La dama, demasiado pronto', 'Si tu dama sale pronto, te la van a perseguir.', 'r', 'e4 e5',
    g('|Sacas la dama para dar un mate rápido.', 'Qh5?!'),
    g('|Defiende, |atacas, |y él gana tiempo echándote.', 'Nc6 Bc4 g6!', 'g6-h5 r'),
    g('|Te vas, y |saca otra pieza. *Ya va por delante.', 'Qf3 Nf6', 'c6 g, f6 g')),
  e('APROVÉCHALO', 'Gana un tiempo', 'Saca una pieza atacando algo: vale doble.', 'v', 'e4 d5 exd5 Qxd5',
    g('Y si es él quien saca la dama, |caballo a c3. *Sacas pieza y la atacas a la vez.', 'Nc3!', 'c3-d5 g', CERCA))
], [['Centro', 'Un peón en e4 o d4'], ['Piezas', 'Cada una, una sola vez'], ['Enroque', 'Antes de la jugada diez']],
[{ t: 'Saque las piezas en orden', pos: '', haz: 'linea', yo: 0, sol: 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O', pista: 'Peón de rey, caballo, alfil, enroque.' }]);

tema('italiana', 'aperturas', 'La Italiana', 'Con blancas: el plan tranquilo', 0, [
  e('LA IDEA', 'El alfil mira a f7', 'f7 solo lo defiende el rey: es su punto débil.', 'v', 'e4 e5 Nf3 Nc6',
    g('|Alfil a c4. Apunta a *f7, que solo lo defiende el rey.', 'Bc4', 'c4-f7 g, f7 r Débil'),
    g('|Él copia. |Peón a c3: *preparas d4 para quedarte el centro.', 'Bc5 c3!', 'c3-d4 g')),
  e('EL PLAN', 'El paseo del caballo', 'El caballo de b1 viaja a g3, junto al ataque.', 'v', 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7',
    g('Desarrollo terminado. ¿Y ahora qué? *Este caballo no hace nada.', '', 'b1 o ¿Y yo?'),
    g('|Sale por d2, |da la vuelta |por f1, |y acaba |en g3.', 'Nbd2 h6 Nf1 Be6 Ng3'),
    g('*Desde ahí mira a f5. Y después, d4.', '', 'g3-f5 g, d3-d4 o'))
], [['Alfil a c4', 'Mira al punto débil, f7'], ['c3 y d3', 'Centro firme, d4 más tarde'], ['Caballo a g3', 'Por d2 y f1, hacia f5']],
[{ t: 'El plan de las blancas', pos: '', haz: 'linea', yo: 0, sol: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O', pista: 'Alfil a c4, y luego c3 y d3.' }]);

tema('escocesa', 'aperturas', 'La Escocesa', 'Con blancas: abrir el centro en la jugada 3', 0, [
  e('LA IDEA', 'Abre el centro ya', 'd4 en la tercera: líneas abiertas para ti.', 'v', 'e4 e5 Nf3 Nc6',
    g('|¡Peón a d4! |Come, |y recuperas. *Tu caballo manda en el centro.', 'd4! exd4 Nxd4', 'd4-f5 g, d4-c6 g'),
    g('*Tus dos alfiles ya tienen salida.', '', 'f1-c4 g, c1-g5 g')),
  e('LA PRINCIPAL', 'Echa a su caballo', 'e5 echa al caballo y te da espacio.', 'v', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6',
    g('Contra el caballo a f6: |cambias en c6, |come, |y peón a e5.', 'Nxc6 bxc6 e5!', 'e5-f6 g'),
    g('|Te clava el peón, |lo defiendes, |su caballo salta, |y lo echas otra vez.', 'Qe7 Qe2 Nd5 c4!', 'c4-d5 g')),
  e('SI JUEGA Ac5', 'Defiende y saca pieza', 'Tu caballo está atacado: defiéndelo con pieza.', '', 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5',
    g('*El alfil ataca tu caballo. |Alfil a e3: lo defiendes y sacas pieza.', 'Be3!', 'c5-d4 r'),
    g('Si |mete la dama, |peón a c3 y *todo queda protegido.', 'Qf6 c3!', 'c3-d4 a, e3-d4 a'))
], [['Peón a d4', 'Abre el centro en la tercera'], ['Contra Cf6', 'Cambia en c6 y peón a e5'], ['Contra Ac5', 'Alfil a e3 y peón a c3']],
[{ t: 'Línea principal (…Cf6)', pos: '', haz: 'linea', yo: 0, sol: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4', pista: 'Cambie en c6 y eche al caballo.' },
 { t: 'Contra …Ac5', pos: '', haz: 'linea', yo: 0, sol: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3', pista: 'Defienda el caballo sacando una pieza.' },
 { t: 'Castigue …Cf6', pos: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Nf6', haz: 'linea', sol: 'Nxc6 bxc6 Bxc5', pista: 'Su alfil de c5 se ha quedado sin defensa.' }], { clase: 4, repertorio: 'escocesa' });

tema('caro', 'aperturas', 'La Caro-Kann', 'Con negras contra 1.e4: sólida como una roca', 1, [
  e('LA IDEA', 'Ataca el centro con apoyo', 'c6 prepara d5: si come, comes con peón.', 'v', '',
    g('|Contra e4, |peón a c6. *Prepara d5 con apoyo.', 'e4 c6', 'c6-d5 g'),
    g('|Él ocupa el centro, |y tú lo atacas.', 'd4 d5!', 'd5-e4 g')),
  e('SI AVANZA', 'El alfil sale primero', 'Primero el alfil, después peón a e6.', 'v', 'e4 c6 d4 d5',
    g('Si |avanza, |saca el alfil *antes de jugar e6.', 'e5 Bf5!', 'c8-f5 g'),
    g('|Luego sí: |la muralla. Y tu golpe es *peón a c5.', 'Nf3 e6', 'c6-c5 g, c5-d4 o')),
  e('LA CLÁSICA', 'Salva el alfil', 'Peón a h4: contesta peón a h6.', 'r', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6',
    g('El rival |juega h4. *Amenaza cazar tu alfil.', 'h4', 'h4-h5 r, g6 r ¡Peligro!'),
    g('|Peón a h6. *Ya tiene casa en h7.', 'h6!', 'g6-h7 g, h7 g Casa'))
], [['c6 y d5', 'Atacas el centro con apoyo'], ['Alfil a f5', 'Siempre antes de e6'], ['Contra h4', 'Peón a h6, sin dudar']],
[{ t: 'Contra el avance', pos: '', haz: 'linea', yo: 1, sol: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6', pista: 'El alfil sale antes que e6.' },
 { t: 'La clásica', pos: '', haz: 'linea', yo: 1, sol: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6', pista: 'Coma en e4 y saque el alfil.' }], { repertorio: 'carokann' });

tema('siciliana', 'aperturas', 'Contra la Siciliana', 'Con blancas y sin aprender teoría: peón a c3', 0, [
  e('LA IDEA', 'Peón a c3', 'c3 y después d4: dos peones en el centro.', 'v', 'e4 c5',
    g('La Siciliana tiene mil variantes. Tú, |peón a c3, y *quieres d4.', 'c3!', 'c3-d4 g, d4 g')),
  e('SI JUEGA d5', 'Su dama sale pronto', 'Saca piezas: su dama tendrá que volver a moverse.', 'v', 'e4 c5 c3',
    g('|Peón a d5, |comes, |come la dama, |y peón a d4.', 'd5 exd5 Qxd5 d4'),
    g('|Saca el caballo, |y tú también. *Desarrollo fácil: alfil y enroque.', 'Nf6 Nf3', 'f1-e2 g, e1-g1 g')),
  e('SI JUEGA Cf6', 'Échalo con el peón', 'e5: el caballo se va y ganas espacio.', 'v', 'e4 c5 c3',
    g('|Si ataca tu peón, |avanza: |el caballo se va.', 'Nf6 e5! Nd5', 'e5-f6 g'),
    g('|Peón a d4, |cambia, y |caballo a f3. *Ya recuperarás el peón.', 'd4 cxd4 Nf3', 'c3-d4 g, f3-d4 g'))
], [['Peón a c3', 'Siempre lo mismo, sin teoría'], ['Si juega d5', 'Come y juega d4'], ['Si juega Cf6', 'Peón a e5 y luego d4']],
[{ t: 'Contra 2…d5', pos: '', haz: 'linea', yo: 0, sol: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3', pista: 'Coma y ocupe el centro.' },
 { t: 'Contra 2…Cf6', pos: '', haz: 'linea', yo: 0, sol: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3', pista: 'El peón echa al caballo.' }]);

tema('contrad4', 'aperturas', 'Contra 1.d4', 'Con negras: un plan sólido y una trampa', 1, null, null,
[{ t: 'La trampa del elefante', pos: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5', haz: 'linea', yo: 1, sol: 'Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8', pista: 'Su caballo no está clavado de verdad.' }], { clase: 2 });

tema('trampas', 'aperturas', 'Trampas a su nivel', 'El mate de Légal y el gambito Stafford', 0, [
  e('PARA PONER', 'El mate de Légal', 'Alfil en g4 sin apoyo: mira si tu caballo salta.', 'v', 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6',
    g('*Parece que tu caballo no se puede mover, porque pierdes la dama.', '', 'g4-d1 r'),
    g('|¡Caballo come en e5! |Él come la dama…', 'Nxe5!! Bxd1'),
    g('|Alfil a f7, jaque. |Sube el rey, y |caballo a d5: ¡mate!', 'Bxf7+ Ke7 Nd5#!!', '', CERCA)),
  e('PARA NO CAER', 'El gambito Stafford', '¿Te regala un peón? Pregunta por qué.', 'r', 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5',
    g('Tienes un peón de más. |Alfil a g5 parece natural… y pierde.', 'Bg5??', 'g5-d8 o'),
    g('|¡Come en e4! Si |comes la dama, |jaque en f2, |sube el rey…', 'Nxe4!! Bxd8 Bxf2+ Ke2'),
    g('|Y alfil a g4: mate.', 'Bg4#', '', CERCA)),
  e('LO BUENO', 'Desarrolla con calma', 'Con peón de más, no corras: enrócate.', 'v', 'e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5',
    g('Lo bueno era |alfil a e2. *Tapas al rey y te vas a enrocar con un peón de más.', 'Be2!', 'e2-e1 a, e1-g1 g'))
], [['Légal', 'El caballo salta y deja la dama'], ['Stafford', 'No juegues alfil a g5'], ['Peón regalado', 'Pregunta siempre por qué']],
[{ t: 'Mate de Légal', pos: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6', haz: 'linea', sol: 'Nxe5 Bxd1 Bxf7+ Ke7 Nd5#', pista: 'La dama no importa si hay mate.' }]);

/* ───── Táctica ───── */
tema('jaques', 'tactica', 'Jaques, capturas y amenazas', 'Las tres preguntas de cada jugada', 0, null, null,
[{ t: 'Mate en 2 (Morphy, 1858)', pos: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16', haz: 'linea', sol: 'Qb8+ Nxb8 Rd8#', pista: 'Mire todos los jaques, hasta el más raro.' }], { clase: 3, causas: ['mate-perdido', 'captura-perdida', 'material-perdido'] });

tema('clavada', 'tactica', 'La clavada', 'La pieza que no se puede mover', 0, [
  e('LA IDEA', 'No se puede mover', 'Pieza, y detrás su rey: está clavada.', 'v', '4k3/ppp2ppp/8/4n3/8/8/PPP2PPP/4R1K1 w - - 0 1',
    g('*El caballo está delante de su rey. Si se mueve, es jaque: no puede.', '', 'e1-e8 g, e5 r ¡Clavado!')),
  e('EL GOLPE', 'Ataca lo clavado', 'Lo clavado se ataca otra vez, y con un peón.', 'v', '4k3/ppp2ppp/8/4n3/8/8/PPP2PPP/4R1K1 w - - 0 1',
    g('Pues atácalo otra vez, con lo más barato: |peón a f4.', 'f4!', 'f4-e5 g'),
    g('|Lo defiende, |pero da igual: caballo ganado.', 'f6 fxe5', '', CERCA)),
  e('¡CUIDADO!', 'La clavada falsa', 'Clavado contra la dama: sí se puede mover.', 'r', 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5',
    g('*Aquí el caballo tapa a la dama, no al rey. |Comes el peón… y es una trampa.', 'Nxd5??', 'g5-d8 o'),
    g('|¡El caballo se mueve igual! |Comes la dama…', 'Nxd5! Bxd8'),
    g('|Y jaque. *Tienes que devolver la dama, y pierdes una pieza.', 'Bb4+!', 'b4-e1 r', CERCA))
], [['Delante del rey', 'No se puede mover'], ['Ataca otra vez', 'Mejor, con un peón'], ['Delante de la dama', 'Puede saltar: calcula']],
[{ t: 'Gane el caballo clavado', pos: '4k3/ppp2ppp/8/4n3/8/8/PPP2PPP/4R1K1 w - - 0 1', haz: 'linea', sol: 'f4 f6 fxe5', pista: 'Atáquelo con lo más barato.' }], { causas: ['tactica-perdida'] });

tema('doble', 'tactica', 'El ataque doble', 'Una jugada, dos amenazas', 0, [
  e('CON CABALLO', 'La horquilla', 'Rey y torre a un salto de caballo: mira ahí.', 'v', 'r3k3/pp3ppp/8/3N4/8/8/PP3PPP/6K1 w - - 0 1',
    g('|Caballo a c7. Jaque *al rey y ataque *a la torre.', 'Nc7+!', 'c7-e8 g / c7-a8 g, a8 r ¡Cae!'),
    g('|El rey se va, |y te comes la torre.', 'Kd7 Nxa8')),
  e('CON DAMA', 'Jaque y pieza suelta', 'Piezas sin defensa: la dama las caza con jaque.', 'v', 'r5k1/p1p4p/8/8/8/8/PPP2PPP/3Q2K1 w - - 0 1',
    g('*Esa torre no la defiende nadie.', '', 'a8 r ¿Quién me cuida?'),
    g('|Dama a d5, jaque. *Dos cosas a la vez, |y |la torre cae.', 'Qd5+! Kg7 Qxa8', 'd5-g8 g, d5-a8 g')),
  e('CON PEÓN', 'El truco del centro', 'Alfil y caballo separados por una casilla: ¡peón!', 'v', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3',
    g('Este lo hacen las negras: |caballo come en e4.', 'Nxe4!'),
    g('|Tú comes, |y peón a d5: *ataca alfil y caballo. Recupera la pieza.', 'Nxe4 d5!', 'd5-c4 r, d5-e4 r', CERCA))
], [['Caballo', 'Rey y torre a un salto'], ['Dama', 'Jaque y pieza suelta'], ['Peón', 'Dos piezas separadas por una casilla']],
[{ t: 'Gane la torre', pos: 'r5k1/p1p4p/8/8/8/8/PPP2PPP/3Q2K1 w - - 0 1', haz: 'linea', sol: 'Qd5+ Kg7 Qxa8', pista: 'Un jaque que además ataque otra cosa.' },
 { t: 'El truco del centro (negras)', pos: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3', haz: 'linea', yo: 1, sol: 'Nxe4 Nxe4 d5', pista: 'Entregue el caballo y recupérelo con un peón.' }], { causas: ['tactica-perdida'] });

tema('descubierta', 'tactica', 'El jaque a la descubierta', 'Mueves una pieza y ataca la de detrás', 0, [
  e('LA IDEA', 'La trampa de la Rusa', 'Dama y rey en la misma columna: mira qué hay en medio.', 'v', 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6',
    g('*Tu dama y su rey están en la misma columna. Solo estorba tu caballo.', '', 'e2-e8 g, e5 o'),
    g('|¡Caballo a c6! Da jaque *la dama de detrás, y el caballo *ataca a la suya.', 'Nc6+!!', 'e2-e8 g / c6-d8 g, d8 r ¡Dama!', CERCA)),
  e('LA JOYA', 'El jaque doble', 'Contra un jaque doble solo se puede mover el rey.', 'v', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4',
    g('Réti contra Tartakower, 1910. |¡Dama a d8! |El rey tiene que comer.', 'Qd8+!! Kxd8'),
    g('|Alfil a g5: jaque doble, *del alfil y *de la torre.', 'Bg5+!', 'g5-d8 g / d1-d8 g'),
    g('|El rey huye, y |alfil a d8: mate.', 'Kc7 Bd8#!!', '', CERCA))
], [['Busca la fila', 'Tu pieza, algo en medio y su rey'], ['La que se mueve', 'Que ataque algo grande'], ['Jaque doble', 'El rey tiene que moverse']],
[{ t: 'Gane la dama', pos: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6', haz: 'linea', sol: 'Nc6+ Be7 Nxd8', pista: 'Mueva el caballo atacando lo más valioso.' },
 { t: 'Mate en 3 (Réti, 1910)', pos: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4', haz: 'linea', sol: 'Qd8+ Kxd8 Bg5+ Kc7 Bd8#', pista: 'Atraiga al rey a la columna de la torre.' }]);

tema('defensor', 'tactica', 'Quitar al defensor', 'Si algo está protegido, ve a por quien lo protege', 0, [
  e('CÓMETELO', 'Elimina al guardián', '¿Quién defiende eso? Quítalo.', 'v', 'r4rk1/ppp2ppp/5n2/6B1/8/3B3Q/PPP2PPP/4R1K1 w - - 0 1',
    g('Quieres mate *en h7. Solo lo impide *este caballo.', '', 'h3-h7 g, d3-h7 g / f6-h7 r, f6 r Guardián'),
    g('Pues |cómetelo. Y |si recupera, |mate en h7.', 'Bxf6! gxf6 Qxh7#!!', '', CERCA)),
  e('DESVÍALO', 'Oblígale a irse', 'Un jaque puede sacar al defensor de su sitio.', 'v', '5qk1/5pp1/8/8/8/Q7/5PP1/6KR w - - 0 1',
    g('A su dama solo la defiende *el rey.', '', 'g8-f8 r, f8 o'),
    g('|¡Torre a h8, jaque! |El rey tiene que comer…', 'Rh8+!! Kxh8'),
    g('|Y la dama cae con jaque.', 'Qxf8+', '', CERCA))
], [['Pregunta', '¿Quién lo defiende?'], ['Cómetelo', 'Aunque sea un cambio'], ['O desvíalo', 'Con un jaque']],
[{ t: 'Mate en 2', pos: 'r4rk1/ppp2ppp/5n2/6B1/8/3B3Q/PPP2PPP/4R1K1 w - - 0 1', haz: 'linea', sol: 'Bxf6 gxf6 Qxh7#', pista: '¿Qué pieza defiende h7?' },
 { t: 'Gane la dama', pos: '5qk1/5pp1/8/8/8/Q7/5PP1/6KR w - - 0 1', haz: 'linea', sol: 'Rh8+ Kxh8 Qxf8+', pista: 'Saque al rey de g8.' }]);

tema('contar', 'tactica', 'Contar antes de comer', 'Atacantes contra defensores', 0, [
  e('CUENTA', 'Tres contra tres: no', 'Mismos atacantes que defensores: no comas.', 'r', '3r2k1/5ppp/2p2n2/3p4/8/2N2B2/5PPP/3R2K1 w - - 0 1',
    g('¿Puedes comer este peón? Cuenta. Atacas *tres veces. Defiende *tres veces.', '', 'c3-d5 g, f3-d5 g, d1-d5 g / c6-d5 r, f6-d5 r, d8-d5 r'),
    g('Si |comes, |come, |comes, |come, |comes, |y come el último. Has perdido mucho.', 'Nxd5?? cxd5 Bxd5 Nxd5 Rxd5 Rxd5')),
  e('CUENTA', 'Tres contra dos: sí', 'Un atacante más que él: el peón es tuyo.', 'v', '3r2k1/5ppp/5n2/3p4/8/2N2B2/5PPP/3R2K1 w - - 0 1',
    g('Ahora falta un defensor. *Tres contra dos.', '', 'c3-d5 g, f3-d5 g, d1-d5 g'),
    g('|Comes, |come, |y recuperas. *Peón ganado.', 'Nxd5! Nxd5 Bxd5', 'd5 g +1 peón'))
], [['Cuenta los tuyos', '¿Cuántos atacan la casilla?'], ['Cuenta los suyos', '¿Cuántos la defienden?'], ['Come con lo barato', 'Y solo si tienes uno más']],
[{ t: '¿Se puede comer? Gane el peón', pos: '3r2k1/5ppp/5n2/3p4/8/2N2B2/5PPP/3R2K1 w - - 0 1', haz: 'linea', sol: 'Nxd5 Nxd5 Bxd5', pista: 'Tres atacantes, dos defensores. Primero, lo más barato.' }], { causas: ['pieza-colgada', 'captura-perdida'] });

/* ───── Estrategia ───── */
tema('reycentro', 'estrategia', 'Su rey en el centro', 'Desarróllate antes y abre líneas', 0, [
  e('LA PREGUNTA', '¿Quién va por delante?', 'Tú con más piezas y su rey en el centro: abre.', 'v', 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5',
    g('Morphy, París, 1858. *Tus piezas ya están fuera. *Las suyas, no, y su rey sigue en el centro.', '', 'c3 g, c4 g, g5 g, b3 g / b8 r, f8 r, h8 r, e8 r'),
    g('Si te retiras, le das tiempo. |¡Caballo come en b5! |Come, y |jaque.', 'Nxb5!! cxb5 Bxb5+', 'b5-e8 g')),
  e('EL ATAQUE', 'Todas las piezas, al rey', 'Mete la última pieza antes de rematar.', 'v', 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7',
    g('No tengas prisa. |Enroque largo: *la torre entra en la columna abierta.', 'O-O-O!', 'd1-d7 g'),
    g('|Defiende, |golpeas, |come… y |entra la otra torre.', 'Rd8 Rxd7! Rxd7 Rd1!', 'd1-d7 g, b5-d7 g'))
], [['Desarrolla antes', 'Acaba tú primero'], ['¿Su rey en el centro?', 'Abre líneas, aunque cueste un peón'], ['La última pieza', 'Métela y después remata']],
[{ t: 'Abra el centro como Morphy', pos: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5', haz: 'linea', sol: 'Nxb5 cxb5 Bxb5+ Nbd7 O-O-O', pista: 'Entregue el caballo para llegar con jaque.' }]);

tema('peorpieza', 'estrategia', 'Mejora tu peor pieza', 'Qué hacer cuando no sabes qué hacer', 0, [
  e('LA PREGUNTA', '¿Cuál trabaja menos?', '¿No hay táctica? Mueve la pieza que menos hace.', 'v', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w - - 0 1',
    g('No hay nada que comer. Busca tu peor pieza: *este caballo no ha salido.', '', 'b1 r Sin trabajo'),
    g('|Sale a d2, |pasa |por f1, |y llega |a g3.', 'Nbd2 a6 Nf1 Ba7 Ng3'),
    g('*Ahora sí trabaja: mira a f5 y a h5.', '', 'g3-f5 g, g3-h5 g')),
  e('EL ALFIL MALO', 'Encerrado por sus peones', 'Alfil y peones del mismo color: alfil malo.', '', 'r2q1rk1/pb2bppp/1p2pn2/3p4/3P4/2N1PN2/PP1B1PPP/R2Q1RK1 w - - 0 1',
    g('*Este alfil es malo: sus peones están en casillas de su color y le tapan.', '', 'd2 r, e3 o, d4 o'),
    g('Lo peor se cambia o se saca. |Caballo a e5, y *el alfil sale por e1.', 'Ne5', 'd2-e1 g, e1-h4 g'))
], [['¿No hay táctica?', 'Busca tu peor pieza'], ['Hazle un viaje', 'Aunque tarde tres jugadas'], ['Alfil malo', 'Sácalo de la cadena o cámbialo']],
[{ t: 'El viaje del caballo', pos: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w - - 0 1', haz: 'linea', sol: 'Nbd2 a6 Nf1 Ba7 Ng3', pista: 'De b1 a g3, por d2 y f1.' }]);

tema('columnas', 'estrategia', 'Columnas abiertas', 'Dónde van las torres', 0, [
  e('LA REGLA', 'Torre a la columna abierta', 'Columna sin peones: tu torre, la primera.', 'v', 'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1',
    g('*La columna d no tiene peones. Es una autopista: |torre a d1.', 'Rfd1!', 'd1-d8 g'),
    g('Si |se despista, |entras en la séptima.', 'a5 Rd7!', 'd7-b7 g, d7-f7 g')),
  e('LA SÉPTIMA', 'La torre come peones', 'Torre en la séptima: ataca todos sus peones.', 'v', 'r4rk1/1p1R1ppp/2p5/p7/8/2P5/PP3PPP/R5K1 b - - 0 1',
    g('|Defiende uno, |y tú doblas las torres. *Mandas en la columna.', 'b5 Rad1!', 'd1-d7 a, d7-a7 g'),
    g('Una torre en la séptima vale casi como un peón de más.', '', '', GENERAL))
], [['Sin peones', 'Ahí va tu torre'], ['La séptima fila', 'Se come los peones'], ['Dobla las torres', 'Y la columna es tuya']],
[{ t: 'Ocupe y entre', pos: 'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R4RK1 w - - 0 1', haz: 'linea', sol: 'Rfd1 a5 Rd7 b5 Rad1', pista: 'Columna d, séptima fila y doblar.' }]);

tema('aislado', 'estrategia', 'El peón aislado', 'Débil o fuerte, según quién juegue', 0, [
  e('SI ES SUYO', 'Ponle un caballo delante', 'Delante de un peón aislado: un caballo.', 'v', 'r2q1rk1/pp2bppp/2n2n2/3p4/8/2N1PN2/PP2BPPP/R2Q1RK1 w - - 0 1',
    g('*Ese peón está aislado: ningún peón le puede defender.', '', 'd5 r Aislado, c7 o, e7 o'),
    g('Primero, |frénalo: caballo a d4. *Ahí no lo echa ningún peón.', 'Nd4!', 'd4 g Bloqueado'),
    g('Después, atácalo *con todo.', '', 'c3-d5 g, e2-f3 g, f3-d5 g')),
  e('SI ES TUYO', 'Avanza cuando puedas', 'Tu peón aislado quiere avanzar: ¡d5!', 'v', 'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/1BN2N2/PP2QPPP/R1BR2K1 w - - 0 1',
    g('Si es tuyo, tienes *piezas activas. Busca el avance.', '', 'd4-d5 g, b3-d5 a, d1-d5 a'),
    g('|¡Peón a d5! |Come, |comes, y *se abren tus líneas.', 'd5! exd5 Nxd5', 'd1-d8 g, b3-f7 g'))
], [['Suyo: bloquea', 'Caballo delante del peón'], ['Suyo: cambia piezas', 'En el final es más débil'], ['Tuyo: avanza', 'd5 abre líneas para tus piezas']],
[{ t: 'Bloquee el peón', pos: 'r2q1rk1/pp2bppp/2n2n2/3p4/8/2N1PN2/PP2BPPP/R2Q1RK1 w - - 0 1', haz: 'linea', sol: 'Nd4', pista: 'Delante del peón, con lo que mejor bloquea.' }]);

tema('cambios', 'estrategia', 'Cuándo cambiar piezas', 'La regla que gana partidas ganadas', 0, [
  e('SI VAS GANANDO', 'Cambia piezas', 'Con ventaja: cambia piezas, no peones.', 'v', 'r4rk1/ppp2ppp/3q4/8/8/3Q1N2/PPP2PPP/R4RK1 w - - 0 1',
    g('Tienes *un caballo de más. Cuantas menos piezas queden, más se nota.', '', 'f3 g ¡De más!'),
    g('|Cambia las damas. |Come, y |torre a la columna abierta, a cambiar también.', 'Qxd6! cxd6 Rfe1', 'e1-e8 g')),
  e('SI VAS PERDIENDO', 'No cambies', 'Con desventaja: cambia peones, no piezas.', 'r', 'r4rk1/ppp2ppp/3q4/8/8/3Q1N2/PPP2PPP/R4RK1 b - - 0 1',
    g('Si fueras negras, cambiar damas *te mata. Aparta la dama y busca líos.', '', 'd6-d3 r', { apaga: false }),
    g('|Dama a f6: sigue viva la partida, y *ataca un peón.', 'Qf6', 'f6-b2 g'))
], [['Ganando', 'Cambia piezas, guarda peones'], ['Perdiendo', 'Guarda piezas, cambia peones'], ['Con poco sitio', 'Cambiar te da aire']],
[{ t: 'Simplifique', pos: 'r4rk1/ppp2ppp/3q4/8/8/3Q1N2/PPP2PPP/R4RK1 w - - 0 1', haz: 'linea', sol: 'Qxd6 cxd6 Rfe1', pista: 'Tiene una pieza de más.' }]);

tema('puesto', 'estrategia', 'El puesto avanzado', 'Una casilla donde nadie te echa', 0, [
  e('LA CASILLA', 'Un agujero en d5', 'Si ningún peón puede echarte, es tu casilla.', 'v', 'r2q1rk1/pp3ppp/3p1n2/2p1p1B1/4P3/2NP4/PPP2PPP/R2Q1RK1 w - - 0 1',
    g('Mira *d5: ningún peón negro la puede atacar. Es un agujero.', '', 'd5 g Agujero, c5 o, e5 o'),
    g('Pero *este caballo la vigila. |Cámbialo. |Come…', 'Bxf6! Qxf6', 'f6-d5 r'),
    g('|Y caballo a d5, atacando la dama. *De ahí no lo echa nadie.', 'Nd5!', 'd5-f6 g, d5 g ¡Rey del centro!', CERCA)),
  e('PARA TI', 'No hagas agujeros', 'Un peón no vuelve atrás: piensa qué deja débil.', 'r', '6k1/5ppp/8/8/8/8/5PPP/3Q2K1 b - - 0 1',
    g('Los peones no vuelven. Si |mueves este sin motivo, dejas *dos agujeros junto a tu rey.', 'g6', 'f6 r, h6 r'))
], [['Busca agujeros', 'Casillas sin peón que las cuide'], ['Cambia al vigilante', 'Y mete el caballo'], ['Tus peones', 'No vuelven: piensa antes']],
[{ t: 'Conquiste d5', pos: 'r2q1rk1/pp3ppp/3p1n2/2p1p1B1/4P3/2NP4/PPP2PPP/R2Q1RK1 w - - 0 1', haz: 'linea', sol: 'Bxf6 Qxf6 Nd5', pista: 'Primero, quite al que vigila d5.' }]);

/* El guion completo del vídeo de un tema: sus escenas y, al final, la chuleta con el resumen */
function guion(T, M) {
  if (!T.escenas) return null;
  const u = T.escenas[T.escenas.length - 1], pos = new M.Pos(u.desde); let ult = null;
  for (const s of (u.pre || []).concat(...u.golpes.map(x => x.an))) { const ls = M.legal(pos), q = s.split(' ')[0].replace(/[+#]/g, ''), m = ls.find(x => M.san(pos, x, ls).replace(/[+#]/g, '') === q); if (!m) throw new Error(`${T.id}: jugada ilegal ${s} en ${pos.fen()}`); ult = M.uci(m); pos.make(m); }
  const G = GRUPOS.find(x => x.id === T.grupo);
  const fin = { truco: 'GUÁRDATE ESTO', titulo: T.titulo, desde: pos.fen(), ult, golpes: [{ voz: 'Quédate con esto. ' + T.resumen.map(r => '*' + r[0].replace(/^¿?(.)/, (m, a) => m.slice(0, -1) + a.toLowerCase())).join('. ') + '. ¡Ahora, practícalo!', lista: T.resumen, cam: 'general' }] };
  return { formato: 3, n: T.id, tema: G.nombre, titulo: T.titulo, nombre: T.nombre, yo: T.yo, escenas: T.escenas.concat(fin) };
}
const API = { GRUPOS, TEMAS, guion, jugadas, esFen };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Teoria = API;
})(typeof self !== 'undefined' ? self : this);
