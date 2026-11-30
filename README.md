# Camada Zero

Canal de vídeos curtos sobre o que acontece de verdade dentro do computador, do app até o silício.
Quem apresenta é o **Nibble**, um tatu-bola que se enrola quando o assunto aperta.

Este repositório é o motor que faz os vídeos. Cada episódio é um `script.json` com o texto e a encenação;
o motor monta a cena em 3D, renderiza quadro a quadro e entrega um mp4 vertical com voz, efeitos e legenda.

```
script.json ─► validador ─► nota de retenção ─► linha do tempo ─► Three.js ─► PNG ─► ffmpeg ─► mp4
                                                                     ▲
                                                 Zig (WASM): placas, desgaste e partículas
```

## Rodar

Precisa de Node 22+, ffmpeg 6 ou mais novo (de preferência com libx264) e Chrome (ou Chromium).
Zig só se for mexer nos geradores.

```bash
make install
make dev                         # http://127.0.0.1:5173/?ep=ep01_tecla  (&t=12.5 congela num instante)
make stills    EP=ep01_tecla     # 3 PNGs por cena pra conferir enquadramento
make retention EP=ep01_tecla     # nota do roteiro e o que corrigir
make render EP=ep01_tecla
```

**GPU.** Tudo usa a placa de vídeo por padrão. O render: o motor testa os caminhos até a GPU (EGL, GL, Vulkan) e usa o primeiro que
funcionar; a linha `GPU: ...` no começo do render diz qual, e `CZ_ANGLE=vulkan` (ou `gl-egl`, `gl`) força
um. O GL vem antes porque numa RX 5500 XT o Vulkan deu a mesma imagem uns 16% mais devagar. Se o
caminho até a GPU não existir (CI, máquina sem placa), avisa e cai no SwiftShader (CPU), que funciona mas
leva horas em vez de minutos. `CZ_GPU=0` força o SwiftShader. `make gpu-check`
mostra o que travou cada caminho. Se o Chrome não estiver num caminho padrão, defina `CHROME_PATH`.

No Void, o pacote `chromium` não traz o `libvulkan.so.1` que o ANGLE procura na pasta do próprio Chrome,
e sem ele caem o Vulkan e o SwiftShader (que roda sobre Vulkan). O `make gpu-check` detecta e mostra o
conserto: `sudo ln -s /usr/lib/libvulkan.so.1 /usr/lib/chromium/libvulkan.so.1`, ou, sem root,
`CHROME_PATH` apontando pro Chrome que o Playwright baixa em `~/.cache/ms-playwright`.

**ffmpeg.** O vídeo também sai pela placa: o render pergunta ao ffmpeg o que ele tem e usa o primeiro destes que
funcionar de verdade: `h264_vaapi` ou `hevc_vaapi` na GPU (`/dev/dri/renderD128`; `CZ_VAAPI_DEVICE` troca, se
houver mais de uma placa), e só depois `libx264` (CRF 14, tune animation) e `libx265` na CPU. No VAAPI a
qualidade é por QP fixo (16 no final, 24 na prévia), porque o radeonsi da AMD só tem CQP, CBR e VBR. A linha
`Encoder: ...` diz qual foi, com qual ffmpeg. Com `CZ_GPU=0` a ordem inverte (CPU primeiro). `--codec
x264|x265|h264_vaapi|hevc_vaapi|prores` força um; se o ffmpeg não tiver, o erro diz qual flag de compilação
falta, e o `make video` faz o mesmo com os filtros de áudio. O que não tem caminho de GPU fica na CPU: a
conversão de cor pra BT.709 antes de subir o quadro pra placa e toda a parte de áudio (o `make video` copia o
vídeo sem recodificar). Na etapa da voz, o trabalho é na nuvem da ElevenLabs.

Sem `FFMPEG=/caminho/do/ffmpeg`, o pipeline procura todos os `ffmpeg` do PATH, pula os que não abrem (biblioteca
faltando) e prefere o primeiro que tenha VAAPI; o `make gpu-check` mostra qual ficou e quais foram pulados. Quem
compila o ffmpeg à mão precisa de `--enable-vaapi` (pacote `libva-devel`) pra placa e, pra reserva na CPU,
`--enable-gpl --enable-libx264 --enable-libx265`; confira com `ffmpeg -hide_banner -encoders | grep -E 'libx26|vaapi'`.

**Regressão visual.** `node pipeline/golden.mjs` só compara no SwiftShader, onde as referências de
`tests/golden` foram feitas. Num Chrome sem ele, pula e manda rodar no CI.

## Um episódio, de uma vez

```bash
make episodio EP=ep02_ram
```

Valida, gera a voz (só das cenas que mudaram), mostra a nota de retenção, renderiza a 60 fps na GPU,
faz as duas thumbnails e monta o vídeo com e sem voz. Tudo sai em `episodes/ep02_ram/output/`.
A chave da ElevenLabs é lida de `~/.config/camada-zero/env` se existir.

## Um episódio, passo a passo

```bash
make new       EP=ep02_ram TITLE="Por que a RAM esquece"   # esqueleto válido; o editor autocompleta pelo schema/
make validate  EP=ep02_ram                                  # o roteiro está certo?
make retention EP=ep02_ram                                  # o roteiro segura? (mire em 85+)
make stills    EP=ep02_ram                                  # o quadro está bonito?
make voice     EP=ep02_ram                                  # narração na ElevenLabs
make render EP=ep02_ram
make video     EP=ep02_ram                                  # voz + efeitos + trilha + .srt, em -14 LUFS
make thumb     EP=ep02_ram                                  # (já sai no fim do make render)
```

Como escrever o roteiro (ou pedir pra uma LLM escrever) está em [`docs/roteiro.md`](docs/roteiro.md).
Lá tem o catálogo completo, as regras de enquadramento e, principalmente, como não soar como IA.

## Retenção

`pipeline/retention.mjs` lê o roteiro e a linha do tempo e dá uma nota de 0 a 100. Ele confere:
duração, se a primeira frase abre uma pergunta em até 9 palavras, se o primeiro quadro já se mexe,
se tem título de gancho, se aparece algo novo na tela a cada ~3 s (e onde não aparece), ritmo da fala
quando já tem áudio, silêncio morto, se o fim responde o gancho e emenda no começo, pedido de inscrição
no fim e frases com cara de texto gerado.

O motor tem as peças pra isso:

- **`hook`**: título grande nos primeiros segundos, pra quem assiste sem som.
- **`teaser`**: o vídeo abre com um relance de uma cena futura e entra no gancho com chicote.
- **`loop`**: a última cena sai em chicote e emenda no começo; a última frase leva de volta à primeira.
- **`*ênfase*`**: legenda própria em âmbar, a lente fecha um pouco e soa um impacto grave.
- **Legenda por frase**: quebra na pontuação e antes de conectivo, nunca deixa artigo pendurado.

O `ep01_tecla` foi reescrito com isso: de 54 para 96 pontos, de 55 para ~40 s.

Uma nota alta não garante 70% de retenção, nem nenhum número. Ela garante que o roteiro não tem os
erros que derrubam vídeo curto. O resto é tema, thumbnail, voz e sorte com o algoritmo. Depois de
publicar, compare a curva de retenção do YouTube com os horários que o avaliador apontou.

## Por dentro

**Imagem.** Cada quadro é a média de 16 sub-quadros em HDR, com jitter de subpixel, de tempo e de lente:
antialiasing, motion blur de obturador 180° e profundidade de campo de verdade, sem blur falso em pós.
Depois vem oclusão de ambiente, bloom no que emite luz, ACES, vinheta, grão e correção de cor por cenário.
Tudo é função de `t`, então qualquer quadro sai idêntico em qualquer ordem.

**Nibble** (`engine/src/character/`). Modelado inteiro em código. Cada animação só define alvos; molas a
120 Hz perseguem esses alvos, orelhas, cauda e achatamento reagem à aceleração, e o braço alcança objetos
por cinemática inversa de dois ossos. Com o áudio da ElevenLabs, a boca abre em cada vogal no instante certo.

**Câmera** (`engine/src/stage/camera.js`). Enquadramentos, movimentos com início e fim parados, câmera na mão,
reações, vários planos por cena e transições (`whip`, `dive`, `rise`) que casam a velocidade no corte.

**Cenários** (`engine/src/stage/env/`). `bancada` (oficina à noite), `chip` (dentro do silício),
`vazio` (estúdio escuro) e `memoria` (corredor de bancos de DRAM). Toda superfície tem desgaste e
toda luz vem de algo que existe na cena.

**Zig** (`sim/`, compilado pra `wasm32-freestanding`). `gen.zig` roteia trilhas de placa de verdade
(caminho mínimo com curvas de 45° e 90°, ladrilhável) e gera os mapas de desgaste de madeira, tinta e
borracha. `sim.zig` simula partículas a passo fixo de 1/120 s com semente, então o motor pode saltar
pra qualquer instante e o resultado é sempre o mesmo. Os `.wasm` já vêm compilados em `engine/public/`.

**Fluidez.** O mesmo episódio sai a 30 ou 60 fps (`make render60`). `make smooth` percorre o episódio
sem renderizar e aponta picos de aceleração fora dos cortes.

## Thumbnail

O `make render` (e o `render60`) termina gerando duas thumbnails Full HD, abaixo de 2 MB cada,
sempre no mesmo estilo: `output/<ep>_thumb.jpg` (16:9, 1920x1080) e `output/<ep>_thumb_9x16.jpg`
(9:16, 1080x1920, pro Shorts e pras outras redes). Na 9:16 a marca, a camada e o título ficam no
terço de cima e o Nibble embaixo, centralizado, longe dos botões do feed. Na 16:9: O Nibble fica grande num terço olhando pra câmera, o título vem do
`thumb_title` (ou do `hook`) com `*trecho*` em âmbar, a etiqueta da camada vai no alto e a marca
CAMADA ZERO embaixo do lado dele, longe do relógio do YouTube. Pra mudar só a thumbnail:

```json
"thumb": { "scene": "sc05_cpu", "at": 1.2, "title": "O processador *larga tudo*",
           "side": "left", "nibble": { "mood": "excited" } }
```

Pra ajustar só a vertical: `"thumb": { "vertical": { "at": 2.0, "camera": { ... }, "title": "..." } }`.

`make thumb EP=... SCENE=3 AT=1.5 TITLE="..."` refaz as duas sem renderizar o vídeo
(`FORMATO=vertical` ou `FORMATO=wide` faz só uma).

## Produção e skills

- `docs/ideias.md`: banco de ideias (publicadas, na fila, descartadas). Tema publicado não volta.
- `docs/producao/ciclo.md`: a cada 48 h, aprende com os vídeos publicados e escreve os próximos 4 roteiros.
- `docs/producao/ideias-do-mes.md`: enche a fila com 60 ideias conferidas.
- `docs/modelos.md`: biblioteca de modelos 3D com foto, nota e estado (`make modelos` gera as fotos).
  `docs/producao/remodelagem.md` refaz os modelos fracos, em ordem.
  `docs/producao/refazer-03.md` refaz o ep03 ao ep12 com as skills novas, de dois em dois.
- Skills do Claude Code em `.claude/skills/`: `roteiro-retencao` (roteiro), `objetos-3d` (prefabs e cenários)
  e `fala-elevenlabs` (pronúncia). O dicionário de pronúncia fica em `voice/pronuncia.json`:
  `make fala EP=...` mostra o que a voz vai receber, `make fala-teste TEXTO="..."` testa uma frase.

## Arte do canal

A foto de perfil e os banners saem do próprio motor, com o Nibble de verdade, no tamanho que cada rede pede:

```bash
make brand                 # tudo em brand/out/
make brand PECA=youtube GUIAS=1     # desenha as áreas seguras por cima, pra conferir
make brand RASCUNHO=1               # metade do tamanho, 1 amostra: pra acertar enquadramento
```

| Peça | Tamanho | Onde o que importa precisa ficar |
|---|---|---|
| `perfil` | 800×800 | no centro: as redes mostram em círculo, até 32 px |
| `youtube` | 2560×1440 | faixa central de 1546×423 (o celular só mostra isso) |
| `x` | 1500×500 | fora do canto inferior esquerdo (a foto fica por cima) |

Texto, cena, câmera e pose de cada peça ficam em `brand/assets.json`. A câmera aceita posição livre:
`"camera": { "pos": [x, y, z], "target": [x, y, z], "fov": 24, "focus": "nibble" }`, que também vale
nos episódios. TikTok, Instagram e Kwai não têm banner: lá vai só a foto.

## Voz

```bash
export ELEVENLABS_API_KEY=sk_...      # só no ambiente, nunca em arquivo do repositório
make voices                           # lista as vozes da conta
echo '{ "voice_id": "SEU_ID" }' > voice.json
make voice EP=ep01_tecla
```

Os padrões puxam pro lado humano: estabilidade 0,35 (a entonação varia entre frases), style 0,3, gancho
um pouco mais rápido e fechamento mais calmo. O `||` do roteiro vira uma pausa do tamanho que a pontuação
pede. Uma cena pode ajustar a própria voz com `"voice": { "speed": 0.95 }`.

Há cache por cena: mudou uma frase, só aquela cena é gerada de novo. Cada caractere custa ~1 crédito;
um episódio de 40 s gasta uns 550. Dá pra usar a própria voz: salve `audio/<cena>.wav` e pule o `make voice`.

A voz passa por uma cadeia de masterização no `make video`: corte de grave, de-esser, -3 dB na faixa de
6,5 kHz (onde o pt-BR sintético fica estridente), um pouco de corpo em 180 Hz e compressão leve. Se a voz
escolhida ainda soar aguda ou ficar abafada, ajuste no `voice.json`, sem mexer no código:
`"eq": { "deess": 0.5, "harsh": -4, "air": -1.5, "body": 2 }`. O volume final é normalizado pelo pico,
com teto em -6 dBFS (`make video PEAK=-3` muda o teto). Pra mirar na loudness do YouTube em vez do pico:
`make video LUFS=-14` (teto de pico em -1,5 dB nesse modo).

O `make video` sintetiza os efeitos no ffmpeg (chicote, impacto da ênfase, clique, faísca, pulo), põe o
fundo de cada cenário, abaixa a trilha (`music.mp3`, opcional) quando há voz e gera a legenda `.srt`.

## Estrutura

```
shared/      catálogo e linha do tempo (navegador e Node usam os mesmos)
engine/src/  render/  character/  prefabs/  stage/ (cenários, câmera)  hud/  sim/ (ponte WASM)
sim/         geradores em Zig
pipeline/    validate, retention, render, voice, sfx, assemble, smoothness, golden
episodes/    um diretório por episódio (ep00 é o rolo de teste do Nibble, ep90 o catálogo de objetos)
docs/        roteiro.md
tests/       referências de imagem pra regressão visual
```

O CI compila o Zig, confere o esquema, valida os episódios, roda o verificador de fluidez e a
regressão visual. O que ainda falta está no [`ROADMAP.md`](ROADMAP.md).

Licença MIT.
