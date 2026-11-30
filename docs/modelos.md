# Biblioteca de modelos

Todo objeto 3D que o motor sabe desenhar, com foto, nota e onde já foi usado. Cada roteiro novo começa
olhando aqui (skill `roteiro-retencao`, "Lista de modelos"); cada modelo criado ou melhorado entra aqui
(skill `objetos-3d`). Quanto mais episódios, maior a biblioteca e menos modelo novo por episódio.

Fotos em `docs/modelos/<tipo>.jpg`, geradas com `make modelos` (ou `make modelos TIPO="key phone"`), todas
no mesmo estúdio e no mesmo enquadramento automático, pra comparar lado a lado.

**Nota** (0 a 3 em cada critério da skill `objetos-3d`, só o que dá pra julgar na foto):
reconhecível · proporção · acabamento · integração · leitura. Máximo 15.
Pra objeto abstrato (diagrama, sinal), "reconhecível" vira "lê como o conceito que representa".

**Estado:** `ok` (pode ir no quadro 0 e em close) · `melhorar` (serve em plano aberto, refaça antes de um
close ou do quadro 0) · `refazer` (não use em plano nenhum até ser refeito).

## Objetos e peças

| Tipo | Foto | O que é | Nota | Estado | Problema principal | Usado em |
|---|---|---|---|---|---|---|
| `key` | [foto](modelos/key.jpg) | tecla mecânica: tampa esculpida num switch com encaixe; em corte, haste em cruz, mola e contatos | 13 | ok | no corte, o plástico transparente pega um reflexo largo na lateral; a legenda é decalque (lê, mas não tem relevo) | ep00, ep01 (quadro 0) |
| `screen` | [foto](modelos/screen.jpg) | monitor de moldura fina com a letra sendo digitada | 13 | ok | a base de metal pega a luz âmbar de lado (não estoura, mas brilha); a tela é sempre a mesma (só texto) | ep01 |
| `cpu` | [foto](modelos/cpu.jpg) | processador, tampa abre | 12 | ok | tampa metálica sem chanfro | ep00, ep01 |
| `ram` | [foto](modelos/ram.jpg) | pente de memória com chips chanfrados, entalhe e contatos dos dois lados | 12 | ok | a placa é mais alta que a real (pra os chips lerem); os chips acesos viram blocos amarelos | |
| `chip` | [foto](modelos/chip.jpg) | circuito integrado (SOIC-16) com pernas em asa de gaivota | 13 | ok | corpo mais largo e alto que o real (pra ler a gravação); a gravação é decalque | ep01 |
| `ssd` | [foto](modelos/ssd.jpg) | SSD M.2 | 13 | ok | | |
| `gpu` | [foto](modelos/gpu.jpg) | placa de vídeo de duas ventoinhas, aletas à vista e suporte com portas | 13 | ok | a faixa de luz fica do lado de trás no enquadramento do catálogo | |
| `hdd` | [foto](modelos/hdd.jpg) | HD de 3,5": fechado com etiqueta, ou aberto (`cutaway`) com prato, braço e ímã | 12 | ok | o prato espelhado vira clarão contra a luz de trás; de cima, sem nada pra refletir, fica cinza | |
| `fan` | [foto](modelos/fan.jpg) | ventoinha de 120 mm com moldura, pás curvas e adesivo | 13 | ok | os braços de trás só aparecem de costas; o anel de luz é sempre ciano por padrão | |
| `cable` | [foto](modelos/cable.jpg) | cabo USB (C ou A) com pulsos correndo por dentro | 12 | ok | parado, vários pulsos no mesmo cabo viram listras; o conector é menor que o real (cabo engordado) | ep01, ep02 |
| `terminal` | [foto](modelos/terminal.jpg) | janela de terminal com moldura e chanfro | 12 | ok | o texto é pequeno pro plano aberto (até 6 linhas lêem no prop) | |
| `router` | [foto](modelos/router.jpg) | roteador Wi-Fi, com anéis de Wi-Fi (`wave_at`) | 13 | ok | a grade de ventilação do mapa normal aparece também nas laterais | ep04 (v1) |
| `phone` | [foto](modelos/phone.jpg) | celular genérico com tela em canvas (mapa, login, câmera, QR, vídeo...) | 13 | ok | | ep03–ep12 (v1) |
| `microwave` | [foto](modelos/microwave.jpg) | micro-ondas de bancada | 13 | ok | luz interna um pouco forte no canto de cima | ep04 (v1) |
| `card_reader` | [foto](modelos/card_reader.jpg) | maquininha de cartão | 13 | ok | | ep09 (v1) |
| `card` | [foto](modelos/card.jpg) | cartão de banco sem bandeira, corte com antena | 12 | ok | brilho na quina de cima | ep09 (v1) |
| `remote` | [foto](modelos/remote.jpg) | controle remoto de TV | 12 | ok | | ep07 (v1) |
| `qr_paper` | [foto](modelos/qr_paper.jpg) | QR impresso que rasga | 12 | ok | papel sem espessura nem curva | ep11 (v1) |
| `external_hd` | [foto](modelos/external_hd.jpg) | HD externo com rótulo e cabo | 11 | ok | quina de cima estoura; rótulo é um adesivo chapado | ep06 (v1) |
| `monitor` | [foto](modelos/monitor.jpg) | monitor de PC com tela em canvas | 11 | ok | base dourada destoa; borda fina demais pra close | ep06, ep07 (v1) |
| `satellite` | [foto](modelos/satellite.jpg) | satélite de navegação: manta dourada amassada, asas com moldura, antena de 12 hélices | 13 | ok | corpo engordado (estilizado, não é a proporção real); de costas os painéis são placas claras com nervuras | ep03 (v1) |
| `earbuds` | [foto](modelos/earbuds.jpg) | fones bluetooth com estojo de seixo que abre pela dobradiça | 13 | ok | os berços por dentro do estojo são pintura (sem fundo de verdade); a tampa não anima (só `open`) | ep10 (v1) |

## Diagramas e efeitos (abstratos)

| Tipo | Foto | O que é | Nota | Estado | Problema principal | Usado em |
|---|---|---|---|---|---|---|
| `key_matrix` | [foto](modelos/key_matrix.jpg) | matriz de teclas | 11 | ok | | ep01 |
| `bit_grid` | [foto](modelos/bit_grid.jpg) | fileira de bits: cubos chanfrados com o 0/1 gravado | 12 | ok | no ep02 (vagas do grafite) os dígitos aparecem também, e lá a fileira não é um número | ep01, ep02 |
| `transistor` | [foto](modelos/transistor.jpg) | transistor liga/desliga | 9 | melhorar | lê como corte de transistor, mas o canal aceso é um filete escondido sob o óxido; sem rótulo de fonte/porta/dreno | |
| `gate` | [foto](modelos/gate.jpg) | porta lógica no símbolo clássico em relevo, com os fios que acendem | 12 | ok | deitada, de lado o símbolo some (incline pra câmera); a bolinha da negação é pequena no plano aberto | |
| `mem_cells` | [foto](modelos/mem_cells.jpg) | células de DRAM | 10 | melhorar | base de caixa crua, cilindros sem chanfro (as células acesas já não estouram) | ep00 |
| `packet` | [foto](modelos/packet.jpg) | pacote de rede como pacote de verdade: caixinha com fita do cabeçalho e etiqueta de envio | 12 | ok | a etiqueta só lê no plano prop; pequeno (escala 0,2), vira uma caixinha com uma faixa colorida | ep10 (v1) |
| `particles` | [foto](modelos/particles.jpg) | faísca, fluxo, poeira | 12 | ok | | ep01 |
| `arrow` | [foto](modelos/arrow.jpg) | seta | 11 | ok | | |
| `beam` | [foto](modelos/beam.jpg) | feixe de rádio entre dois pontos | 11 | ok | | ep03, ep10 (v1) |
| `wave` | [foto](modelos/wave.jpg) | onda senoidal brilhante | 12 | ok | | ep04, ep10 (v1) |
| `subpixels` | [foto](modelos/subpixels.jpg) | subpixels RGB de tela | 11 | ok | | ep08 (v1) |

## Primitivas

`box`, `sphere`, `cylinder`: só pra coisa abstrata (átomo, bloco de dado, vaga). **Nunca** pra objeto do dia
a dia: celular, bateria e lápis feitos de caixa e cilindro foram a parte mais fraca do ep02.

## Diagnóstico (30/11)

Por que os vídeos parecem "estranhos" mesmo com tudo do roteiro aparecendo certinho:

1. **Dois níveis de acabamento na mesma imagem.** O Nibble tem forma macia, desgaste e relevo; a maioria dos
   objetos é caixa de aresta viva com cor chapada. O olho percebe dois mundos, e o Nibble parece colado por cima.
2. **Brilho demais.** Seis dos 22 modelos estouram no bloom (transistor, ram, gpu, mem_cells, packet, anel do
   fan). Quando tudo brilha, nada se destaca, e o âmbar (que devia marcar o que importa) perde o sentido.
3. **Aresta viva em coisa fabricada.** Tecla, monitor, chip, terminal, pacote, bits: sem chanfro não pegam a luz
   de contorno e parecem blocos.
4. **Objeto do dia a dia feito de primitiva** (ep02: celular, placas da bateria, lápis).
5. **Leitura errada.** Tecla vira casinha, HD vira toca-discos, ventoinha vira portal, cabo vira cordão de luz.
6. **Escala misturada.** No mesmo episódio aparece objeto em tamanho real na mesa do Nibble e objeto gigante
   flutuando do lado dele. Cada cena precisa escolher uma gramática (ver skill `objetos-3d`, "Escala").

Prova de que dá pra chegar lá com o que o motor já tem: um roteador feito em ~40 linhas com
`engine/src/prefabs/detail.js` (caixa arredondada, frestas, grade e parafusos só em mapa normal, LEDs
pequenos) lê como roteador na hora. Ele virou o modelo `router` (em `everyday.js`) e é o exemplo de
referência da skill. A ordem de remodelagem está em `docs/producao/remodelagem.md`.
