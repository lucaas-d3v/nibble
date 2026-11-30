# ep07_controle — Por que o controle remoto só aparece na câmera do celular

Tema em uma frase: **por que a luz do controle só aparece na câmera?** (9 palavras; o truque de apontar o
controle pro celular é famoso e quase ninguém sabe o porquê).

Resposta do episódio: o LED do controle acende numa cor além do vermelho, o infravermelho (~940 nm), que o olho
não alcança (vai até ~750 nm). O sensor de silício da câmera vê até ~1100 nm, então mostra a luz; muita câmera
traseira tem filtro de infravermelho, e a da frente costuma mostrar melhor. O piscar é um código: cada botão manda
um número. Por isso dá pra testar: controle sem luz na câmera da frente, troca a pilha.

## O que mudou em relação à lista

- Gancho-semente: "Teu controle remoto pisca, e só a câmera vê." Ficou **"Teu controle pisca, mas só a câmera vê."**
  ("remoto" saiu pra caber; "mas" no lugar de "e" abre a contradição na própria frase).
- O cuidado das câmeras entrou na fala: "Na câmera da frente, costuma aparecer melhor" (e o payoff fala da câmera
  da frente). O vídeo diz "a câmera do celular" e "costuma", sem prometer que toda câmera vê.
- Payoff novo: o teste da pilha (é o uso prático do fenômeno, e é o que o suporte da Sony recomenda).

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu controle pisca, mas só a câmera vê." | Sim. O LED infravermelho do controle não aparece pro olho e aparece na tela da câmera quando você aperta um botão. | [Sony, teste do controle com a câmera](https://www.sony.ca/en/electronics/support/televisions-projectors-lcd-tvs/klv-23hr1/articles/00223964) |
| "É uma cor que teu olho não alcança: infravermelho." | Sim. O olho vê de ~380 a ~750 nm; controle de TV usa LED em torno de 940 nm (alguns 850 nm). | [Wikipedia, Visible spectrum](https://en.wikipedia.org/wiki/Visible_spectrum); [Physics Forums](https://physicsforums.com/threads/viewing-ir-radiation-with-cell-phone-cameras.998587) (940 nm) |
| "E ele tá falando com a TV." / "E o piscar é um código: cada botão, um número." | Sim. O LED pisca em rajadas (portadora de ~38 kHz) que formam um código; no protocolo NEC, cada botão manda um endereço e um número de comando de 8 bits. | [SB-Projects, NEC protocol](https://www.sbprojects.net/knowledge/ir/nec.php) |
| "O sensor do celular vê um pouco mais longe." | Sim. Sensor de silício responde até ~1100 nm; por isso as câmeras usam filtro de infravermelho, que corta boa parte mas nem sempre tudo. | [CCS, Theory of Light and Color](https://www.ccs-grp.com/guide/theory-light-color/03_visible-light.html); patentes de filtro IR (700–1000 nm) na busca |
| "Na câmera da frente, costuma aparecer melhor." | Sim, com o "costuma": muito celular tem filtro de infravermelho na traseira e pouco ou nenhum na frontal. | [Carolina Biological, demo em sala](https://knowledge.carolina.com/?p=189) |
| "Controle sem luz na câmera da frente? Troca a pilha." | Sim, como primeiro teste: sem luz na câmera, o controle não está mandando sinal (pilha, ou defeito). | [Sony](https://www.sony.ca/en/electronics/support/televisions-projectors-lcd-tvs/klv-23hr1/articles/00223964) |

Simplificações assumidas (pode, não inventa):
- "Cor" pro infravermelho: é luz de comprimento de onda maior que o vermelho; "cor que o olho não alcança" é a
  forma mais curta de dizer.
- O "00001000 = 8 = ligar" da TV é ilustração: o código real do botão de ligar muda de marca pra marca.
- O roxo que a câmera mostra é como o sensor pinta essa luz; o infravermelho não tem cor.
- A luz na tela "pisca" porque o LED manda rajadas; a câmera junta as rajadas de cada quadro.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Consequência visível | **"Teu controle pisca, mas só a câmera vê."** | 3 | 3 | 3 | 2 | 3 | **14** |
| 2 | Número absurdo | "Teu controle pisca 38 mil vezes por segundo." | 3 | 2 | 2 | 3 | 2 | 12 |
| 3 | Pergunta que incomoda | "Por que o controle precisa apontar pra TV?" | 3 | 2 | 3 | 3 | 2 | 13 |
| 4 | Erro comum | "Teu controle tem uma luz que você nunca viu." | 2 | 3 | 3 | 3 | 2 | 13 |
| 5 | Consequência visível | "Aponta o controle pra câmera do celular." | 3 | 2 | 3 | 3 | 3 | 14 |

- Empate entre 1 e 5. O 1 ficou porque já entrega o que acontece (a lacuna é o "por quê"); o 5 é um convite que
  só funciona se a pessoa parar o vídeo pra testar. Verdade 2 no 1 porque nem toda câmera vê (dito na cena 3).
- O 4 virou o **título na tela**: "A luz *invisível* do teu controle".

`thumb_title`: **"Só a câmera vê *essa luz*"**. **Teaser: não.** O quadro 0 já tem a luz roxa piscando na tela.

## Quadro 0 e orçamento de abstração

- Quadro 0: celular com a câmera aberta mostrando o controle e a luz roxa na ponta; ao lado, o controle de
  verdade com o LED apagado. Título "A LUZ INVISÍVEL DO TEU CONTROLE". A primeira versão tinha o Nibble
  apertando o controle de perto, e a cabeça dele tomava a metade de baixo e escondia o controle.
- O controle ou o celular estão na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, o código): 4,3 s.
- Re-gancho: "O sensor do celular vê um pouco mais longe" em 12,8 s = 45% (volta ao "só a câmera vê" com o porquê).
- Ciclo aberto: "E ele tá falando com a TV." em 10,4 s (36%), pago na cena 4 (a TV mostra o número que recebeu).

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular com a câmera e a luz roxa piscando; controle ao lado com o LED apagado; título |
| 0,1 | "Teu controle pisca," | o botão vermelho do controle afunda (0,3) |
| 1,6 | | etiqueta "NA TELA: LUZ" no celular |
| 1,8 | "mas só a *câmera* vê." | pancada na ênfase; etiqueta "NO OLHO: NADA" na ponta do controle (3,0) |
| 3,8 | "Por que teu olho não?" | rosto do Nibble, pensando |
| 5,8 | "É uma cor que teu olho não alcança:" | mergulho pro estúdio; Nibble leva susto; celular com o espectro: colchete "teu olho" sobre o arco-íris (6,1) |
| 8,7 | "*infravermelho*." | marca roxa "controle" na faixa escura além do vermelho (8,7) |
| 10,2 | "E ele tá falando com a TV." | plano geral; o controle aparece piscando roxo (10,2); a TV acende "canal 7" (11,1) |
| 12,7 | "O sensor do celular vê *um pouco mais longe*." | bancada; o espectro de novo, e o colchete ciano "câmera" vai até 1100 nm (14,0) |
| 16,1 | "Na câmera da frente, costuma aparecer melhor." | a tela vira a câmera com a luz roxa (16,1); etiqueta "CÂMERA DA FRENTE" no furo da câmera (16,6) |
| 19,4 | "E o piscar é um código:" | mergulho pro chip; controle piscando; etiqueta "BOTÃO DE LIGAR" (20,0); TV "esperando..." |
| 21,5 | "cada botão," | TV: "recebi: 00001000" (21,5) |
| 22,4 | "um *número*." | TV: "= 8 = ligar" (22,4) |
| 23,8 | "Controle sem luz na câmera da frente?" | bancada; o botão afunda e a tela não mostra luz nenhuma; Nibble comemora |
| 26,7 | | plano geral |
| 26,9 | "*Troca a pilha*." | etiqueta "PILHA FRACA" no controle (26,9); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,8 s. Emenda: "...Troca a pilha. / Teu controle pisca, mas só a câmera vê."

## make retention

- Primeira versão: **96/100**. "Teu controle pisca, e só a câmera vê" não abria contradição pro avaliador.
- Depois: **100/100** (28,4 s). "e" virou "mas".
- Correções vindas dos stills:
  1. quadro 0 poluído (cabeça do Nibble grande escondendo o controle) → controle flutuando ao lado do celular, Nibble fora do primeiro plano;
  2. TV da cena 2 escondida atrás do celular → subiu pro canto de cima;
  3. a fileira de bits no chip não aparecia (cubos escuros no fundo escuro) → a TV mostra o número que recebeu;
  4. etiqueta "NÚMERO 8" cobrindo o texto da TV → saiu (a TV já diz);
  5. sem plano geral na cena 3, pra tela do celular continuar legível.

## Depois do `make voice`

- Com o áudio real: **100/100** de primeira (26,7 s, 2,75 palavras/s).
- Tempos da tela ajustados à fala real (rosto no "Por que teu olho não?", marca do controle no "infravermelho",
  controle e TV no "E ele tá falando com a TV", câmera da frente no "Na câmera da frente", TV recebendo no "cada
  botão", "PILHA FRACA" no "Troca a pilha").

## Riscos

- **Quem tem celular com filtro forte nas duas câmeras** vai testar e não ver nada. O "costuma" e a "câmera da
  frente" cobrem a verdade, mas pode virar comentário de "no meu não aparece" (o que também puxa conversa).
- **Cena 2** tem bastante texto pequeno no espectro (380 nm, 1100 nm). O que tem que ler é "teu olho" e o
  "controle" roxo, que estão grandes.

## Pra ouvir depois do `make voice`

- **"infravermelho"** sozinho com ênfase: confira se não sai cortado.
- **"TV"**: "tê vê".
- **"Troca a pilha"**: o fim do loop; precisa soar como conselho, não como pergunta.

## Publicação

- **Título do YouTube:** Por que o controle remoto aparece na câmera do celular?
- **`thumb_title`:** Só a câmera vê *essa luz*
- **Descrição:**
  O controle remoto pisca uma luz infravermelha, uma cor além do vermelho que o olho não alcança. O sensor da
  câmera alcança, e mostra a luz roxinha. Teste: aperta um botão apontando o controle pra câmera da frente; se não
  aparecer nada, troca a pilha.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Apareceu a luz na tua câmera?
