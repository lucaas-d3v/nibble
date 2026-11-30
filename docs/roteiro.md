# Contrato de roteiro — Camada Zero

Use este arquivo como instrução de sistema para uma LLM gerar episódios, ou como referência ao escrever à mão.
No Claude Code, a skill `roteiro-retencao` (em `.claude/skills/`) segue este contrato com foco total em retenção.
A saída é **um único objeto JSON** salvo em `episodes/<episode_id>/script.json`. Rode `make validate` antes de renderizar.

## O canal

**Camada Zero**: vídeos verticais 9:16 de **25 a 40 s** que respondem "o que acontece de verdade quando você…",
descendo camada por camada até o hardware. Quem apresenta é o **Nibble**, um tatu-bola.

Regras editoriais:

- Toda afirmação técnica precisa ser verdadeira. Simplificar pode; inventar não. Na dúvida, corte a frase.
- Uma ideia por cena. Estrutura: gancho → 3 ou 4 camadas → fechamento que volta ao gancho.
- `hud_text`: até 5 palavras e 24 caracteres. `layer`: "camada N · nome" (a numeração desce ao longo do vídeo).

## Escrever como gente

O texto vai ser falado por uma voz sintética, e o público de vídeo curto reconhece texto de IA em
duas frases. O que mais denuncia não é a voz, é o roteiro. Então:

- **Fale como fala.** "pra", "tá", "aí", "a gente". Frase curta. Nada de "dessa forma", "através de", "realiza".
- **Número no lugar de adjetivo.** "mil vezes por segundo" em vez de "extremamente rápido";
  "menos que uma piscada" em vez de "em frações de segundo".
- **Uma imagem concreta por cena**, de coisa que a pessoa já viu: a letra na tela, o cabo, a tecla afundando.
- **Proibido** (o `make retention` acusa): "imagine", "você sabia", "neste vídeo", "hoje vamos", "vamos explorar",
  "mergulhar", "fascinante", "incrível", "desvendar", "jornada", "no mundo de hoje", "em resumo", "crucial",
  "fundamental", "essencial", "a magia de", "não é apenas… é", "por trás das cenas", "basicamente".
- **Sem lista de três** ("rápido, eficiente e seguro"). É o tique mais reconhecível de texto gerado.
- **Sem travessão** pra emendar frase. Ponto final resolve.
- **Pode ter graça**, desde que seja verdade: "e o teclado? Continua quieto, esperando o PC perguntar".
- **Siglas**: só as que todo mundo usa (PC, USB, TV). O resto vira palavra ("o processador", não "CPU").

## Retenção

Ninguém garante uma porcentagem de retenção: ela depende do tema, da thumbnail, da voz e de pra quem o
algoritmo mostra. O que dá pra garantir é que o vídeo não tenha nenhum dos motivos clássicos de abandono.
`make retention EP=...` dá uma nota de 0 a 100 e diz o que corrigir primeiro. Mire em 85 ou mais.

- **Primeira frase com até 9 palavras**, abrindo uma pergunta, uma contradição ou um número.
  "Seu teclado nunca avisa que você apertou." é melhor que "Hoje vamos ver como funciona o teclado."
- **A voz entra de cara** (até 0,35 s), ou até 1 s se tiver título de gancho na tela.
- **`hook`** no episódio: título grande nos primeiros ~2,5 s, até 7 palavras, `*trecho*` em âmbar.
  Metade das pessoas assiste sem som; é o título que segura essas.
- **`teaser`** no episódio: `{ "scene": "sc05_cpu", "at": 1.3, "dur": 0.8 }` abre o vídeo com um relance
  de 0,8 s de uma cena futura (sem voz, com o título por cima) e entra no gancho com chicote.
  O primeiro quadro já está em movimento.
- **Algo novo na tela a cada ~3 s**: ênfase, `shots`, `overlays`, `labels`, `keys`, `appear_at`, ação do Nibble.
  O avaliador aponta os trechos parados com o horário.
- **Ênfase** (`*palavra*`): vira legenda própria, a lente fecha um pouco e soa um impacto grave.
  Uma ou duas por cena; mais que três vira barulho.
- **25 a 40 s.** Passou disso, corte uma ideia inteira, não acelere a fala.
- **Feche respondendo o gancho** (cena `payoff`) e **emende no começo**: `"loop": true` faz a última cena
  sair em chicote e a última frase deve levar de volta à primeira. Quem não percebe o corte assiste de novo.
- **`thumb_title`**: o texto da thumbnail 16:9 (até 6 palavras, `*trecho*` em âmbar). Pode ser diferente
  do `hook`: o hook segura quem já está vendo, a thumbnail faz clicar. `"thumb"` ajusta cena, instante e pose.
- **Sem "se inscreve" no fim.** Entrega que acabou e quebra o loop.
- **Pausas**: `||` vira um respiro do tamanho que a pontuação pede (vírgula curta, ponto médio,
  pergunta mais longa). Não use pra drama em toda frase.

## Enquadramento

- Eixo X visível: de **-0.9 a 0.9**. Chão em `y = 0`.
- Nibble fica embaixo à esquerda: `pos` perto de `[-0.5, 0, 0.7]`, `rotY` entre 0.4 e 0.7.
  Virado para a direita, o focinho aparece em 3/4, que é o que faz ele ler como tatu. De frente
  (`rotY` perto de 0) o focinho aponta para a lente e encurta.
- O objeto em exibição fica no alto: `y` entre 1.5 e 2.0, `x` entre 0 e 0.35, inclinado para a câmera (`rot[0]` ≈ 1.0 para peças planas).
- A legenda ocupa a faixa de baixo; não ponha nada importante com `y < 0.3` na frente do Nibble.

## Catálogo

| Campo | Valores |
|---|---|
| `outfit` | `none`, `esd` (pulseira antiestática), `hoodie`, `goggles` |
| `environment` | `bancada` (oficina à noite, cheia de objetos; bom para hardware físico), `chip` (cidade de lógica dentro do silício; bom para o que acontece eletricamente), `vazio` (estúdio escuro; bom para conceito abstrato e software), `memoria` (corredor de bancos de DRAM; RAM, cache, armazenamento) |
| `tone` | `hook`, `curious`, `explain`, `payoff`, `outro` |
| `camera` | `hero` (plano geral, padrão), `closeup` (Nibble da cintura para cima), `face` (rosto; bom para reação e thumbnail), `prop` e `macro` (no objeto de `focus`), `top`, `low` |
| `nibble.anim` | ver tabela abaixo |
| `nibble.look` | opcional: `camera` ou `focus` fixa o olhar a cena toda |
| `camera_move` | opcional: `push`, `pull`, `orbit`, `crane`, `drift`, `static` (padrão `auto`, escolhe pelo `tone`) |
| `voice` | opcional, ajuste da voz na cena: `{ "speed": 0.95, "stability": 0.5 }` (padrão: gancho 1,05, payoff 0,95) |
| `transition` | opcional, transição de entrada da cena: `whip`, `dive`, `rise`, `cut` (padrão `auto`: `whip` no mesmo cenário, `dive`/`rise` ao descer/subir de camada). Para `auto` funcionar, use `layer` como "camada N · nome". |

### Animações do Nibble

Todas são procedurais e reagem à narração: enquanto há fala, a boca mexe por sílaba, a cabeça
marca o ritmo, o filete âmbar da carapaça pulsa com a voz e os braços fazem gestos sorteados
(abrir, apresentar, contar, dar de ombros). Nas pausas (`||`) ele volta ao repouso.

| anim | O que faz |
|---|---|
| `roll_in` | Entra rolando como bola, desenrola com um pulinho e abre os braços. Use na primeira cena. |
| `talk` | Apresentador: gestos de fala, olha para a câmera, de vez em quando olha o objeto. |
| `point` | Aponta para o objeto de `focus` com o braço do lado dele, olha, depois volta para a câmera. Após ~3 s vira `talk`. |
| `think` | Mão sob o focinho, cabeça inclinada, olhar para o alto; o filete pisca como se estivesse processando. |
| `shock` | Pulo de susto com as mãos para cima, pupilas pequenas. Depois de ~2,5 s volta a falar ainda surpreso. |
| `celebrate` | Três pulinhos com os braços para cima e olhos sorrindo, depois fala animado. |
| `wave` | Acena com o braço do lado da câmera. Bom para abertura ou encerramento. |
| `press` | Estica o braço e aperta um objeto (ver Coreografia). |
| `idle` | Respira, troca o peso de perna, olha em volta. |

### Coreografia

- **Humor**: `nibble.mood`: `happy`, `excited`, `serious`, `confused`, `sad` (viés de expressão por cima da animação).
- **Apertar/tocar**: `nibble.anim: "press"` com `nibble.target: { "obj": "<id>", "local": [x,y,z], "at": 1.4, "hold": 0.6 }`.
  O braço chega no ponto por cinemática inversa, o corpo inclina e a cabeça acompanha. Numa `key`, a tecla
  afunda sozinha quando a mão chega. O objeto precisa estar ao alcance (uns 0,3 do ombro): mesa, perto dos pés.
- **Quadros-chave** em qualquer objeto: `"keys": [{ "t": 0, "pos": [...] }, { "t": 3, "pos": [...], "rot": [...], "scale": 1.2 }]`
  (curva suave, sai e chega parado; combina com `float`).
- **Vários planos na cena**: `"shots": [{ "at": 2.4, "camera": "prop", "focus": "<id>", "camera_move": "push", "blend": true }]`.
  O primeiro plano é o `camera` da cena; `blend` faz a câmera ir suave do plano anterior em vez de cortar.

### Objetos (`objects[].type`)

Comuns a todos: `id`, `pos`, `rot`, `scale`, `float` (flutua e gira devagar), `appear_at` (entra com pop).

| type | Opções |
|---|---|
| `key` | tecla mecânica: tampa esculpida (concha em cima, legenda impressa) num switch com as travas de encaixe, numa plaquinha (base em y = 0, topo da tampa em y = 0,78). `label`, `press_at`, `hold`, `cutaway` (tampa e carcaça de plástico transparente: aparecem a haste em cruz entrando na tampa, a mola e os contatos), `color` (tampa; padrão ardósia; tampa clara ganha legenda escura), `stem` (cor da haste). Âncoras: topo da tampa `[0, 0.78, 0]` (onde o Nibble aperta), contatos `[0, 0.14, 0.1]`, haste `[0, 0.55, 0]`. Na mesa ao lado do Nibble ~0,45; em corte, flutuando, ~1,1 |
| `key_matrix` | `rows`, `cols`, `hit: [linha, coluna]`, `hit_at`, `scan_period` |
| `chip` | circuito integrado de 16 pernas em asa de gaivota, corpo chanfrado com gravação e a marca do pino 1 (0,9 × 0,14 × 0,42, pernas até ±0,31; centro na origem, gravação pra +y). `label`, `on_at` (a bolinha do pino 1 acende), `color`. Âncoras: gravação `[0, 0.066, 0]`, pino 1 `[-0.37, 0.066, 0.12]`, pernas da frente `[0, -0.1, 0.29]` |
| `cpu` | `label`, `cutaway` (a tampa abre e mostra o silício, planta gerada no Zig), `open_at`, `active`, `seed` |
| `ram` | pente de memória (1,4 × 0,36, centro na origem, chips pra +z, contatos pra -y). `active` (os chips acendem em onda). Âncoras: chip do meio `[0.08, 0.04, 0.025]`, contatos `[0, -0.14, 0.012]`, entalhe `[-0.08, -0.17, 0]` |
| `cable` | cabo USB: capa de borracha, conector com bota, capa de plástico e ponta de metal; a ponta termina exatamente em `from`/`to` (é ali que encaixa). `from`, `to` (locais), `sag`, `bow`, `radius` (padrão 0,045), `color`, `plug` (`usb-c` padrão, `usb-a`, `none`), `pulses` (faixas de luz correndo por dentro), `speed`, `start_at`, `pulse_color`, `loop` (false: cada pulso passa uma vez) |
| `bit_grid` | `pattern` ("01000001"), `cols`, `start_at`, `stagger` |
| `transistor` | `on_at`, `period` (liga e desliga) |
| `screen` | monitor de moldura fina, aresta chanfrada, pescoço de metal e base oval (painel 1,48 de largura, centro do painel na origem, frente pra +z). `text`, `type_at`, `char_time` (a letra aparece com o cursor ciano). Âncoras: centro da tela `[0, 0.02, 0.03]`, canto de cima à direita `[0.7, 0.44, 0.03]`, base `[0, -0.82, 0]` |
| `particles` | `kind`: `sparks`, `flow`, `dust`; `count`, `speed`, `spread`, `length`, `floor`, `size`, `color`, `start_at` |
| `ssd` | `active` (chips piscam) |
| `fan` | ventoinha de gabinete de 120 mm: moldura quadrada com abas e furos nos cantos, 7 pás curvas, cubo com adesivo (1 × 0,21 × 1, eixo em y, frente pra +y). `rpm`, `spin_at`, `blades`, `color` (pás), `glow` (cor do anel fino na borda; 0 desliga), `frame` (false: só o rotor). Âncoras: adesivo `[0, 0.105, 0]`, furo do canto `[0.4375, 0.105, -0.4375]`. Pra ver de frente, `rot[0]` ≈ 1,1 |
| `gpu` | placa de vídeo de duas ventoinhas (2,0 × 0,3 × 0,9, centro da placa na origem, ventoinhas pra +y, suporte com as portas em -x). `rpm`, `spin_at`, `glow` (cor da faixa de luz). Âncoras: ventoinha da esquerda `[-0.48, 0.25, 0]`, faixa `[0, 0.25, 0.43]`, portas `[-1.02, 0.12, 0]` |
| `hdd` | HD de 3,5": caixa de alumínio com a tampa escovada, parafusos e etiqueta (1,016 × 0,26 × 1,47, centro na origem, tampa pra +y). `cutaway` tira a tampa: prato espelhado, braço triangular com a cabeça na ponta, ímã do atuador, rampa. `rpm` (padrão 120; 5400 vira borrão), `seek_at` (o braço sai da rampa e busca trilhas; a cabeça acende quando assenta). Âncoras: eixo `[0, 0.04, -0.2]`, cabeça em repouso `[0.43, 0.03, 0.04]`, ímã `[0.45, 0.08, 0.6]`, etiqueta `[0, 0.13, 0.25]` |
| `gate` | porta lógica no símbolo clássico, em relevo (E em D, OU curvo, OU exclusivo com a segunda curva, NÃO em triângulo, bolinha na saída que nega), deitada (relevo pra +y, saída pra +x); os fios acendem com o valor. `gate`: `and`, `or`, `xor`, `nand`, `nor`, `not`; `inputs` (ex.: `["00","01","10","11"]`), `step`, `start_at`. Âncoras: entradas `[-0.85, 0, ∓0.18]`, saída `[0.95, 0, 0]`, símbolo `[0, 0.06, 0]`. Inclinada pra câmera: `rot[0]` ≈ 0,9 |
| `mem_cells` | `rows`, `cols`, `pattern`, `write_at`, `row_time`, `leak` (carga vaza; DRAM), `refresh` |
| `packet` | pacote de rede desenhado como pacote de verdade: caixinha com a fita colorida do cabeçalho numa ponta e a etiqueta de envio na frente (0,62 × 0,3 × 0,3, centro na origem, etiqueta pra +z). `label` (o tipo, na etiqueta), `color` (fita) (use `keys` para mover). Âncoras: etiqueta `[0.07, 0, 0.15]`, cabeçalho `[-0.22, 0.15, 0]`, topo `[0, 0.15, 0]` |
| `terminal` | `lines` (`$` verde, `!` vermelho), `type_at`, `char_time` |
| `phone` | celular genérico, sem marca (147 × 71 mm, maior lado = 1, centro na origem, tela pra +z). `ui`: estado da tela, objeto ou lista (o primeiro vale desde o início, os seguintes entram no `at`): `battery`, `map`, `login`, `storage`, `camera`, `qr`, `download`, `text`, `video`, `spectrum`, `photo`, `talk`, `game`, `off`. Os numéricos animam com `from`, `to`, `at`, `dur` (bateria e download em %, pontinhos da senha, GB, andamento do ponto no mapa de 0 a 1). Extras: `map` (`card` "200 m", `banner` "SEM INTERNET", `acc` halo, `rings: { at, dur, n }` círculos de distância que se cruzam no ponto), `login` (`result` "ok"/"error", `result_at`), `camera` (`press_at`, `subject: "remote"`, `ir_at`), `qr` (`torn` 0–0,3, `corner` `br`/`tl`, `ok_at`, `result`, `fail_at`, `fail_text`), `download` (`file`, `sub`), `text` (`text`, `size`, `color`, `type_at`), `video` (`buffering` mostra a rodinha, `progress` onde parou; tocando, `from`/`to` andam a barra), `spectrum` (faixa de 380 a 1100 nm: `eye_at` colchete do olho, `cam_at` colchete da câmera, `mark_at` marca do controle em 940 nm), `talk` (rosto falando: `mouth_at`, `mouth_dur`, `delay` do balão de fala, `say`), `game` (alvo com `hit_at`: clarão e "BUM!"). `status`: `{ time, signal (-1 = sem rede), wifi, airplane, bluetooth, battery }`. `color` (traseira). Âncoras: centro da tela `[0, 0, 0.034]`, topo da tela `[0, 0.42, 0.034]`, botão lateral `[0.245, 0.2, 0]`, ilha de câmera (atrás) `[-0.12, 0.33, -0.045]`. Escala: na mesa ao lado do Nibble ~0,55; em exibição 0,9 a 1,3 |
| `satellite` | satélite de navegação genérico, sem bandeira: manta dourada amassada, duas asas de painel com moldura, antena de navegação com 12 hélices apontando pra Terra (asas = 1, centro na origem, antenas pra -y). `broadcast_at` (anéis de sinal descendo, como quem grita pra baixo), `period`, `color`. Âncoras: corpo `[0, 0, 0.11]`, antenas `[0, -0.17, 0]`, ponta da asa `[0.5, 0, 0]`, radiador (topo) `[0, 0.14, 0]`. No céu, escala 0,4 a 0,9; aguenta close (as hélices leem de baixo) |
| `beam` | feixe de rádio reto entre dois pontos: `from`, `to` (locais ao objeto; com `pos` [0, 0, 0] são posições de mundo), `start_at`, `speed`, `pulses`, `loop` (false = um pulso só, que chega e para), `color`, `radius`, `opacity` |
| `microwave` | micro-ondas de bancada genérico (1 × 0,58 × 0,74, base em y = 0, frente pra +z; dobradiça à esquerda). `on_at` (luz, prato girando, visor contando), `off_at`, `timer` (s), `open_at` (abre a porta), `food` (`mug` ou `none`), `leak_at` (anéis âmbar fracos saindo da porta), `leak_period`, `leak_strength`, `color`. Âncoras: janela `[-0.14, 0.3, 0.38]`, visor `[0.36, 0.47, 0.38]`, grade `[-0.3, 0.42, 0.38]`. Na mesa ao lado do Nibble ~0,9 a 1,0 (menor que o real, pra caber no quadro) |
| `router` | roteador Wi-Fi genérico (1 × 0,15 × 0,65, antenas 0,68, base em y = 0). `antennas` (2 a 4), `on_at`, `traffic` (0 a 1, LEDs piscam mais), `wave_at` (anéis de Wi-Fi saindo), `period`, `tilt` (abre as antenas), `color`. Âncoras: LEDs `[0, 0.1, 0.33]`, ponta da antena do meio `[0, 0.86, -0.26]` |
| `wave` | onda senoidal brilhante ao longo de x: `length`, `wavelength`, `amplitude`, `speed` (ciclos/s; negativo anda pra esquerda), `start_at` (se desenha da esquerda pra direita), `draw`, `stop` (0 a 1, onde a onda para), `color`, `intensity`, `radius`. Pra comparar frequências, duas ondas com o mesmo `wavelength` uma sobre a outra |
| `external_hd` | HD externo portátil genérico (1 × 0,7 × 0,13, centro na origem, rótulo na face +z, porta USB em +x). `label` (padrão "1 TB"), `active` (LED), `cable` (false tira o cabo), `color`. Âncoras: rótulo `[0, 0, 0.066]`, porta `[0.5, 0, 0]` |
| `monitor` | monitor de PC genérico, tela 16:9 em canvas (1 de largura, base em y = 0). `ui` como no celular: `drive` (gerenciador de arquivos: `name`, número grande com `from`/`to`/`at`/`dur`, `unit`, `used`, `bytes`, `caption`, `icon: false` encosta o texto à esquerda), `text`, `off`. Âncoras: centro da tela `[0, 0.66, 0.03]` |
| `remote` | controle remoto de TV genérico (0,25 × 1 × 0,12, centro na origem, botões pra +z, LED na ponta +y). `press_at` (o botão de ligar afunda), `hold`, `ir_at`, `ir_dur` (o LED pisca roxo como a câmera vê; sem eles, o LED fica escuro como o olho vê), `color`. Âncoras: LED `[0, 0.5, 0.02]`, ligar `[0, 0.36, 0.06]`, direcional `[0, 0.12, 0.06]` |
| `subpixels` | a tela de muito perto: pontinhos vermelhos, verdes e azuis em fundo preto (maior lado = 1, virada pra +z). `layout` (`diamond`, o OLED de celular; `stripe`, LCD), `cols`, `rows`, `color` ([r, g, b] de 0 a 1), `to`/`at`/`dur`, `steps` ([{ at, color, dur }] em sequência), `split` ({ x, color }: outra cor a partir da fração x das colunas), `off` (brilho do apagado), `peak` |
| `card` | cartão de banco genérico, sem bandeira (padrão ID-1, maior lado = 1, centro na origem, frente pra +z). `cutaway` (corpo transparente com a antena de cobre), `powered_at`/`powered_until` (antena e chip acendem), `color`. Âncoras: chip `[-0.3, 0.05, 0.007]`, antena `[0.42, 0.25, 0]` |
| `card_reader` | maquininha de cartão genérica (0,47 × 1 × 0,3, centro na origem, tela pra +z). `ui` em lista: `{ kind: "pos", status: "wait" \| "reading" \| "ok", amount, text }`; `field_at`/`field_until` (anéis do campo saindo da tela), `period`, `color`. Âncoras: tela `[0, 0.26, 0.11]`, teclado `[0, -0.2, 0.1]` |
| `earbuds` | fones intra-auriculares com haste e ponteira de silicone, estojo de seixo com tampa na dobradiça, genéricos (estojo = 1 de largura, emenda da tampa em y = 0, frente pra +z; os fones flutuam acima do estojo aberto). `open`, `play_at`/`play_until` (anel âmbar pulsando na face: tocando), `color`. Âncoras: fone esquerdo `[-0.25, 0.62, 0.1]`, direito `[0.25, 0.62, 0.1]`, LED `[0, -0.1, 0.4]`, dobradiça `[0, 0, -0.39]` |
| `qr_paper` | QR code impresso num papel 1 × 1 (centro na origem, frente pra +z; módulos gerados, não é um código legível). `torn` (0 a 0,35), `corner` (`br`, sem quadrado de posição; `tl` leva um quadrado), `torn_at`, `scribble`, `highlight` (`finders` acende os três quadrados; `data` pinta mensagem de ciano e sobra de âmbar), `highlight_at`, `heal_at` (o pedaço rasgado volta em âmbar). Âncoras: quadrado de cima à esquerda `[-0.33, 0.33, 0.01]`, rasgo `[0.36, -0.36, 0.01]` |
| `box`, `sphere`, `cylinder`, `arrow` | `color`, `metal`, `emissive`, `intensity` |

### Ênfase e sobreposições

- `*palavra*` ou `*várias palavras*` na narração: legenda própria em âmbar, pancada de lente e som de impacto
  (os asteriscos não vão para a voz). Ver Retenção.
- `overlays[]` na cena:
  - `{ "type": "counter", "at": 6.2, "dur": 0.9, "from": 0, "to": 4, "format": "hex", "digits": 2, "label": "código da tecla A", "pos": [0.5, 0.27] }`
    (`format`: `dec`, `hex`, `bin`; `pos` em fração da tela)
  - `{ "type": "code", "at": 1.0, "text": "if (tecla) {\n  envia(0x04);\n}", "char_time": 0.035, "pos": [0.5, 0.3] }`
  Não ponha sobreposição e etiqueta no mesmo lugar: a sobreposição substitui a etiqueta.
  `until` (segundos na cena) tira a sobreposição antes do fim da cena, pra dar lugar à próxima. Vale para `labels` também.

### Etiquetas (`labels[]`)

`text`, `side` (`left`/`right`), `at` (segundos na cena), `lift` (altura relativa, padrão 0.07) e `anchor`:
`[x, y, z]` no mundo ou, de preferência, `{ "obj": "<id>", "local": [x, y, z] }` para acompanhar a peça.

## Esqueleto

```json
{
  "episode_id": "ep02_exemplo",
  "title": "Título curto",
  "hook": { "text": "Sua RAM *esquece* tudo", "until": 2.6 },
  "teaser": { "scene": "sc04_vazamento", "at": 1.0, "dur": 0.8 },
  "loop": true,
  "outfit": "esd",
  "scenes": [
    {
      "id": "sc01_hook",
      "tone": "hook",
      "environment": "bancada",
      "layer": "camada 4 · você",
      "narration": "Frase curta que abre uma pergunta. || Continuação depois do respiro?",
      "hud_text": "Até cinco palavras",
      "camera": "closeup",
      "shots": [{ "at": 3.0, "camera": "face", "blend": true }],
      "nibble": { "pos": [-0.45, 0, 0.7], "rotY": 0.5, "anim": "talk", "mood": "confused" },
      "labels": [{ "text": "PEÇA", "anchor": { "obj": "peca", "local": [0, 0.1, 0] }, "side": "right", "at": 1.5 }],
      "objects": [{ "id": "peca", "type": "cpu", "pos": [0.2, 1.6, 0], "rot": [1.05, -0.25, 0], "float": true }]
    }
  ]
}
```

Antes de renderizar: `make validate EP=...` (o roteiro está certo) e `make retention EP=...` (o roteiro segura).
