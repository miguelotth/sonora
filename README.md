# SONORA — O Universo dos Sons
Plataforma web educacional de áudio digital (Sistemas Multimídia). Tudo roda no navegador: sem backend.

## Executar
O microfone exige contexto seguro: use `localhost` ou HTTPS (não o arquivo solto dentro de um iframe).
```
npm start        # (ou npm run dev) http://localhost:8000, requer Node 18+
npm test         # testes da lógica (Node 18+)
```

## Estrutura
- `index.html` — páginas/seções dos módulos 01–06.
- `css/styles.css` — identidade visual (paleta #FEFEFE, #F5E0E0, #CFC5BF, #3E3732, #020202).
- `js/00-questions.js` — banco de perguntas (dados puros, testados em `tests/questions.test.js`).
- `js/00-logic.js` — lógica pura testável: Hz de notas MIDI, Nyquist, quantização, pontuação, exportação MIDI.
- `js/01-state` … `js/10-*` — estado/progresso (localStorage), serviço de áudio, utilitários de canvas e um arquivo por módulo.
- `js/12-disco.js` — disco da tela principal: gira sozinho e pode ser girado com mouse, toque ou setas do teclado (com inércia).
- `tests/logic.test.js` — testes com `node:test`.

## Mídias obrigatórias (Módulo 07)
Todas saem de uma **captura física feita pelo grupo**: `assets/fonte/captura_apresentacao.mp4` (gravação da apresentação, com a webcam e o microfone do computador, sem edição). Um único script gera tudo: `python tools/gerar_midias.py` (requer numpy, scipy, matplotlib, Pillow, librosa, vtracer e FFmpeg).

| Mídia | Arquivos | Origem e tratamento |
|---|---|---|
| Imagem matricial | `assets/img/foto_capturada.jpg`, `foto_reduzida.png`, `espectrograma_original.png`, `espectrograma_8k.png` | Quadro da webcam (436×244) e a mesma foto com 109×61 pixels e 16 cores; espectrogramas da voz (bitmap PNG) |
| Imagem vetorial | `assets/img/cadeia-adc.svg`, `voz-forma-de-onda.svg`, `foto-vetorizada.svg` | Desenho da cadeia de digitalização; contorno da forma de onda da voz; foto da webcam vetorizada. Camadas nomeadas, editáveis no Inkscape |
| Áudio digitalizado | `assets/audio/original_44k_16bit.wav`, `processado_8k_8bit.wav` | Voz gravada pelo microfone (trecho de 10 s, mono): 44,1 kHz/16 bits e 8 kHz/8 bits |
| Música (MIDI) | `assets/midi/composicao.mid` | Melodia da fala: a altura da voz (f0) transcrita em 39 notas, 120 BPM |
| Vídeo | `assets/video/captura_original.mp4`, `captura_webcam.mp4` | Trecho original (tela + webcam, 1280×720) e recorte tratado da webcam (436×244), H.264 + AAC, 30 quadros/s |
| Animação | `assets/img/animacao_webcam.gif` e Canvas em `js/11-m7-midias.js` | GIF de 3 s da webcam (30 quadros) e partículas animadas no Canvas |

O trecho usado vai de 24 s a 34 s da captura (`INI` e `DUR` em `tools/gerar_midias.py`). Para trocar o material, substitua `assets/fonte/captura_apresentacao.mp4`, ajuste `INI`, `FOTO_T` e o recorte `WEB` do script e rode-o de novo.

## Tecnologias
Web Audio API (osciladores, filtros, analisador, atraso), MediaDevices (microfone), Canvas API (ondas e espectro), SpeechSynthesis (diálogo do Módulo 05), localStorage (progresso).

## Fontes
Heading Now 91 e Garet (licenciadas) não estão incluídas: se você as tiver, coloque `HeadingNow91.woff2` e `Garet.woff2` em `assets/fonts/` e elas têm prioridade.
Por padrão o projeto usa alternativas abertas (licença OFL, arquivos locais, sem CDN): **Archivo** em largura expandida para títulos e **Outfit** para o texto.

## Imagens SVG no Inkscape
Abra os três SVG de `assets/img/` direto no Inkscape. Eles têm camadas nomeadas (Camadas e Objetos: Ctrl+Shift+L) e, quando há texto, ele é texto real. A foto e os espectrogramas são bitmaps (imagem matricial).

## Limitações
- Os scripts são clássicos (sem bundler) e compartilham escopo global; a ordem em `index.html` importa.
- Captura do microfone não funciona dentro de iframes sem permissão.
- A exportação MIDI gera uma trilha única (formato 0), sem dinâmica por nota.
