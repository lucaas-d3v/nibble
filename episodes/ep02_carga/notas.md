# ep02_carga — O que acontece quando o celular carrega

Tema em uma frase: **por que os últimos 20% demoram?** (6 palavras; todo mundo já viu a porcentagem rastejar no fim).

Resposta do episódio: carregar é empurrar lítio pro grafite. Perto do fim quase não tem vaga, e se forçar,
o lítio gruda do lado de fora e a bateria perde capacidade. Então o celular freia de propósito.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Os últimos 20% demoram de propósito." | Sim. Li-ion carrega em corrente constante até a tensão máxima (~70–80%), depois o carregador segura a tensão e a corrente vai caindo até 3–5% da nominal. É o algoritmo, não defeito. | [Battery University BU-409](https://batteryuniversity.com/article/bu-409-charging-lithium-ion) |
| "O que enche é lítio" | Sim. Na carga, o lítio sai do lado positivo (óxido metálico), atravessa o separador e se aloja no grafite do lado negativo. | BU-409; [arXiv 2107.11137](https://arxiv.org/pdf/2107.11137) |
| "bilhões de trilhões de átomos" | Sim (ordem de grandeza). 4500 mAh × 3600 = 16 200 C ÷ 1,602×10⁻¹⁹ C ≈ 1,0×10²³ ≈ 100 bilhões de trilhões. Celular de 4000–5000 mAh: 90 a 112. O contador mostra 100. | conta própria |
| "Eles se enfiam no grafite, o do lápis" | Sim. O lado negativo é grafite (natural ou sintético); o lápis usa grafite misturado com argila. | [arXiv 2107.11137](https://arxiv.org/pdf/2107.11137) |
| "uma vaga a cada seis carbonos" | Sim. Grafite cheio = LiC₆, um lítio pra cada seis carbonos (372 mAh/g, o "100%" do grafite). | [arXiv 2107.11137](https://arxiv.org/pdf/2107.11137) |
| "Quase sem vaga, forçar faz o lítio grudar por fora" | Sim. Carga rápida, frio e bateria quase cheia empurram o grafite pro ponto em que o lítio deposita como metal na superfície (*lithium plating*). BU-409: manter corrente no fim (carga lenta contínua) causaria plating. | BU-409; [NREL 82021](https://nrel.gov/docs/fy23osti/82021.pdf); [Gao et al., Joule 2021](https://www.mit.edu/~bazant/papers/pdf/Gao_2021_Joule_Li_metal_graphite.pdf); [OSTI 1842943](https://www.osti.gov/servlets/purl/1842943) |
| "e a bateria perde um pedaço" | Sim. Lítio grudado sai de circulação: capacidade perdida. Parte dele pode voltar, por isso **não** usei "nunca mais volta". | mesmas |
| "Então o celular freia até os últimos entrarem." | Sim. Quem baixa a corrente é o circuito de carga do celular (fase de tensão constante). | BU-409 |

Simplificações assumidas (pode, não inventa):
- "átomos de lítio": quem atravessa é o íon (átomo sem um elétron); o elétron dá a volta pelo carregador e os dois se encontram no grafite.
- O freio no fim tem dois motivos: o limite de tensão da célula (4,2 a 4,45 V) e o risco de plating. O vídeo conta só o segundo, que é verdadeiro e dá pra mostrar.
- "últimos 20%": o ponto em que a carga fica lenta varia de 70% a 80% conforme o celular.
- Alguns celulares novos misturam silício no grafite (bateria de silício-carbono). Continua sendo carbono na maior parte.

Ficou de fora pra caber em 31 s: a **conversa USB-C** (carregador e celular combinam 5, 9 ou 15 V antes de passar energia).
Dá um episódio sozinho.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Erro comum | **"Os últimos 20% demoram de propósito."** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Contradição | "Carregar o celular é mudar lítio de lugar." | 3 | 2 | 2 | 3 | 2 | 12 |
| 3 | Pergunta que incomoda | "Pra onde vai a energia que entra no celular?" | 2 | 3 | 2 | 3 | 1 | 11 |
| 4 | Consequência visível | "É por isso que bateria velha dura menos." | 3 | 2 | 3 | 2 | 1 | 11 |
| 5 | Número absurdo | "Cada carga muda bilhões de trilhões de átomos de lugar." | 1 | 2 | 1 | 3 | 2 | 9 |

- O 4 perde em Verdade porque o lítio grudado é só uma das causas de bateria velha.
- O 5 tem 10 palavras e o número não cabe na cabeça; ficou como fala da cena 2.
- `hook.text` (título): **"Por que os *últimos 20%* demoram?"**. O título pergunta e a fala responde "de propósito", o que abre a próxima pergunta.
- `thumb_title`: **"O celular *freia* de propósito"**.
- `teaser`: rio de lítio entre as placas (sc02, 1,3 s).

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0–0,8 | (teaser, sem voz) | rio de lítio âmbar entre as placas da bateria, título do gancho por cima |
| 0,9 | "Os últimos 20% demoram" | bancada: celular no cabo com pulsos rápidos, barra de bateria dispara de 15% a 80%; Nibble pensando |
| 2,5 | "*de propósito*." | ênfase; a barra chega em 80% e quase para |
| 2,9 | | contador "bateria (%)" sobe de 80 a 88, devagar |
| 3,8 | "Mas o que tá enchendo ali dentro?" | câmera vai pro celular; etiqueta "O QUE ENCHE?" na barra (4,7) |
| 6,4 | "O que enche é *lítio*:" | mergulho pra dentro da bateria; Nibble leva susto; placas entram; rio de lítio liga (7,5); etiqueta LÍTIO |
| 8,4 | "*bilhões de trilhões* de átomos" | contador 0 → 100 "bilhões de trilhões de átomos" |
| 10,0 | "mudando de lado." | câmera vai pro lado negativo; etiqueta OUTRO LADO (10,8) |
| 12,0 | "E os últimos é que dão trabalho." | o rio some; três esferas chegam, batem na porta, voltam e tentam de novo; etiqueta OS ÚLTIMOS |
| 14,9 | "Eles se enfiam no *grafite*," | quatro folhas de grafite entram uma a uma; vagas da 1ª camada acendem em fila (15,6) |
| 16,9 | "o do lápis:" | lápis entra apontando a ponta pro grafite (sai em 18,3); 2ª camada acende (17,0) |
| 17,7 | "uma vaga a cada" | câmera fecha nas vagas; etiqueta VAGA; 3ª camada acende 3 de 8 e para |
| 19,1 | "*seis carbonos*." | contador 0 → 6 "carbonos por vaga" |
| 20,7 | "Quase sem vaga," | pilha cheia, sobra uma vaga escura; etiqueta ÚLTIMA VAGA |
| 22,0 | "forçar faz o lítio" | três esferas de lítio voam rápido pra pilha |
| 23,4 | "*grudar* por fora," | param em cima da última folha e viram metal cinza (23,6); etiqueta LÍTIO GRUDADO |
| 24,9 | "e a bateria" | câmera fecha no lítio grudado |
| 25,7 | "*perde um pedaço*." | etiqueta CAPACIDADE PERDIDA |
| 27,4 | "Então o celular *freia*" | volta pra bancada; Nibble comemora; cabo com 2 pulsos lentos; contador 88 → 100 |
| 29,3 | "até os últimos entrarem." | câmera no celular; etiqueta DE PROPÓSITO (29,9); barra em 100%; chicote de volta pro teaser |

Ciclos abertos: o gancho ("de propósito", por quê?) fecha no payoff; "E os últimos é que dão trabalho" (12 s, ~39%)
promete o fim e é pago por "até os últimos entrarem". Emenda: "...até os últimos entrarem. / Os últimos 20% demoram de propósito."

Celular, bateria, grafite e lápis são montados com `box`, `cylinder`, `sphere`, `particles` e `bit_grid`
(não existe prefab de celular nem de bateria). As vagas são `bit_grid`: cubo escuro = vaga vazia, âmbar = lítio.

## make retention

- Primeira versão: **100/100** (31,1 s estimados, sem áudio). Nada a corrigir no roteiro.
- Correções vieram dos `stills`, não do avaliador:
  1. barra de carga estourava no bloom e o celular virava um painel de luz → tela escura, ícone de bateria (trilho + polo), barra mais estreita e menos intensa;
  2. contador cobria a camada do HUD e a etiqueta do celular → contador desceu (y 0,235) e só entra depois do título; etiquetas foram pro meio da tela;
  3. contador e etiqueta OUTRO LADO no mesmo lugar → contador sai em 4,2 s;
  4. "o último" lítio sumia no meio das partículas → o rio some antes da frase e entram três esferas maiores;
  5. vagas escondidas entre as folhas → vãos maiores, menos inclinação, vagas perto da borda da frente, plano `prop` em vez de `macro`; borracha rosa no lápis.
- Depois: **100/100** (31,1 s). Rodar de novo depois do `make voice`: ritmo e duração passam a ser medidos com o áudio.
