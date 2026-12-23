// Clase 4 (aperturas), en 3D: la Escocesa, la apertura fija de Juan con blancas. Cómo se escribe un guion: ../tres/hacer3d.js.
// Todas las líneas comprobadas con el Stockfish del repo (profundidad 15-16, evaluación desde las blancas):
// 4.Cxd4 +0,25 · 4...Cxd4 5.Dxd4 +0,6 · 6...Ae7? 7.Dxg7 +2,9 · 4...Ac5 5.Ae3 Cf6? 6.Cxc6 +6,0
// 8...Cf6? 9.e5 +2,8 · reto: 13.Cf6+ mate en 2 (13...gxf6 o 13...Rd8, y 14.Dd7 mate; no hay otro mate en 2)
const E = ['e4', 'e5', 'Nf3', 'Nc6'];
const D = E.concat(['d4', 'exd4', 'Nxd4', 'Nxd4', 'Qxd4', 'd6', 'Nc3']);
const R = D.concat(['Bd7', 'Bf4', 'Ne7', 'O-O-O', 'a6', 'h4', 'Qb8', 'e5', 'd5', 'Nxd5', 'Bf5', 'e6', 'b5']);
module.exports = { formato: 3, n: 4, tema: 'Aperturas', titulo: 'Clase 4 · Aperturas', nombre: 'La Escocesa: ataca antes de que se enroque', yo: 0, escenas: [
  { truco: 'EL RETO', titulo: 'Hay mate en 2. ¿Lo ves?', pre: R, golpes: [
    { voz: 'Juegas la Escocesa con blancas, y su rey *no se ha enrocado. Hay mate en dos.', senala: [['e8 r ¡Sin enrocar!']], cam: 'general' },
    { voz: 'Con estos tres trucos llegarás tú a posiciones así.', mira: ['e8', 'd4', 'd5', 'd1'], cam: 'cerca' }] },
  { truco: 'TRUCO 1', titulo: 'Abre el centro ya', fijate: 'Líneas abiertas: tus piezas salen solas.', tono: 'v', pre: E, golpes: [
    { voz: 'Truco uno: abre el centro en la jugada tres. |Peón a d4.', an: ['d4 !'] },
    { voz: 'Si |él come, |tu caballo come.', an: ['exd4', 'Nxd4'] },
    { voz: 'Mira qué fácil: *un alfil sale por aquí, *el otro por aquí, y *la columna d espera a tu torre.', senala: [['c1-f4 g'], ['f1-c4 g'], ['d1 o Aquí irá tu torre']], cam: 'medio' }] },
  { truco: 'TRUCO 2', titulo: 'Tu dama vigila g7', fijate: 'Si un alfil se mueve, mira qué deja sin defender.', tono: 'v', pre: E.concat(['d4', 'exd4', 'Nxd4']), golpes: [
    { voz: 'Truco dos. Si cambia caballos: |comen en d4, y |tu dama come.', an: ['Nxd4', 'Qxd4'] },
    { voz: 'Ya no queda un caballo en c6 que la eche. Y desde el centro, tu dama *apunta a g7.', senala: [['d4-g7 g', 'g7 o Solo lo cuida el alfil']], cam: 'cerca' },
    { voz: '|Peón a d6, |caballo a c3, y |alfil a e7. Pero ha soltado *g7.', an: ['d6', 'Nc3', 'Be7 ?'], senala: [['g7 r ¡Sin defensa!']] },
    { voz: '¡|Dama come en g7! Un peón gratis, y *la torre atacada.', an: ['Qxg7 !'], senala: [['g7-h8 g', 'h8 r ¡Torre atacada!']], cam: 'cerca' }] },
  { truco: 'TRUCO 3', titulo: 'La trampa del alfil', fijate: 'Al mover el caballo, ataca también lo de detrás.', tono: 'v', pre: E.concat(['d4', 'exd4', 'Nxd4', 'Bc5']), golpes: [
    { voz: 'Truco tres. Si saca el alfil a c5, |defiende tu caballo con alfil a e3.', an: ['Be3 !'], cam: 'medio' },
    { voz: 'Hay una amenaza escondida: *tu alfil mira al suyo, y *solo tu caballo está en medio.', senala: [['e3-c5 g', 'c5 r Sin defensa'], ['d4 o En medio']], cam: 'cerca' },
    { voz: 'Si no la ve y juega |caballo a f6, |tu caballo come en c6.', an: ['Nf6 ?', 'Nxc6 !'] },
    { voz: 'Ataca *la dama, y tu alfil ataca *al suyo. ¡Dos a la vez!', senala: [['c6-d8 g', 'd8 r Amenaza 1'], ['e3-c5 g', 'c5 r Amenaza 2']], cam: 'medio' },
    { voz: '|Peón come, y |alfil come en c5. Has ganado una pieza.', an: ['bxc6', 'Bxc5'] }] },
  { truco: 'EL PLAN', titulo: 'Enroca largo y rompe', fijate: 'Si su rey sigue en el centro, abre el centro.', tono: 'v', pre: D.concat(['c6']), golpes: [
    { voz: '¿No cae? Este es tu plan. |Alfil a f4, |dama a e7, y |enroque largo.', an: ['Bf4', 'Qe7', 'O-O-O'], cam: 'medio' },
    { voz: 'Con una jugada, tu rey se guarda y *tu torre ya mira la columna.', senala: [['d1-d6 g', 'd6 r Peón presionado']] },
    { voz: 'Si juega |caballo a f6, ahora toca romper: ¡|peón a e5!', an: ['Nf6 ?', 'e5 !'] },
    { voz: '|Él come, |tu alfil come. Todo está abierto, y *su rey sigue en medio.', an: ['dxe5', 'Bxe5'], senala: [['d1-d8 g', 'e8 r ¡Tarde para él!']], cam: 'general' }] },
  { truco: 'TU TURNO', titulo: 'Mate en 2: encuéntralo', fijate: 'Mira los jaques, aunque pierdas una pieza.', pre: R, golpes: [
    { voz: 'Vuelve al reto. *Tu peón de e6 ayuda mucho. Busca un jaque fuerte. ¡Tiempo!', senala: [['e6 o Tu peón ayuda', 'e8 r']], pausa: 5, cam: 'medio', apaga: false }] },
  { truco: 'SOLUCIÓN', titulo: 'Caballo a f6', fijate: 'El jaque aparta tu caballo y abre la columna.', tono: 'v', pre: R, golpes: [
    { voz: '¡|Caballo a f6, jaque!', an: ['Nf6+ !!'], cam: 'cerca' },
    { voz: 'El caballo se ha quitado de en medio: *tu dama ya llega a d7.', senala: [['d4-d7 g', 'd7 g ¡Entrada libre!']], cam: 'medio' },
    { voz: 'Si |el peón come, |dama a d7. ¡Jaque mate!', an: ['gxf6', 'Qd7# !!'], cam: 'cerca' },
    { voz: '*El peón protege a la dama. Y si el rey se iba a d8, era el mismo mate.', senala: [['e6-d7 a', 'd7 a Protegida']], cam: 'medio' }] },
  { truco: 'GUÁRDATE ESTO', titulo: 'Tu Escocesa', pre: R, golpes: [
    { voz: 'Tu Escocesa en tres ideas. *Abre con d4, *enroca pronto, y *rompe con e5.', lista: [['Peón a d4', 'En la jugada tres'], ['Enroca pronto', 'Largo, si puedes'], ['Rompe con e5', 'Si su rey sigue en el centro']], cam: 'general' },
    { voz: 'Mira siempre *g7 y *c5. Y *en bala, juega las primeras de memoria y guarda el tiempo. ¡Hasta la próxima!', lista: [['g7', '¿Ha movido su alfil?'], ['c5', '¿Está su alfil sin defensa?'], ['En bala', 'La apertura, de memoria']], cam: 'general' }] }
] };
