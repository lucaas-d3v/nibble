# ep09_aproximacao — Como o cartão de aproximação funciona sem bateria

Tema em uma frase: **de onde o cartão tira energia pra pagar?** (8 palavras; todo mundo encosta o cartão e nunca
pensou nisso).

Resposta do episódio: o cartão não tem bateria. Dentro dele tem uma antena (um fio dando voltas na borda) ligada
no chip. A maquininha cria um campo magnético que vai e volta 13,56 milhões de vezes por segundo; esse vaivém gera
corrente na antena (indução), e essa corrente liga o chip. Como o campo enfraquece muito rápido com a distância,
tem que encostar: o alcance é de poucos centímetros.

## O que mudou em relação à lista

- Gancho-semente mantido: **"Teu cartão de aproximação não tem bateria."**, com a pergunta explícita logo depois
  ("Então quem liga o chip dele?").
- Na fala, "aproximação" e "maquininha", sem sigla. Cartão sem bandeira nem banco (o nome é "NIBBLE T. BOLA"),
  maquininha sem marca, e o ícone de aproximação foi desenhado aqui (arcos), não é o logotipo oficial.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu cartão de aproximação não tem bateria." | Sim. Cartão sem contato (ISO/IEC 14443) é passivo: tira a energia do campo de 13,56 MHz da leitora. | [Wikipedia, ISO/IEC 14443](https://en.wikipedia.org/wiki/ISO/IEC_14443); [ST, NFC guide](https://www.st.com/resource/ja/technical_note/dm00190233-st25-nfc-guide-stmicroelectronics.pdf) |
| "Dentro dele tem uma antena: um fio dando voltas na borda." | Sim. A antena é uma bobina de algumas voltas embutida no plástico, ligada ao chip, sintonizada em 13,56 MHz. | patente de cartão NFC (bobina e chip encapsulados no PVC); [TU Wien, design de cartão HF](https://repositum.tuwien.at/bitstream/20.500.12708/65/2/Rizkalla%20Shrief%20-%202018%20-%20Optimal%20card%20design%20for%20non-linear%20HF%20RFID%20integrated...pdf) |
| "Mas sozinha ela não faz nada." | Sim: sem campo por perto, não há corrente nem energia. | mesmas |
| "Quem acorda ela é a maquininha: um campo que vai e volta 13 milhões de vezes por segundo." | Sim. A leitora gera um campo de 13,56 MHz (13,56 milhões de ciclos por segundo; o contador da tela mostra 13.560.000). | [Wikipedia, ISO/IEC 14443](https://en.wikipedia.org/wiki/ISO/IEC_14443) |
| "Esse vaivém gera corrente na antena, e a corrente liga o chip." | Sim. Acoplamento indutivo: o campo variando induz tensão na bobina do cartão, que é retificada e alimenta o chip. O cartão responde mudando a carga (modulação de carga), sem transmitir com energia própria. | [ST, NFC guide](https://www.st.com/resource/ja/technical_note/dm00190233-st25-nfc-guide-stmicroelectronics.pdf); patente "Passive card without contact" (USPTO RE41301) |
| "Mas tem que encostar: longe, o campo não alcança." | Sim. A norma fala em até ~10 cm, mas na prática as maquininhas leem a poucos centímetros (~4 a 5 cm). | [Contactless Smart Cards (Scribd)](https://www.scribd.com/document/358639982/Contactless-Smart-Cards); [tese Boğaziçi](https://digitalarchive.library.bogazici.edu.tr/bitstreams/eab38c14-90bd-4d6e-be2b-6af56124f0cc/download) (~5 cm) |

Simplificações assumidas (pode, não inventa):
- "13 milhões" na fala, 13.560.000 na tela.
- "Vai e volta" = o campo alterna de sentido. A resposta do cartão (modulação de carga) ficou de fora: é bonita, mas é uma camada a mais.
- "Encostar": não precisa encostar de verdade, precisa chegar a poucos centímetros; o vídeo fala "encostar" porque é o que a pessoa faz.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Contradição (semente) | **"Teu cartão de aproximação não tem bateria."** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Pergunta que incomoda | "De onde teu cartão tira energia pra pagar?" | 3 | 3 | 3 | 3 | 2 | 14 |
| 3 | Número absurdo | "A maquininha vibra 13 milhões de vezes por segundo." | 2 | 2 | 2 | 3 | 2 | 11 |
| 4 | Consequência visível | "É por isso que o cartão só paga encostando." | 2 | 2 | 3 | 3 | 2 | 12 |
| 5 | Erro comum | "Teu cartão não manda sinal: quem grita é a maquininha." | 1 | 3 | 2 | 2 | 2 | 10 |

- O 1 ganhou e ficou com a pergunta do 2 na segunda frase. O 4 virou o payoff ("tem que encostar").
- Contradições na semana: ep03, ep05 e esta (3 de no máximo 4).

`hook.text`: **"Teu cartão *não tem bateria*"**. `thumb_title`: igual (thumbnail na cena da antena acesa).
**Teaser: não.** O quadro 0 é o cartão chegando na maquininha, com os anéis do campo.

## Quadro 0 e orçamento de abstração

- Quadro 0: maquininha com "R$ 12,50 / Aproxime o cartão" e os anéis do campo, o cartão chegando na tela;
  título "TEU CARTÃO NÃO TEM BATERIA".
- O cartão (inteiro ou em corte) está na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, a indução): 3,9 s.
- Re-gancho: "Quem acorda ela é a maquininha" em 12,1 s (42%), com a ênfase em "maquininha" em 13,4 s (46%).
- Ciclo aberto: "Mas sozinha ela não faz nada." em 8,9 s (31%), pago na cena 3.

## Encenação (tempos do vídeo, com o áudio real)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | maquininha "Aproxime o cartão" com o campo; cartão chegando; título |
| 0,1 | "Teu cartão de aproximação" | o cartão encosta (0,55); "Lendo..." (0,6); "Aprovado" (1,3) |
| 1,4 | "não tem bateria." | etiqueta "SEM BATERIA" no chip |
| 2,8 | "Então quem liga o chip dele?" | rosto do Nibble, pensando |
| 5,0 | "Dentro dele tem uma *antena*:" | mergulho pro estúdio; cartão em corte com a espiral de cobre; etiqueta "ANTENA" (6,0) |
| 6,6 | "um fio dando voltas na borda." | etiqueta "CHIP" (7,7) |
| 8,9 | "Mas sozinha ela não faz nada." | close no Nibble (8,9); volta pro cartão apagado (10,2); etiqueta "DESLIGADA" (10,4) |
| 12,1 | "Quem acorda ela é a *maquininha*:" | bancada; Nibble leva susto; os anéis do campo começam (13,4) |
| 14,4 | "um campo que vai e volta" | plano geral (14,4); o cartão em corte entra no campo (14,4 a 15,4) |
| 15,3 | "*13 milhões de vezes por segundo*." | contador 0 → 13.560.000 "vezes por segundo" (15,3); a antena começa a acender (16,7) |
| 18,5 | "Esse vaivém gera corrente na antena," | mergulho pro chip; a espiral acende em âmbar (19,3); etiqueta "CORRENTE" (19,7) |
| 20,4 | "e a corrente *liga o chip*." | o chip acende; etiqueta "CHIP LIGADO" (21,0) |
| 22,4 | "Por isso não precisa de bateria." | bancada; Nibble comemora; o cartão na maquininha, "Aprovado" |
| 24,7 | "Mas tem que *encostar*:" | câmera vai pra maquininha |
| 26,3 | "longe, o campo não alcança." | o cartão se afasta (26,3 a 27,0); a tela volta pra "Aproxime o cartão" (26,8); etiqueta "ALCANCE: POUCOS CM" (27,1); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,2 s. Emenda: "...longe, o campo não alcança. / Teu cartão de aproximação não tem bateria."

## make retention

- Sem áudio: **98/100** (31,1 s), um trecho parado de 3,4 s.
- Com o áudio real (voz gerada): **99/100** (28,8 s, 2,87 palavras/s), trecho parado de 3,2 s.
- Depois dos ajustes: **100/100** (28,8 s). Tempos da tela sincronizados com a fala real; dois buracos preenchidos
  (volta pro cartão com a etiqueta "DESLIGADA" no "faz nada", e a antena começando a acender no fim da cena 3).
- Correções vindas dos stills: a mão do Nibble apontando entrava cortada no canto da cena 2 → ele foi pra esquerda.

## Riscos

- **Cena 3** junta a maquininha e o número (13 milhões); é a mais abstrata, mas tem o cartão entrando no campo.
- **"Encostar"** pode virar comentário de "nem precisa encostar" (verdade: poucos centímetros bastam). A etiqueta
  "ALCANCE: POUCOS CM" deixa isso dito.

## Pra ouvir (a voz já foi gerada)

- **"13 milhões"**: "treze milhões".
- **"vaivém"**: confira o acento ("vai-vém").
- **"maquininha"** com ênfase.

## Publicação

- **Título do YouTube:** Como o cartão de aproximação funciona sem bateria?
- **`thumb_title`:** Teu cartão *não tem bateria*
- **Descrição:**
  O cartão de aproximação não tem bateria: tem uma antena (um fio dando voltas por dentro) ligada no chip. A
  maquininha cria um campo que vai e volta 13,56 milhões de vezes por segundo, e esse vaivém gera a corrente que
  liga o chip. Por isso tem que chegar pertinho: a poucos centímetros, o campo já não alcança.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Tu paga mais por aproximação ou inserindo o cartão?
