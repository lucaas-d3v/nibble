---
name: objetos-3d
description: Cria, melhora ou conserta objetos 3D (prefabs), materiais e peças de cenário do motor Camada Zero em Three.js, no maior nível de detalhe que o motor permite, e mantém a biblioteca de modelos (docs/modelos.md). Use sempre que um roteiro pedir um objeto que não existe ou que está marcado melhorar/refazer, quando um objeto parecer tosco nos stills, ou ao mexer em material, luz ou cenário.
---

# Objetos 3D do Camada Zero

Um objeto do Camada Zero tem **um segundo** pra ser reconhecido, numa tela de celular, ao lado de um
tatu-bola bem acabado. Se ele parece caixa cinza, o vídeo inteiro parece amador, e o quadro 0 (que decide
se a pessoa fica) depende disso. O padrão é: quem vê sabe o que é na hora, e o objeto parece pertencer
ao mesmo mundo do Nibble.

Antes de tudo, abra `docs/modelos.md`: é a biblioteca, com foto, nota e estado de cada modelo, e o
diagnóstico do que deixa os vídeos com cara estranha. O exemplo de referência de modelo bem feito é o
`router` em `engine/src/prefabs/everyday.js` (foto em `docs/modelos/router.jpg`): leia o código inteiro
antes de escrever o seu.

Receitas de código (forma arredondada, relevo em mapa normal, tela em canvas, dobradiça, LED, instâncias,
materiais): `references/receitas.md`. As ferramentas já estão prontas em `engine/src/prefabs/detail.js`:
importe, não copie.

## O motor, antes de tudo

Leia estes arquivos antes de criar qualquer coisa. Não reimplemente o que eles já fazem.

| Arquivo | O que tem |
|---|---|
| `engine/src/prefabs/index.js` | `REGISTRY` e `buildObject`: `pos`, `rot`, `scale`, `keys`, `float`, `appear_at` já são tratados aqui, pra todo objeto |
| `engine/src/util.js` | `PALETTE`, `mat`, `metal`, `glow`, `mesh`, `canvasTexture`, `smooth`, `ramp`, `easeOutBack`, `hash` |
| `engine/src/sim/gen.js` | `wornMaterial(cor, 'wood' \| 'paint' \| 'rubber', …)` (desgaste gerado em Zig) e `boardMaterial` (placa com trilhas) |
| `engine/src/prefabs/common.js` | `labelTexture`, `pcb` |
| `engine/src/prefabs/display.js` | `screen`: tela em canvas que só redesenha quando o estado muda |
| `engine/src/prefabs/detail.js` | `slab` (placa arredondada com chanfro), `planarUV`, `canvasScreen`, `normalFromHeight` (relevo desenhado em canvas), `roughnessCanvas` |
| `engine/src/prefabs/everyday.js` | `router`: o exemplo de referência de acabamento |
| `engine/src/prefabs/hardware.js` | `key`: exemplo de partes móveis, contato e `cutaway` (o visual dele é fraco, ver `docs/modelos.md`) |
| `engine/src/render/pipeline.js` | a imagem: média de 16 a 24 sub-quadros, ACES, bloom com limiar 1,25, oclusão de ambiente, mapa de ambiente fraco (0,32) |

O que isso obriga:

- **`update(lt)` é função pura do tempo da cena.** O render salta pra qualquer instante e calcula vários
  sub-quadros em tempos levemente diferentes (motion blur). Nada de acumular estado entre chamadas, nada de
  `Math.random` nem `Date.now`: use `hash(n)` pra variação e `smooth`/`ramp` pra tempo.
- **Bloom acende o que passa de 1,25.** Área grande emissiva acima disso vira uma mancha de luz (a barra de
  bateria do ep02 virou isso). Tela e painel: intensidade 0,9 a 1,4, com fundo escuro. Só ponto pequeno
  (LED, faísca, filete) passa de 2.
- **Mapa de ambiente fraco e ACES.** Metal sem luz pra refletir fica preto: dê borda chanfrada pra pegar a luz
  de contorno âmbar que vem de trás à esquerda. Preto puro some no fundo escuro; branco puro estoura.
- **Média de sub-quadros.** Duas superfícies coladas (z-fighting) não piscam: viram chuvisco. Separe as camadas
  de verdade ou desenhe o detalhe na textura.

## Escala e orientação

- **Modele com o maior lado medindo 1 unidade**, nas proporções reais. Quem decide o tamanho na cena é o
  `scale` do roteiro.
- **Objeto de mesa** (micro-ondas, roteador, teclado): base em `y = 0`. **Objeto de mão ou de exibição**
  (celular, cartão, chip flutuando): centro na origem. A frente olha pra `+z`, que é onde a câmera fica.
- **Referência de escala:** o Nibble tem ~1,1 de altura, o que dá ~27 cm por unidade se ele for um tatu-bola
  de verdade. Na mesa, ao lado dele, use a escala real (celular ~0,55, cartão ~0,31). Flutuando como peça
  em exibição, o padrão do canal é exagerar (0,8 a 1,5), como a tecla gigante do ep01.
- O espaço local tem que ser legível, porque as etiquetas usam `anchor: { obj, local: [x, y, z] }` nele.
  Anote no catálogo os pontos úteis (centro da tela, ponta da antena).
- **Uma gramática de escala por cena.** Ou "mundo do Nibble" (objeto em tamanho real na mesa, o Nibble
  pequeno perto dele) ou "vitrine" (objeto grande flutuando, girando devagar, como peça em exposição).
  Misturar as duas na mesma cena é uma das coisas que deixam a imagem estranha.

## Nível de detalhe

O alvo é o mesmo acabamento do Nibble: forma macia, relevo, desgaste. Pense em três camadas:

| Camada | O que é | Como fazer |
|---|---|---|
| **Primária** | a silhueta e as massas grandes | geometria: `slab`, `RoundedBoxGeometry`, `LatheGeometry`, `ExtrudeGeometry`, `TubeGeometry` |
| **Secundária** | peças que dão escala: botões, pés, antenas, conectores, tampa, lente | geometria pequena, com chanfro também |
| **Terciária** | frestas, parafusos, grade, texto em relevo, costura, marca de dedo, risco | **textura**, não geometria: `normalFromHeight` pro relevo, `roughnessCanvas` pras marcas, `wornMaterial` pro desgaste, canvas pra serigrafia |

Quanto detalhe cada plano pede:
- **`hero`** (objeto ao lado do Nibble): primária perfeita, secundária completa, terciária visível nas
  áreas grandes.
- **`prop`** (objeto ocupa o quadro): as três camadas. É aqui que objeto tosco aparece.
- **`macro`** (close de uma parte): a parte do close ganha geometria extra (curvas com mais segmentos,
  borda com mais segmentos de chanfro) e textura de 2048.
- **Quadro 0 do vídeo:** só modelo com estado `ok` na biblioteca.

Mais detalhe não é mais peça: é a peça certa. Três detalhes que contam (a ilha de câmera, a grade de
ventilação, o LED) valem mais que vinte parafusos.

## O processo

### 1. Ficha do objeto (antes de qualquer código)

Escreva no topo da função, em comentário:
- **Onde aparece:** em quais episódios, e em que plano (`hero` com o Nibble, `prop`, `macro`).
- **Identidade:** 5 a 8 traços que fazem alguém reconhecer o objeto mesmo de longe. Celular: retângulo alto,
  cantos bem arredondados, tela preta brilhante que toma a frente, borda fina de metal, ilha de câmera,
  botões na lateral. Se um traço some, o objeto vira outra coisa (sem a ilha de câmera, vira um tablet).
- **Proporções reais** em milímetros, com fonte (ficha técnica de um modelo comum, não de marca específica).
- **Estados e campos:** o que o roteiro precisa controlar (`open_at`, `ui`, `on_at`...). Campo de evento
  termina em `_at`.
- **Detalhe que conta a história:** a peça que o episódio explica (o prato que gira, o LED do controle) ganha
  mais cuidado que o resto.

Pesquise fotos de referência e as medidas. Proporção errada é o erro que mais denuncia objeto feito às pressas.

### 2. Bloqueio

Só as formas grandes, material neutro (`mat(0x8a94a3)`), sem detalhe. Renderize em `prop` e `hero` (veja
"Conferir"). Corrija silhueta e proporção aqui, que é barato. Não avance enquanto a silhueta não disser o
que o objeto é.

### 3. Forma e acabamento

- **Nada de caixa crua em coisa fabricada.** Toda aresta tem chanfro ou raio: `RoundedBoxGeometry`, ou
  `ExtrudeGeometry` com bevel a partir de um retângulo arredondado. A aresta é o que pega a luz e mostra a forma.
- **Revolução** (botão, lente, fone, pino): `LatheGeometry`. **Tubo** (cabo, antena flexível): `TubeGeometry`.
- **Formas secundárias** que dão escala: botões, frestas, grade de ventilação, parafusos, LEDs. Poucos e
  grandes, no estilo do Nibble; detalhe miúdo vira ruído numa tela de celular.
- **Parte móvel gira em torno do lugar certo:** porta pela dobradiça, tampa pelo eixo. Use um `Group` como pivô.
- Peças repetidas (teclas, LEDs, furos): `InstancedMesh`, com `userData.noProbe = true` se forem estáticas.

### 4. Material

Escolha pela tabela de `references/receitas.md`. Regras:
- **Nenhuma superfície com uma rugosidade só.** Use `wornMaterial` (plástico fosco: `'rubber'`; pintado:
  `'paint'`; madeira: `'wood'`) ou um mapa de rugosidade em canvas. Manchas e marcas de dedo é o que tira a
  cara de 3D de computador.
- **Cor da paleta do canal.** Âmbar (`PALETTE.amber`) é o que importa no episódio (energia, a resposta);
  ciano (`PALETTE.cyan`) é sinal e dado; o resto é neutro e um pouco dessaturado.
- **Tela:** fundo quase preto, conteúdo em canvas no `emissiveMap`, vidro com `clearcoat`. Texto grande: tem que
  ler no plano `prop` numa tela de celular.
- **Vidro:** transparente com `depthWrite: false`. Evite `transmission`: multiplica o custo por sub-quadro.
- **Marca real, nunca.** Nada de logo, nome de fabricante, bandeira de cartão ou maçã.

### 5. Animação

- Contato é rápido (0,08 a 0,12 s), soltura é mais suave, como o `key`. Coisa pesada acelera devagar.
- Movimento de cena (`pos`, `rot`, `scale` no tempo) fica nos `keys` do roteiro; dentro do prefab só o que é
  do objeto (porta abrindo, LED piscando, prato girando).
- Canvas só redesenha quando o estado muda. Quantize (porcentagem inteira, caractere a caractere), senão ele
  redesenha em todo sub-quadro.

### 6. Integração (sem isso o objeto não existe pro resto do canal)

0. Objeto do dia a dia vai em `engine/src/prefabs/everyday.js`.

1. Função na família certa (`hardware.js`, `signal.js`, `display.js`, `fx.js` ou um arquivo novo, como
   `everyday.js` pros objetos do dia a dia) e registro no `REGISTRY` de `engine/src/prefabs/index.js`.
2. Nome no `PREFABS` de `shared/catalog.js` e `make schema`.
3. Uma linha na tabela "Objetos" de `docs/roteiro.md` com os campos e os pontos de âncora.
4. Evento com som (porta, bipe, clique): adicione em `pipeline/sfx.mjs`. Campo de evento novo (`beep_at`,
   `open_at`...): adicione na lista de campos de `pipeline/retention.mjs`, senão o avaliador não vê a novidade
   na tela.
5. Uma demo em `DEMOS` de `pipeline/modelos.mjs` (os campos e o instante que mostram o objeto no estado mais
   revelador) e `make modelos TIPO=<tipo>`: a foto vai pra `docs/modelos/<tipo>.jpg`.
6. **Uma linha em `docs/modelos.md`**: foto, o que é, nota, estado, problema principal, episódios que usam.
   Modelo sem linha na biblioteca não existe pro roteiro.
7. `make validate` em todos os episódios. Se mexeu em helper compartilhado, rode `node pipeline/golden.mjs`.

### 7. Conferir (a parte que faz a diferença)

Renderize e **abra as imagens**. O código parecer certo não quer dizer nada.

```bash
node pipeline/render.mjs ep90_catalogo --stills --scene N --at 1.5             # tamanho cheio
node pipeline/render.mjs ep90_catalogo --stills --scene N --at 1.5 --scale 0.25  # como no feed
ffmpeg -i quadro.png -vf format=gray cinza.png                                  # contraste de valor
```

- **No tamanho do feed (270×480)** e em cinza: a silhueta separa do fundo? Dá pra dizer o que é?
- **Em dois cenários**, `bancada` (quente) e `vazio` (escuro). Objeto escuro precisa de borda clara pra não
  sumir no `vazio`.
- **Ao lado do Nibble**, no plano `hero`: mesma família de forma e acabamento? Escala coerente?
- **Encostado onde deveria:** objeto de mesa toca a mesa, com sombra de contato. Nada flutuando a 1 cm.
- **Tela e texto** legíveis no plano `prop`.
- **Velocidade:** compare o `qps` de um `make preview` antes e depois. Se caiu mais de 10%, simplifique
  (menos segmento, `InstancedMesh`, textura menor).

Dê nota de 0 a 3 em cada critério. Só entregue com **2 ou mais em todos e 17 ou mais no total**:

| Critério | Pergunta |
|---|---|
| Reconhecível | Alguém diz o que é em 1 s, no tamanho do feed? |
| Proporção | Bate com a referência real? |
| Acabamento | Arestas com chanfro, rugosidade variada, detalhe secundário? |
| Integração | Luz, sombra e estilo combinam com o Nibble e o cenário? |
| Leitura | Tela, texto e o detalhe da história leem no plano em que aparecem? |
| Animação | Contato com peso, parte móvel girando no lugar certo? |
| Custo | O render continua rápido? |

Se depois de 3 rodadas ainda não chegar, diga isso ao Lucas com as imagens e uma proposta: mudar o
enquadramento, mostrar só a parte que importa, ou trocar por um corte (`cutaway`) mais estilizado.
Objeto mediano não entra no vídeo.

### 7b. Melhorar um modelo que já existe

1. `make modelos TIPO=<tipo>` e guarde a foto de antes.
2. **Os campos de hoje continuam funcionando**: episódio antigo tem que renderizar sem mudar o roteiro.
   Campo novo pode entrar; campo velho não sai nem muda de sentido.
3. Mesmo espaço local e mesmas âncoras, ou o mais perto possível (etiquetas antigas apontam pra elas).
4. Refaça a ficha (passo 1) e siga o processo inteiro. Melhorar não é só pôr chanfro: confira primeiro se a
   silhueta lê como o objeto.
5. Foto de antes e depois lado a lado (`ffmpeg -i antes.jpg -i depois.jpg -filter_complex hstack ...`), nota
   nova na biblioteca, `golden.mjs --update` se o modelo aparece no ep00 ou ep01.

### 8. Entrega

Um commit por objeto, em português, com as notas da tabela e as imagens que conferiu (inclusive a foto do
catálogo). Diga em uma linha onde o objeto ficou mais fraco.

## Cara de placeholder: confira antes de entregar

- Caixa sem chanfro, cilindro com 8 lados.
- Cor chapada sem variação de rugosidade; tudo com a mesma rugosidade.
- Preto puro ou branco puro.
- Painel emissivo grande estourando no bloom.
- Objeto flutuando um pouco acima da mesa, ou atravessando ela.
- Camadas coladas (chuvisco), textura borrada (canvas pequeno) ou texto miúdo.
- Proporção chutada; escala incoerente com o Nibble.
- Detalhe demais que vira ruído na tela pequena.
- Marca real em qualquer lugar.

## Cenários

Valem as mesmas regras. Cada cenário fica em `engine/src/stage/env/<nome>.js` e devolve
`{ group, background, fog, grade, update }`. Use `lights`, `dust` e `fairyLights` de `env/common.js`.
Toda luz vem de algo que existe na cena. Deixe o terço de baixo do quadro calmo (é onde ficam as legendas)
e confira o cenário novo com o Nibble nos planos `hero`, `prop` e `face`, em 9:16 e 16:9.
