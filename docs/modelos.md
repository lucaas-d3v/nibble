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
| `key` | [foto](modelos/key.jpg) | tecla mecânica com contatos | 6 | **refazer** | carcaça é caixa crua e a tampa é um tronco de pirâmide de 4 lados: lê como casinha, não como tecla | ep00, ep01 (quadro 0) |
| `screen` | [foto](modelos/screen.jpg) | monitor com texto | 11 | melhorar | caixa sem chanfro, sem moldura, base de bloco | ep01 |
| `cpu` | [foto](modelos/cpu.jpg) | processador, tampa abre | 12 | ok | tampa metálica sem chanfro | ep00, ep01 |
| `ram` | [foto](modelos/ram.jpg) | pente de memória | 10 | melhorar | chips ativos estouram no bloom | |
| `chip` | [foto](modelos/chip.jpg) | circuito integrado | 9 | melhorar | pernas são blocos retos (parecem dentes), corpo sem chanfro | ep01 |
| `ssd` | [foto](modelos/ssd.jpg) | SSD M.2 | 13 | ok | | |
| `gpu` | [foto](modelos/gpu.jpg) | placa de vídeo | 8 | melhorar | bordas emissivas estouram; ventoinhas sem detalhe | |
| `hdd` | [foto](modelos/hdd.jpg) | HD com prato e braço | 6 | **refazer** | lê como toca-discos: falta carcaça de alumínio, prato espelhado, braço triangular | |
| `fan` | [foto](modelos/fan.jpg) | ventoinha | 3 | **refazer** | anel brilhante flutuando sem moldura nem pás visíveis: parece um portal | |
| `cable` | [foto](modelos/cable.jpg) | cabo com pulsos | 7 | **refazer** | fio fino com pontas de cubo: lê como cordão de luz; falta conector (USB) | ep01 |
| `terminal` | [foto](modelos/terminal.jpg) | janela de terminal | 10 | melhorar | painel cru, sem moldura | |
| `router` | [foto](modelos/router.jpg) | roteador Wi-Fi | 13 | ok | a grade de ventilação do mapa normal aparece também nas laterais | |

## Diagramas e efeitos (abstratos)

| Tipo | Foto | O que é | Nota | Estado | Problema principal | Usado em |
|---|---|---|---|---|---|---|
| `key_matrix` | [foto](modelos/key_matrix.jpg) | matriz de teclas | 11 | ok | | ep01 |
| `bit_grid` | [foto](modelos/bit_grid.jpg) | fileira de bits | 9 | melhorar | cubos crus | ep01 |
| `transistor` | [foto](modelos/transistor.jpg) | transistor liga/desliga | 2 | **refazer** | o corpo inteiro brilha acima do limiar: vira uma mancha de luz | |
| `gate` | [foto](modelos/gate.jpg) | porta lógica | 5 | **refazer** | não lê como porta lógica: use o símbolo clássico (formato D, OU curvo) | |
| `mem_cells` | [foto](modelos/mem_cells.jpg) | células de DRAM | 8 | melhorar | células acesas estouram | ep00 |
| `packet` | [foto](modelos/packet.jpg) | pacote de rede | 7 | melhorar | caixa com face estourada; não lê como pacote | |
| `particles` | [foto](modelos/particles.jpg) | faísca, fluxo, poeira | 12 | ok | | ep01 |
| `arrow` | [foto](modelos/arrow.jpg) | seta | 11 | ok | | |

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
