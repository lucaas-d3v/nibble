# ep11_qrcode — Por que o QR code funciona mesmo rasgado

Tema em uma frase: **como o celular lê um QR code rasgado?** (7 palavras; todo mundo já viu um cardápio de QR
amassado funcionar).

Resposta do episódio: os três quadrados dos cantos dizem onde o código está e pra que lado está virado. O resto é a
mensagem com sobra: pedaços a mais, calculados (Reed-Solomon) pra consertar o que falta. No nível mais forte, dá
pra refazer até 30% do código. Mas se o rasgo levar um dos quadrados do canto, o celular não acha o código.

## O que mudou em relação à lista

- Gancho-semente: "Um QR code funciona mesmo rasgado." Virou **"Esse QR code tá rasgado, mas o celular lê."**
  (descreve o quadro 0 e o "mas" abre a pergunta), com a pergunta explícita logo depois ("Como ele adivinha o pedaço
  que falta?").
- Os cuidados da lista viraram texto: os 30% são **"no nível mais forte"** e "até" (os níveis são 7, 15, 25 e 30%),
  e os quadrados dos cantos são o payoff: **"Mas rasgou um quadrado do canto, já era."** O vídeo não diz que qualquer
  rasgo funciona.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Esse QR code tá rasgado, mas o celular lê." | Sim, quando o rasgo cabe na correção e não leva um quadrado de posição. | ver abaixo |
| "os três quadrados dos cantos mostram onde ele tá e pra que lado tá virado" | Sim. São os padrões de detecção de posição (finder patterns), que deixam ler o código em qualquer ângulo. | [Wikipedia, QR code](https://en.wikipedia.org/wiki/QR_code) |
| "O resto é a mensagem com sobra: pedaços a mais, feitos pra consertar o que falta." | Sim. Os dados vêm com palavras de correção de erro Reed-Solomon; quanto mais correção, maior o código pra mesma mensagem. | [Seagull Scientific](https://help.seagullscientific.com/10.1/en/Content/ErrorCorrection_QRCode.html); [DevExpress](https://docs.devexpress.com/CoreLibraries/DevExpress.XtraPrinting.BarCode.QRCodeErrorCorrectionLevel); [Deloitte](https://qr.deloitte.com/help/en/article/qr-code-error-correction) |
| "No nível mais forte, uma conta refaz até trinta por cento do código." | Sim. Níveis L, M, Q e H recuperam ~7%, 15%, 25% e 30% das palavras de código. | mesmas |
| "Mas rasgou um quadrado do canto, já era." | Sim, na prática: sem um dos três padrões de posição, o leitor não consegue localizar e alinhar o código. A correção de erro conserta dados, não os padrões de posição. | [Wikipedia, QR code](https://en.wikipedia.org/wiki/QR_code) |

Simplificações assumidas (pode, não inventa):
- "Pedaço" = palavras de código (bytes), não uma área fixa do desenho: 30% de palavras não é exatamente 30% da área.
- O QR do vídeo é desenhado (módulos gerados), não um código que dê pra ler de verdade; o rasgo fica no canto de baixo
  à direita, o único sem quadrado de posição.
- "Já era" é o caso comum; leitor muito esperto às vezes acha o código com dois cantos, mas não é com o que contar.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Consequência visível | **"Esse QR code tá rasgado, mas o celular lê."** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Consequência visível (semente) | "Um QR code funciona mesmo rasgado." | 3 | 2 | 3 | 2 | 3 | 13 |
| 3 | Número absurdo | "Dá pra rasgar até 30% de um QR code." | 3 | 2 | 3 | 2 | 2 | 12 |
| 4 | Pergunta que incomoda | "Como o celular adivinha o pedaço que falta?" | 3 | 3 | 3 | 3 | 2 | 14 |
| 5 | Erro comum | "Rasgar o canto errado mata o QR code." | 3 | 3 | 3 | 3 | 2 | 14 |

- O 1 ganhou; o 4 virou a segunda frase e o 5 virou o payoff. O 2 (semente) perde em Verdade porque "funciona mesmo
  rasgado" vale só pra alguns rasgos.

`hook.text`: **"QR code *rasgado* ainda funciona"**. `thumb_title`: **"QR code rasgado *ainda lê*"**.
**Teaser: não.** O quadro 0 é o papel rasgado ao lado do celular lendo.

## Quadro 0 e orçamento de abstração

- Quadro 0: um QR impresso rasgado no canto e o celular apontado pra ele, com o código rasgado na tela e a linha de
  leitura passando; título "QR CODE RASGADO AINDA FUNCIONA". O "Código lido" aparece em 1,6 s.
- O papel com o QR (ou o celular) está na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, a conta): 4,5 s.
- Re-gancho: "pedaços a mais, feitos pra consertar o que falta" em 13,2 s (50%), volta ao "pedaço que falta" do gancho.
- Ciclo aberto: a própria pergunta do gancho, e o "já era" do fim é a surpresa guardada (a regra dos cantos aparece na
  cena 2 e vira consequência no payoff).

## Encenação (tempos do vídeo, com o áudio real)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | QR rasgado e o celular lendo; título |
| 0,1 | "Esse QR code tá rasgado," | a linha de leitura sobe e desce na tela |
| 1,6 | "mas o celular lê." | "Código lido" (1,6) |
| 3,2 | "Como ele adivinha o pedaço que falta?" | etiqueta "FALTA UM PEDAÇO" no rasgo (3,2); rosto do Nibble (4,4) |
| 5,9 | "Primeiro, os *três quadrados dos cantos*" | mergulho pro estúdio; o QR grande; os três quadrados acendem em âmbar (6,7); etiqueta "QUADRADOS DE POSIÇÃO" (7,5) |
| 7,9 | "mostram onde ele tá e pra que lado tá virado." | o papel gira (8,5 a 10,1) |
| 10,9 | "O resto é a mensagem *com sobra*:" | bancada; a mensagem fica ciano e a sobra âmbar (11,4); etiquetas "MENSAGEM" (11,5) e "SOBRA" (12,2) |
| 13,2 | "pedaços a mais, feitos pra consertar o que falta." | plano geral (14,3) |
| 16,6 | "No nível mais forte," | mergulho pro chip; o QR rasgado |
| 18,0 | "uma conta *refaz até trinta por cento* do código." | o pedaço volta e os módulos acendem em âmbar (18,0); contador 0 → 30 "% que dá pra refazer" (18,2) |
| 21,2 | "Por isso o rasgado funciona." | bancada; Nibble comemora; celular "Código lido" |
| 23,3 | "Mas rasgou *um quadrado do canto*," | o papel troca por um rasgado no canto de cima (23,2 a 23,6); etiqueta "SEM ESSE CANTO" (24,0) |
| 25,3 | "já era." | "Não deu pra ler" em vermelho (25,1); rosto do Nibble (25,5); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,9 s. Emenda: "...já era. / Esse QR code tá rasgado, mas o celular lê."

## make retention

- Sem áudio: **96/100** (30,5 s), trecho parado no fim.
- Com o áudio real (voz gerada): **100/100** (26,5 s, 3,08 palavras/s).
- Tempos da tela sincronizados com a fala real. Correção vinda dos stills: o pedaço refeito sumia quando a conta
  terminava (o QR voltava todo preto); agora os módulos refeitos ficam âmbar.

## Riscos

- **Cena 3 (a sobra)** é a mais abstrata ("mensagem com sobra"); as cores ciano e âmbar no próprio QR seguram.
- **"Até trinta por cento"** pode ser lido como "qualquer QR aguenta 30%". O "no nível mais forte" está dito, mas é
  rápido. A descrição explica os níveis.

## Pra ouvir (a voz já foi gerada)

- **"QR code"**: "quiú-ér côde" ou "quê-erre côde"; os dois servem, desde que não soletre esquisito.
- **"trinta por cento"** com ênfase.

## Publicação

- **Título do YouTube:** Por que o QR code funciona mesmo rasgado?
- **`thumb_title`:** QR code rasgado *ainda lê*
- **Descrição:**
  O QR code guarda a mensagem com sobra: pedaços a mais, calculados pra consertar o que falta. No nível mais forte
  dá pra refazer até 30% (os outros níveis aguentam 7, 15 e 25%). Mas os três quadrados dos cantos não podem sumir:
  sem eles o celular nem acha o código.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Qual foi o QR code mais detonado que tu já conseguiu ler?
