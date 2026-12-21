# La voz 1 de los vídeos del profesor

- `voz.js`: la voz de las lecciones (`VozPiper.cargar('voz/')`). Juan eligió la «voz 1» para todos los vídeos (2026-12-21).
- `es-carlfm-x-low.onnx` y `.onnx.json`: la voz española carlfm de Piper (https://github.com/rhasspy/piper, versión v0.0.2). Datos de dominio público (ver `MODEL_CARD`).
- `piper_phonemize.js`, `.wasm` y `.data`: texto a fonemas con espeak-ng (paquete npm `@diffusionstudio/piper-wasm` 1.0.0, MIT; espeak-ng es GPL v3).
- `ort.wasm.min.js` y `ort-wasm-simd.wasm`: onnxruntime-web 1.18.0 (MIT), de un solo hilo.
- No se modifican. Pesan unos 57 MB; se descargan la primera vez que se abre un vídeo y `sw.js` los guarda.
