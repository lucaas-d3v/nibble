# ep04_microondas — Por que o Wi-Fi trava quando o micro-ondas liga (v2)

Tema em uma frase: **esquentou o café, e o vídeo travou?** (7 palavras; quase todo mundo já viu o vídeo carregar
justo na hora de esquentar alguma coisa).

Resposta do episódio: o micro-ondas é um transmissor de ~1000 W na mesma faixa do Wi-Fi de 2,4 GHz. A grade da
porta tem furo de milímetro, muito menor que a onda de 12 cm, e segura quase tudo lá dentro; mas um tiquinho vaza,
e perto do celular isso abafa o sinal do roteador. O Wi-Fi de 5 GHz fica fora dessa faixa.

## O que mudou em relação à v1 e por quê

A v1 (no histórico do git) tinha 100 no `make retention`, com e sem áudio. A pesquisa ficou; o roteiro foi refeito
com o que os dois primeiros vídeos mostraram (`docs/aprendizados.md`: metade sai nos primeiros 12 s).

- **Primeira frase pelo que a pessoa viveu.** v1: "Teu micro-ondas é um rádio de 1000 watts." (o risco anotado na
  própria v1: "rádio" soa estranho e a lacuna depende de a pessoa estranhar). v2: "Esquentou o café, e o vídeo
  travou?": a fala é a cena do quadro 0 (celular carregando em cima do micro-ondas ligado, com a caneca).
- **"Não é coincidência."** fecha a cena 1 em 4,7 s e joga a explicação pra cena 2. O "rádio de 1000 watts" virou a
  primeira frase da cena 2, já com a pessoa querendo saber o porquê.
- **"Dois vírgula quatro bilhões" saiu da fala** e foi pro contador da tela: a frase ficou curta ("Na mesma
  frequência do teu Wi-Fi.") e o número continua na imagem.
- **Re-gancho com o objeto do gancho:** "Se ficasse tudo lá dentro, teu vídeo nem sentia." (51%), com o celular
  aparecendo ao lado do forno, tocando o vídeo, e logo depois "Mas vaza um tiquinho."
- **Payoff com as palavras do gancho:** "Por isso o vídeo trava enquanto o café esquenta." O forno apita, o vídeo
  volta, e "Menos no Wi-Fi de 5 GHz" emenda no "Esquentou o café…" do começo.
- **Cena mais funda abaixo de 5 s** (4,9 s): "isso" saiu de "E perto do celular, abafa o Wi-Fi."
- Nenhum modelo precisou mudar: micro-ondas, roteador, celular e onda já eram `ok`.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu micro-ondas é um rádio de 1000 watts." | Sim. O magnétron gera micro-ondas (que são ondas de rádio) a ~2,45 GHz; forno doméstico tem saída de ~700 a 1250 W, ~1 kW é o típico. "Rádio" aqui é transmissor de ondas de rádio, sem mensagem. | [RF Essentials, microwave oven](https://rfessentials.com/resources/rf-glossary/microwave-oven/) (~1 kW a 2,45 GHz); [PartSelect](https://www.partselect.com/JustForFun/Everything-You-Need-To-Know-About-The-Microwave.htm) (750 a 1100 W); [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use) |
| "A mesma do teu Wi-Fi: dois vírgula quatro bilhões de vezes por segundo." (v1; na v2 a fala é "Na mesma frequência do teu Wi-Fi." e o 2,4 bilhões vai no contador da tela) | Sim. Wi-Fi de 2,4 GHz usa de 2,400 a 2,4835 GHz; o forno emite em ~2,45 GHz, espalhado de 2,40 a 2,50 GHz. 2,4 GHz = 2,4 bilhões de ciclos por segundo. | [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use); [Baird, WTAMU](https://www.wtamu.edu/~cbaird/sq/2014/10/15/why-are-the-microwaves-in-a-microwave-oven-tuned-to-water) (espectro do forno de 2,40 a 2,50 GHz; 2,45 é alocação, não água) |
| "Mas um Wi-Fi escapa." | Sim: o de 5 GHz (pago no fim). | mesmas |
| "A porta tem furinho menor que a onda." | Sim. A grade da porta tem furos de milímetro; a onda de 2,45 GHz tem ~12,2 cm. Furo bem menor que a onda não deixa ela passar; a luz (0,0004 a 0,0007 mm) passa. | [Univ. of Illinois, Ask the Van](https://van.physics.illinois.edu/ask/listing/12217) ("millimeter size holes is an effective shield", 12,24 cm); [patente US3544751A](https://patents.google.com/patent/US3544751A/en) (furos menores que um décimo do comprimento de onda) |
| "Os mil watts ficam presos lá dentro." | Sim. Caixa de metal e grade formam uma blindagem; é por isso que o forno pode ter 1000 W lá dentro. | mesmas |
| "Mas vaza um tiquinho." | Sim. A blindagem não é perfeita; o limite americano pra forno em uso é 5 mW/cm² a 5 cm da superfície (bem abaixo do que faz mal). | [FDA, Microwave Ovens](https://www.fda.gov/radiation-emittingproducts/resourcesforyouradiationemittingproducts/ucm252762.htm); [Health Physics Society](https://hps.org/hpspublications/articles/microwaveoven/) |
| "E isso abafa o teu Wi-Fi." (v1; v2: "E perto do celular, abafa o Wi-Fi.") | Sim, perto do forno e no 2,4 GHz. O sinal do roteador que chega no celular é de bilionésimos de watt; o vazamento perto do forno é bem mais forte. O próprio padrão Wi-Fi ganhou um modo de resistência a micro-ondas. | [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use); [patente US10869274](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10869274) (interferência Wi-Fi × forno) |
| "Por isso o vídeo trava perto do micro-ondas. Menos no Wi-Fi de cinco gigahertz." (v1; v2: "Por isso o vídeo trava enquanto o café esquenta. Menos no Wi-Fi de 5 GHz.") | Sim. O 5 GHz fica longe da faixa do forno (2,40 a 2,50 GHz). | [Baird, WTAMU](https://www.wtamu.edu/~cbaird/sq/2014/10/15/why-are-the-microwaves-in-a-microwave-oven-tuned-to-water); [ScienceABC](https://www.scienceabc.com/innovation/do-microwaves-interfere-with-wifi-signals.html) |
| "Esquentou o café, e o vídeo travou? Não é coincidência." (v2) | Sim, no caso que a imagem mostra (celular perto do forno, no Wi-Fi de 2,4 GHz): a interferência do forno no Wi-Fi é conhecida e medida, a ponto de o padrão ganhar um modo contra ela. Em outro cômodo, ou no 5 GHz, pode ser coincidência mesmo; o "trava" é o pior caso (ver Simplificações). | [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use); [patente US10869274](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10869274) |
| "Se ficasse tudo lá dentro, teu vídeo nem sentia." (v2) | Sim (consequência da linha de cima: o que atrapalha é o que sai do forno). | mesmas da blindagem |

Simplificações assumidas (pode, não inventa):
- "Trava" é o pior caso: perto do forno, no 2,4 GHz, com o roteador longe. Com o roteador perto, pode só ficar
  mais lento. O título na tela ("O micro-ondas trava teu Wi-Fi") e a imagem mostram esse caso.
- "Furinho de milímetro": o tamanho varia de forno pra forno (1 a 3 mm); o que importa é ser muito menor que 12 cm.
- Não falo do mito da água nem do segundo harmônico do forno (perto de 4,9 GHz), que é fraco e não muda a conclusão.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Consequência visível | **"Esquentou o café, e o vídeo travou?"** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Número absurdo (v1) | "Teu micro-ondas é um rádio de 1000 watts." | 3 | 3 | 3 | 3 | 2 | 14 |
| 3 | Pergunta que incomoda | "Por que o vídeo trava quando o micro-ondas liga?" | 2 | 3 | 3 | 2 | 3 | 13 |
| 4 | Erro comum | "Não é tua internet que caiu. É o micro-ondas." | 1 | 3 | 3 | 2 | 3 | 12 |
| 5 | Contradição | "Teu micro-ondas fala a mesma língua do teu Wi-Fi." | 2 | 3 | 2 | 3 | 2 | 12 |

- O 1 ganhou: é a cena que a pessoa já viveu, dita como pergunta (não afirma que sempre trava), e a imagem mostra
  exatamente isso no quadro 0.
- O 2 (o da v1) virou a primeira frase da cena 2 e o `thumb_title` ("Teu micro-ondas é um *rádio de 1000 W*").
- O 3 e o 4 perdem em Verdade: afirmam que trava (ou que a culpa é do forno) em qualquer caso.

`hook.text`: **"O micro-ondas *trava* teu Wi-Fi"** (nomeia os dois objetos e afirma o que a fala pergunta).
**Teaser: não.** O quadro 0 é a cena 1 já em movimento: rodinha girando, prato girando, visor contando.

## Modelos

| Objeto | Tipo | Existe? | Nota | Estado | Plano |
|---|---|---|---|---|---|
| micro-ondas ligado, com caneca | `microwave` | sim | 13 | ok | hero na mesa (cenas 1, 4, 5), prop flutuando grande (cena 3), pequeno (cena 2) |
| celular com vídeo travado / tocando | `phone` (`ui: video`) | sim | 13 | ok | prop (quadro 0), hero (cenas 3, 4, 5) |
| roteador Wi-Fi | `router` | sim | 13 | ok | fundo (cenas 1, 4), pequeno (cena 2), prop (cena 5) |
| onda | `wave` | sim | 12 | ok | cenas 2 e 3 |

Gramática de escala: "mundo do Nibble" nas cenas 1, 4 e 5 (micro-ondas na mesa, celular do tamanho dele) e
"vitrine" nas cenas 2 e 3 (objetos flutuando). Nenhuma cena mistura as duas: na cena 3 o celular que aparece no
fim também flutua.

## Quadro 0 e orçamento de abstração

- Quadro 0 (`--stills --scene 1 --at 0`): celular com o vídeo travado ("carregando", barra vermelha parada) em cima
  do micro-ondas ligado (visor 0:30, caneca vermelha na janela); título "O MICRO-ONDAS TRAVA TEU WI-FI". Conferido no
  tamanho do feed (270×480) e em cinza: lê.
- Objeto do dia a dia na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, o vazamento): 4,9 s.
- Ciclo aberto: "Mas um Wi-Fi escapa." em 10,6 s (34%), pago no fim ("Menos no Wi-Fi de 5 GHz").
- Re-gancho: "Se ficasse tudo lá dentro, teu vídeo nem sentia." em 15,8 s (51%).

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular com o vídeo travado em cima do micro-ondas ligado; título do gancho |
| 0,1 | "Esquentou o café," | rodinha girando, prato girando, visor contando |
| 1,2 | | etiqueta "WI-FI FRACO" no topo do celular |
| 1,3 | "e o *vídeo travou*?" | pancada na ênfase |
| 2,3 | | câmera abre: Nibble pensando ao lado do forno |
| 3,0 | "Não é coincidência." | rosto do Nibble |
| 4,8 | "Teu micro-ondas é um rádio de *1000 watts*." | mergulho pro estúdio; Nibble leva susto; onda âmbar se desenha (5,2); etiqueta "1.000 W" (6,6) |
| 8,0 | "Na mesma frequência do teu Wi-Fi." | roteador aparece (7,9) e a onda ciano igual se desenha (8,2); contador 0 → 2.400.000.000 "vezes por segundo" (8,9 a 9,9); "MESMA ONDA" (9,8) |
| 10,6 | "Mas um Wi-Fi *escapa*." | close no Nibble (10,6) |
| 12,6 | "A porta tem furinho *menor que a onda*." | bancada; câmera na janela do forno; "FURO DE MILÍMETRO" (13,0); onda âmbar lá dentro (13,6); "ONDA DE 12 CM" (13,9) |
| 15,4 | | plano geral: Nibble apontando |
| 15,8 | "Se ficasse tudo lá dentro," | "1.000 W PRESOS" (15,9) |
| 17,6 | "teu vídeo nem sentia." | o celular aparece ao lado, tocando o vídeo (17,6) |
| 19,7 | "Mas vaza *um tiquinho*." | mergulho: celular travado sobre o forno; roteador soltando anéis ciano (19,8); anéis âmbar saindo da porta (20,2) |
| 21,7 | "E perto do celular, abafa o Wi-Fi." | "SINAL ABAFADO" no Wi-Fi do celular (23,0) |
| 24,5 | "Por isso o vídeo trava enquanto o café *esquenta*." | bancada; Nibble comemora; o forno desliga no "esquenta" (27,4) e o vídeo volta a tocar (27,6) |
| 28,5 | | câmera vai pro roteador (28,5), anéis de Wi-Fi saindo (28,6) |
| 28,6 | "Menos no Wi-Fi de 5 GHz." | "WI-FI DE 5 GHZ" (29,0); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,8 s. Emenda: "…Menos no Wi-Fi de 5 GHz. / Esquentou o café, e o vídeo travou?"

## make retention

- v1: **100/100** (29,7 s estimados; 100 também com o áudio da v1, 27,2 s).
- v2, primeira versão: **96/100** (31,2 s): trecho parado de 3,7 s na cena 3 (15,9 a 19,6 s).
- Depois: **100/100** (30,8 s). O celular aparece tocando no "teu vídeo nem sentia" (o trecho parado virou o
  re-gancho com imagem), e "isso" saiu da cena 4 (a cena mais funda tinha 5,2 s).
- Correções vindas dos stills: o celular da cena 3 entrava atrás da cabeça do Nibble (foi pra direita, embaixo
  do forno, e cresceu de 0,42 pra 0,5).

## Riscos

- **Cena 2 (5 a 12 s)** tem três ideias (rádio, mesma frequência, um escapa) em 7,8 s. É a mais cheia; se a curva
  cair ali, a frase "Mas um Wi-Fi escapa." é a primeira a sair (o 5 GHz do fim continua fazendo sentido sem ela).
- **"Não é coincidência."** é curto e seco; depende do rosto do Nibble e do corte rápido pra cena 2.
- **"Rádio"** continua no começo da cena 2: pra quem acha que rádio é o aparelho de música, a etiqueta "1.000 W" e
  a onda saindo do forno ajudam.

## Pra ouvir depois do `make voice` (skill `fala-elevenlabs`)

`make fala` mostra o "GHz" trocado por "gigahertz" (já no dicionário). O resto, sem regra:
- **"1000 watts"**: tem que sair "mil uóts". A v1 foi gerada com "1000 watts" em algarismo e lia "mil".
- **"Wi-Fi"** (cenas 2, 4 e 5): candidato "uái fái" em `references/termos.md`, ainda não testado. A v1 tinha
  "Wi-Fi" quatro vezes e ninguém anotou erro; confira ouvindo.
- **"5 GHz"**: tem que sair "cinco gigahertz".
- **"Esquentou o café, e o vídeo travou?"**: confira a subida de pergunta no "travou".

## Publicação

- **Título do YouTube:** Por que o Wi-Fi trava quando o micro-ondas liga?
- **`thumb_title`:** Teu micro-ondas é um *rádio de 1000 W*
- **Descrição:**
  Esquentou o café e o vídeo travou? O micro-ondas é um transmissor de uns 1000 watts na mesma faixa do Wi-Fi de
  2,4 GHz. A grade da porta segura quase tudo, mas o pouquinho que vaza abafa o sinal do roteador perto do celular.
  Se o teu roteador tem uma rede de 5 GHz (muitas vezes com "5G" no nome, que não tem nada a ver com o 5G do
  celular), usa ela na cozinha.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Hashtags:** #wifi #microondas #internet #tecnologia
- **Comentário pra fixar:** Teu Wi-Fi já travou com o micro-ondas ligado?
