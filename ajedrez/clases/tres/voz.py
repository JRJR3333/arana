# La voz del profesor desde el ordenador: los mismos archivos y el mismo estilo que ajedrez/voz/voz.js (la eligió Juan el 2026-12-23).
# Uso: python3 voz.py carpeta-de-la-voz < lista.json   (lista: [{"txt", "crudo": salida.wav}]). Necesita: pip install sherpa-onnx
# A veces la voz se come una palabra. Por eso se escucha cada frase (Whisper base, que se descarga de GitHub a ~/.arana-oido la primera vez),
# se repite hasta 5 veces si falta algo y se queda la mejor toma. Con ARANA_SIN_OIDO=1 no se escucha.
import difflib, json, os, re, subprocess, sys, unicodedata, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import sherpa_onnx as s

ESTILO, VELOCIDAD, PASOS, TOMAS, BIEN = 7, 1.0, 8, 5, .97
D, HILOS = sys.argv[1], min(4, os.cpu_count() or 1)
OIDO = os.environ.get('ARANA_OIDO_DIR') or os.path.expanduser('~/.arana-oido')
OIDO_URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.tar.bz2'
f = lambda n: os.path.join(D, n)
# sherpa-onnx escribe un aviso por cada frase: fuera; los errores de Python sí salen
sys.stderr = os.fdopen(os.dup(2), 'w')
os.dup2(os.open(os.devnull, os.O_WRONLY), 2)


def crear_voz():
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=1, supertonic=s.OfflineTtsSupertonicModelConfig(
        f('duration_predictor.int8.onnx'), f('text_encoder.int8.onnx'), f('vector_estimator.int8.onnx'), f('vocoder.int8.onnx'), f('tts.json'), f('unicode_indexer.bin'), f('voice.bin')))))


def crear_oido():
    if os.environ.get('ARANA_SIN_OIDO'):
        return None
    p = lambda n: os.path.join(OIDO, 'base-' + n)
    if not os.path.exists(p('tokens.txt')):
        os.makedirs(OIDO, exist_ok=True)
        tar = os.path.join(OIDO, 'oido.tar.bz2')
        subprocess.run(['curl', '-fsSL', '-o', tar, OIDO_URL], check=True)
        subprocess.run(['tar', 'xjf', tar, '-C', OIDO, '--strip-components=1'], check=True)
        os.remove(tar)
    return s.OfflineRecognizer.from_whisper(encoder=p('encoder.int8.onnx'), decoder=p('decoder.int8.onnx'), tokens=p('tokens.txt'), language='es', num_threads=1)


# Lo escrito y lo oído, puestos igual: sin tildes, «efe siete» = «f7», y las formas en que Whisper escribe «jaque»
CAMBIOS = [(r'\bh?a[ck]+e(r|t)?\b|\bja[ck]+e\b|\bhaque\b', 'jaque'), (r'\b(h?a[ck]+(e|i)?|jaque|haqui) ?mate\b', 'jaque mate')] + \
    [(rf'\b{a}\b', b) for a, b in zip('uno dos tres cuatro cinco seis siete ocho hache efe ge be ve ce de'.split(), '1 2 3 4 5 6 7 8 h f g b b c d'.split())]


def igual(t):
    t = ''.join(c if c.isalnum() else ' ' for c in unicodedata.normalize('NFD', t.lower()) if unicodedata.category(c) != 'Mn')
    for a, b in CAMBIOS:
        t = re.sub(a, b, t)
    return t.replace(' ', '').replace('h', '')


def trabajar(lista):
    voz, oido, flojas = crear_voz(), crear_oido(), []
    g = s.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = ESTILO, VELOCIDAD, PASOS, {'lang': 'es'}
    for x in lista:
        mejor, nota, oyo = None, -1, ''
        for _ in range(TOMAS if oido else 1):
            a = voz.generate(x['txt'], g)
            p = np.array(a.samples, dtype='f4')
            if not len(p):
                continue
            if not oido:
                mejor, nota = p, 1
                break
            st = oido.create_stream()
            st.accept_waveform(a.sample_rate, p)
            oido.decode_stream(st)
            n = difflib.SequenceMatcher(None, igual(x['txt']), igual(st.result.text), autojunk=False).ratio()
            if n > nota:
                mejor, nota, oyo = p, n, st.result.text
            if n >= BIEN:
                break
        if mejor is None:
            raise RuntimeError('La voz no ha dicho nada: ' + x['txt'])
        with wave.open(x['crudo'], 'wb') as w:
            w.setparams((1, 2, voz.sample_rate, 0, 'NONE', ''))
            w.writeframes((np.clip(mejor, -1, 1) * 32767).astype('<i2').tobytes())
        if nota < .9:
            flojas.append(f'  {nota:.2f} {x["txt"]} → {oyo.strip()}')
    return flojas


lista = json.load(sys.stdin)
crear_oido()   # que se descargue una sola vez
with ThreadPoolExecutor(HILOS) as h:
    flojas = [y for r in h.map(trabajar, [lista[i::HILOS] for i in range(HILOS)]) for y in r]
if flojas:
    print('Frases que conviene repasar (lo escrito → lo oído):', *flojas, sep='\n', file=sys.stderr)
