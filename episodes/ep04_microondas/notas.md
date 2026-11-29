# ep04_microondas — Por que o Wi-Fi trava quando o micro-ondas liga

Tema em uma frase: **por que o vídeo trava quando o micro-ondas liga?** (9 palavras; quase todo mundo já viu
o vídeo carregar justo na hora de esquentar o café).

Resposta do episódio: o micro-ondas é um transmissor de ~1000 W na mesma faixa do Wi-Fi de 2,4 GHz. A grade
da porta tem furo de milímetro, muito menor que a onda de 12 cm, e segura quase tudo lá dentro; mas um
tiquinho vaza, e um tiquinho de 1000 W perto do celular abafa o sinal do roteador. O Wi-Fi de 5 GHz fica fora
dessa faixa.

## O que mudou em relação à lista

- Gancho-semente: "O micro-ondas e o teu Wi-Fi usam a mesma frequência." (10 palavras, revelação). Virou a
  segunda cena. A primeira frase ficou **"Teu micro-ondas é um rádio de 1000 watts."** (número absurdo; a
  semana tem no máximo 4 contradições, e esta não precisava ser uma).
- O mito da "frequência da água" **não** aparece. Os 2,45 GHz são uma faixa liberada pra aquecimento (ISM),
  não uma ressonância da água.
- "O Wi-Fi de 5 GHz não sofre" entrou no payoff ("Menos no Wi-Fi de cinco gigahertz"), preparado por um ciclo
  aberto na cena 2 ("Mas um Wi-Fi escapa.").

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu micro-ondas é um rádio de 1000 watts." | Sim. O magnétron gera micro-ondas (que são ondas de rádio) a ~2,45 GHz; forno doméstico tem saída de ~700 a 1250 W, ~1 kW é o típico. "Rádio" aqui é transmissor de ondas de rádio, sem mensagem. | [RF Essentials, microwave oven](https://rfessentials.com/resources/rf-glossary/microwave-oven/) (~1 kW a 2,45 GHz); [PartSelect](https://www.partselect.com/JustForFun/Everything-You-Need-To-Know-About-The-Microwave.htm) (750 a 1100 W); [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use) |
| "A mesma do teu Wi-Fi: dois vírgula quatro bilhões de vezes por segundo." | Sim. Wi-Fi de 2,4 GHz usa de 2,400 a 2,4835 GHz; o forno emite em ~2,45 GHz, espalhado de 2,40 a 2,50 GHz. 2,4 GHz = 2,4 bilhões de ciclos por segundo. | [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use); [Baird, WTAMU](https://www.wtamu.edu/~cbaird/sq/2014/10/15/why-are-the-microwaves-in-a-microwave-oven-tuned-to-water) (espectro do forno de 2,40 a 2,50 GHz; 2,45 é alocação, não água) |
| "Mas um Wi-Fi escapa." | Sim: o de 5 GHz (pago no fim). | mesmas |
| "A porta tem furinho menor que a onda." | Sim. A grade da porta tem furos de milímetro; a onda de 2,45 GHz tem ~12,2 cm. Furo bem menor que a onda não deixa ela passar; a luz (0,0004 a 0,0007 mm) passa. | [Univ. of Illinois, Ask the Van](https://van.physics.illinois.edu/ask/listing/12217) ("millimeter size holes is an effective shield", 12,24 cm); [patente US3544751A](https://patents.google.com/patent/US3544751A/en) (furos menores que um décimo do comprimento de onda) |
| "Os mil watts ficam presos lá dentro." | Sim. Caixa de metal e grade formam uma blindagem; é por isso que o forno pode ter 1000 W lá dentro. | mesmas |
| "Mas vaza um tiquinho." | Sim. A blindagem não é perfeita; o limite americano pra forno em uso é 5 mW/cm² a 5 cm da superfície (bem abaixo do que faz mal). | [FDA, Microwave Ovens](https://www.fda.gov/radiation-emittingproducts/resourcesforyouradiationemittingproducts/ucm252762.htm); [Health Physics Society](https://hps.org/hpspublications/articles/microwaveoven/) |
| "E isso abafa o teu Wi-Fi." | Sim, perto do forno e no 2,4 GHz. O sinal do roteador que chega no celular é de bilionésimos de watt; o vazamento perto do forno é bem mais forte. O próprio padrão Wi-Fi ganhou um modo de resistência a micro-ondas. | [Wikipedia, 2.4 GHz radio use](https://en.wikipedia.org/wiki/2.4_GHz_radio_use); [patente US10869274](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10869274) (interferência Wi-Fi × forno) |
| "Por isso o vídeo trava perto do micro-ondas. Menos no Wi-Fi de cinco gigahertz." | Sim. O 5 GHz fica longe da faixa do forno (2,40 a 2,50 GHz). | [Baird, WTAMU](https://www.wtamu.edu/~cbaird/sq/2014/10/15/why-are-the-microwaves-in-a-microwave-oven-tuned-to-water); [ScienceABC](https://www.scienceabc.com/innovation/do-microwaves-interfere-with-wifi-signals.html) |

Simplificações assumidas (pode, não inventa):
- "Trava" é o pior caso: perto do forno, no 2,4 GHz, com o roteador longe. Com o roteador perto, pode só ficar
  mais lento. O título na tela ("O micro-ondas trava teu Wi-Fi") e a imagem mostram esse caso.
- "Furinho de milímetro": o tamanho varia de forno pra forno (1 a 3 mm); o que importa é ser muito menor que 12 cm.
- Não falo do mito da água nem do segundo harmônico do forno (perto de 4,9 GHz), que é fraco e não muda a conclusão.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Número absurdo | **"Teu micro-ondas é um rádio de 1000 watts."** | 3 | 3 | 3 | 3 | 2 | **14** |
| 2 | Consequência visível | "O micro-ondas ligou, e o vídeo travou." | 3 | 2 | 3 | 2 | 3 | 13 |
| 3 | Pergunta que incomoda | "Por que o Wi-Fi cai quando o micro-ondas liga?" | 2 | 3 | 3 | 2 | 3 | 13 |
| 4 | Revelação (semente) | "O micro-ondas e o teu Wi-Fi usam a mesma frequência." | 1 | 2 | 3 | 3 | 2 | 11 |
| 5 | Erro comum | "Não é teu Wi-Fi que é ruim, é o micro-ondas." | 1 | 2 | 2 | 2 | 2 | 9 |

- O 1 ganhou: o quadro 0 já mostra o efeito (vídeo travado, forno ligado) e a fala dá a causa de um jeito que
  ninguém espera ("rádio"?). A segunda frase ("E adivinha em que frequência?") é a pergunta que a cena 2 paga.
- O 2 e o 3 viraram o **título na tela**: "O micro-ondas *trava* teu Wi-Fi" (afirma o que a imagem mostra).
- O 4 (a semente) é a resposta da cena 2.

`thumb_title`: **"Teu micro-ondas é um *rádio de 1000 W*"** (thumbnail na cena das duas ondas).
**Teaser: não.** O quadro 0 é a cena 1 já em movimento: rodinha girando, prato girando, visor contando.

## Quadro 0 e orçamento de abstração

- Quadro 0: celular com o vídeo travado ("carregando", barra vermelha parada) em cima do micro-ondas ligado
  (luz amarela, caneca, visor 0:30); título "O MICRO-ONDAS TRAVA TEU WI-FI". Sem o Nibble no quadro (ele entra no
  plano geral em 2,8 s): a garra dele entrava borrada pela borda, e isso saiu.
- Objeto do dia a dia na tela em todas as cenas: celular, micro-ondas e roteador (na cena 2, o micro-ondas e o
  roteador com as duas ondas iguais). Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, o vazamento): 4,5 s.
- Re-gancho: "Os mil watts ficam presos lá dentro" em 16,2 s = 55% (volta ao "rádio de 1000 watts" do gancho).
- Ciclo aberto: "Mas um Wi-Fi escapa." em 11,2 s (38%), pago no fim ("Menos no Wi-Fi de cinco gigahertz").

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular com o vídeo travado sobre o micro-ondas ligado; título do gancho |
| 0,1 | "Teu micro-ondas é um rádio" | rodinha girando, prato girando, visor contando |
| 1,6 | | etiqueta "1.000 W" no visor |
| 1,9 | "de *1000 watts*." | pancada na ênfase |
| 2,8 | | câmera abre: Nibble pensando ao lado do forno |
| 3,3 | "E adivinha em que frequência?" | |
| 4,1 | | rosto do Nibble |
| 5,6 | "A mesma do teu Wi-Fi:" | mergulho pro estúdio; Nibble leva susto; micro-ondas e roteador flutuando; onda âmbar se desenha (6,0), onda ciano igual (6,6) |
| 7,4 | "*dois vírgula quatro bilhões*" | contador 0 → 2.400.000.000 "vezes por segundo" (7,6) |
| 9,1 | "de vezes por segundo." | etiqueta "MESMA ONDA" (9,1) |
| 11,1 | "Mas um Wi-Fi escapa." | close no Nibble (11,1) |
| 12,9 | "A porta tem furinho" | chicote pra bancada; câmera na janela do forno; etiqueta "FURO DE MILÍMETRO" (13,4) |
| 14,4 | "*menor que a onda*." | onda âmbar aparece dentro do forno, vista pela grade (14,5); etiqueta "ONDA DE 12 CM" (14,8) |
| 16,2 | "Os mil watts ficam presos lá dentro." | plano geral: Nibble apontando (16,2); etiqueta "1.000 W PRESOS" (16,8) |
| 19,3 | "Mas vaza *um tiquinho*." | mergulho; celular travado sobre o forno; anéis âmbar saindo da porta (19,9); roteador com anéis ciano |
| 21,6 | "E isso abafa o teu Wi-Fi." | etiqueta "SINAL ABAFADO" no Wi-Fi do celular (21,7) |
| 23,8 | "Por isso o vídeo trava perto do *micro-ondas*." | bancada; Nibble comemora; o forno desliga (25,4) e o vídeo volta a tocar (25,6) |
| 26,9 | | câmera vai pro roteador, anéis de Wi-Fi saindo (27,0) |
| 27,1 | "Menos no Wi-Fi de cinco gigahertz." | etiqueta "WI-FI DE 5 GHZ" (27,4); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,5 s. Emenda: "...Menos no Wi-Fi de cinco gigahertz. / Teu micro-ondas é um rádio de 1000 watts."

## make retention

- Primeira versão: **93/100** (29,0 s). "Mil watts" por extenso não conta como número pro avaliador, e havia um
  trecho parado de 3,4 s na cena 2 (7,6 a 11,0 s).
- Depois: **100/100** (29,7 s). "1000 watts" em algarismo (a voz lê "mil"), etiqueta "MESMA ONDA" no meio da
  cena 2, e "Quase sempre." virou "Mas um Wi-Fi escapa." (o "quase sempre" não dava pra defender: muito celular
  já fica no 5 GHz em casa).
- Correções vindas dos stills:
  1. o celular saía cortado na borda esquerda no quadro 0 e na cena 4 → câmera e objetos reenquadrados;
  2. a garra do Nibble entrava borrada pelo canto → na cena 1 ele pensa (mãos perto do corpo) e na cena 4 fica fora do quadro;
  3. o contador da cena 2 cobria a orelha do Nibble → desceu pra direita;
  4. o plano da grade mirava a base do forno → foco no centro da janela;
  5. a janela do forno mostrava a parede do próprio corpo (o corpo era uma caixa sólida) → carcaça oca, e o
     interior aceso aparece pela grade.

## Depois do `make voice`

- Com o áudio real: **100/100** de primeira (27,2 s, 2,82 palavras/s).
- Tempos da tela ajustados à fala real: close no "Mas um Wi-Fi escapa" (4,85 s da cena 2), onda dentro do forno no
  "menor que a onda" (1,1 s da cena 3), plano geral no "Os mil watts" (2,6 s), "SINAL ABAFADO" no "abafa" (1,9 s da cena 4).

## Riscos

- **"Rádio de 1000 watts"** pode soar estranho pra quem acha que rádio é o aparelho de ouvir música. É a aposta
  do gancho: a estranheza é a lacuna. Se a curva mostrar queda nos 2 primeiros segundos, o próximo episódio
  parecido abre pela consequência ("O micro-ondas ligou, e o vídeo travou").
- **Cena 2 (5,6 a 12,9 s)** é a mais abstrata (frequência); tem o forno e o roteador o tempo todo e o contador
  de 2,4 bilhões no meio.
- **"Menos no Wi-Fi de cinco gigahertz"**: quem não sabe que o roteador tem duas redes pode não entender. O
  comentário fixado e a descrição explicam onde ver.

## Pra ouvir depois do `make voice`

- **"1000 watts"**: tem que sair "mil watts" (e "uóts", não "vats").
- **"dois vírgula quatro bilhões"**: escrito por extenso de propósito; confira o ritmo, é a frase mais longa da cena 2.
- **"cinco gigahertz"**: confira "gigarrértz".
- **"Wi-Fi"** (3 vezes): "uai-fai".

## Publicação

- **Título do YouTube:** Por que o Wi-Fi trava quando o micro-ondas liga?
- **`thumb_title`:** Teu micro-ondas é um *rádio de 1000 W*
- **Descrição:**
  O micro-ondas é um transmissor de uns 1000 watts na mesma faixa do Wi-Fi de 2,4 GHz. A grade da porta segura
  quase tudo, mas o pouquinho que vaza abafa o sinal do roteador perto do celular. Se o teu roteador tem uma
  rede de 5 GHz (muitas vezes com "5G" no nome, que não tem nada a ver com o 5G do celular), usa ela na cozinha.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Teu Wi-Fi já travou com o micro-ondas ligado?
