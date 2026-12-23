# La voz de los vídeos del profesor

Juan la eligió el 2026-12-23 (voz 4, «chico») para todos los vídeos: quería una como las de TikTok. La de TikTok es de esa empresa; esta es libre. Antes era Piper carlfm. No se cambia sin preguntarle.

- `voz.js`: la voz en Araña (`VozProfesor.cargar('voz/')`), y `obrero.js`, su hilo. Estilo 7, velocidad 1, 5 pasos.
- `../clases/tres/voz.py`: la misma voz desde el ordenador (`pip install sherpa-onnx`), con 8 pasos. Escucha cada frase y repite las que salen mal.
- `*.int8.onnx`, `tts.json`, `unicode_indexer.bin` y `voice.bin`: Supertonic 2 de Supertone, reducido a 8 bits por sherpa-onnx (https://github.com/k2-fsa/sherpa-onnx, versión `tts-models`, `sherpa-onnx-supertonic-tts-int8-2026-03-06`). Código MIT (`LICENSE-supertonic.txt`); el modelo, OpenRAIL-M (https://huggingface.co/Supertone/supertonic-2): uso libre, con usos prohibidos (engañar, suplantar a alguien, hacer daño).
- `ort.wasm.min.js` y `ort-wasm-simd.wasm`: onnxruntime-web 1.18.0 (MIT), de un solo hilo.
- No se modifican. Pesan unos 105 MB; se descargan la primera vez que se abre un vídeo hecho en el aparato y `sw.js` los guarda.
