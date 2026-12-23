/* La voz en su propio hilo (0.70.0): así se puede ir haciendo mientras el vídeo ya se está viendo, sin tirones. Lo usa voz.js. */
importScripts('voz.js');
let voz = null;
onmessage = async e => {
  const { id, base, texto, velocidad } = e.data;
  try {
    if (base) { voz = await VozProfesor.cargarAqui(base, f => postMessage({ progreso: f })); postMessage({ id, frecuencia: voz.frecuencia }); }
    else { const pcm = (await voz.pcm(texto, velocidad)).slice(); postMessage({ id, pcm }, [pcm.buffer]); }
  } catch (x) { postMessage({ id, error: (x && x.message) || String(x) }); }
};
