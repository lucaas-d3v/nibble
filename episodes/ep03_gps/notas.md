# ep03_gps — Como o GPS do celular funciona sem internet (v2)

Tema em uma frase: **sem internet, como o ponto azul continua andando?** (8 palavras; todo mundo já viu o ponto
andar no mapa com o 4G caído).

Resposta do episódio: ninguém conta pro celular onde ele está. Uns 30 satélites, a 20 mil km, transmitem a hora
sem parar; o celular só escuta, vê o atraso com que a hora chega (cada milésimo são 300 km) e, com quatro
satélites, acha o ponto e acerta o próprio relógio. Como só escuta, não precisa de internet.

## O que mudou em relação à v1 e por quê

A v1 (no histórico do git) já tinha 100 no `make retention` e foi conferida com cuidado. A pesquisa ficou; o resto
foi refeito com o que os dois primeiros vídeos publicados mostraram (`docs/aprendizados.md`): metade do público sai
nos primeiros 12 s, e o título que nomeia o objeto segurou mais.

- **Primeira frase pelo que a pessoa vê, não pelo satélite.** v1: "Teu GPS nunca manda nada pro satélite." (a
  primeira imagem mental é um satélite, coisa que ninguém viu de perto). v2: "Sem internet, e o ponto azul
  continua andando?": a fala descreve o quadro 0 (o ponto andando com "SEM INTERNET" embaixo) e pergunta.
- **A segunda frase vira a pergunta que a cena 2 responde com uma palavra:** "Quem conta pra ele onde você tá?" →
  "Ninguém." A contradição da v1 (ele nunca manda nada) ficou na tela ("NADA SAI DAQUI") e no `thumb_title`.
- **Payoff com as palavras do gancho:** "Ninguém conta: ele te acha só escutando. Nem precisa de internet." emenda
  no "Sem internet, e o ponto azul…" do começo (loop).
- **Título na tela nomeia o objeto e afirma o paradoxo:** "O GPS te acha *sem internet*" (a fala pergunta, o
  título afirma).
- **O ponto azul aparece de verdade no quadro 0:** na v1 ele começava atrás da faixa "SEM INTERNET"; agora começa
  acima dela, com o halo de precisão maior (o gancho fala dele no primeiro segundo).
- **Satélite melhorado** (commit separado, nota 8 → 13): manta dourada amassada, painéis com moldura e a antena de
  12 hélices. Ele é o objeto central da cena 2 e aparece em close no plano de baixo.
- Sem "modo avião" no gancho: seria mais concreto, mas não achei fonte oficial (Apple, Google) de que o GPS segue
  ligado no modo avião em todo celular; relatos de usuário mostram que já variou de aparelho pra aparelho.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu GPS nunca manda nada pro satélite." | Sim. Os satélites são faróis de mão única; o receptor só escuta. "they are simply beacons, like lighthouses, broadcasting one-way reference signals"; "the government operators of GPS cannot locate your phone/device". E: "It does not require the user to transmit any data". | [gps.gov FAQ](https://www.gps.gov/faq); [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System) |
| "A 20 mil quilômetros" | Sim. Órbita de ~20.200 km (a ficha da Wikipedia diz 20.180 km). | [Navipedia, GPS Space Segment](https://gssc.esa.int/navipedia/index.php/GPS_Space_Segment); [ILRS, GPS III](https://ilrs.gsfc.nasa.gov/missions/satellite_missions/current_missions/gps3_general.html); [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System) |
| "uns 30 satélites" | Sim. 31 operacionais em 2023 (gps.gov) e 32 na apresentação de abril de 2026 da CGSIC; o mínimo garantido é 24. | [gps.gov, Space Segment](https://www.gps.gov/systems/gps/space); [CGSIC, abr. 2026 (gps.gov)](https://www.gps.gov/sites/default/files/2026-04/Mediate%2020260421_CGSIC%20MD%2031_FINAL.pdf) |
| "gritam a hora" | Sim (imagem). Cada satélite transmite sem parar a hora do relógio atômico de bordo e a própria órbita (efeméride). "Gritar" é transmitir pra quem estiver embaixo. | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System); [Wikipedia, Assisted GNSS](https://en.wikipedia.org/wiki/Assisted_GNSS) (efeméride e almanaque) |
| "Teu celular precisa ouvir quatro." | Sim. Quatro incógnitas: três coordenadas e o erro do relógio do receptor. | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System); [Penn State GEOG 862, Biases and Solutions](https://www.e-education.psu.edu/geog862/print/l2.html); [Wikipedia, Pseudorange](https://en.wikipedia.org/wiki/Pseudorange) |
| "A hora chega atrasada. E o atraso diz onde você tá" (igual na v2) | Sim. A distância sai do tempo de viagem do sinal (pseudodistância = atraso × velocidade da luz). | mesmas |
| "um milésimo, 300 quilômetros" | Sim. Luz: 299.792,458 km/s, então 1 ms = 299,8 km. O atraso real do satélite até você é de ~67 ms (20.200 km ÷ 299.792 km/s) a ~86 ms perto do horizonte; o "0,067 s" da tela é essa conta. | conta própria (velocidade da luz é definição do SI) |
| "Três dão o ponto. O quarto acerta o relógio do celular." | Sim, com a simplificação de sempre: com relógio perfeito, três distâncias bastam (duas soluções, uma delas longe da Terra e descartada); o relógio do celular é de quartzo e erra, e a quarta medida resolve esse erro. | [Penn State GEOG 862](https://www.e-education.psu.edu/geog862/print/l2.html); [Wikipedia, Pseudorange](https://en.wikipedia.org/wiki/Pseudorange) |
| "Ninguém conta: ele te acha só escutando. Nem precisa de internet." (v1: "Ele sabe onde você tá só escutando. Por isso funciona sem internet.") | Sim, pro GPS: "operates independently of any telephone or Internet reception". O mapa é outra coisa: precisa estar baixado (etiqueta "MAPA JÁ BAIXADO" na tela). | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System); [Google Maps: baixar áreas e navegar off-line](https://support.google.com/maps/answer/6291838?hl=pt-BR) |

Simplificações assumidas (pode, não inventa):
- "GPS" no vídeo é o receptor de navegação do celular. Celular de hoje escuta também GLONASS, Galileo e BeiDou;
  o princípio é o mesmo. A conta continua precisando de quatro sinais no mínimo.
- "Três círculos se cruzando" no mapa é a versão plana das esferas de verdade.
- O que fica de fora: com internet, o celular baixa a posição dos satélites de um servidor (A-GPS) e acha a
  primeira posição em segundos; sem ela, tem que ouvir a órbita direto do satélite a 50 bits por segundo, o
  que leva de dezenas de segundos a minutos (até 12,5 min pro almanaque completo). Ver
  [Wikipedia, Assisted GNSS](https://en.wikipedia.org/wiki/Assisted_GNSS). Vai na descrição.
- O "12:00:00,000" dos satélites é ilustração: a hora do GPS não é a hora de Brasília, e o atraso de cada
  satélite é diferente.
| "Sem internet, e o ponto azul continua andando?" (v2) | Sim, pro GPS: o receptor não usa internet. O ponto anda mesmo sem o mapa (num fundo cinza); com o mapa baixado, anda no mapa, que é o que a tela mostra (etiqueta "MAPA JÁ BAIXADO" no fim). | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System) ("operates independently of any telephone or Internet reception") |
| "Quem conta pra ele onde você tá? Ninguém." (v2) | Sim. O satélite não sabe onde o celular está e não manda posição pra ninguém: manda a hora e a própria órbita. Quem calcula a posição é o próprio celular. Com internet, um servidor pode mandar ajuda (órbitas e uma posição aproximada pela torre: A-GPS); sem internet e sem rede, como na tela, ninguém manda nada. | [gps.gov FAQ](https://www.gps.gov/faq) ("the government operators of GPS cannot locate your phone/device"); [Wikipedia, Assisted GNSS](https://en.wikipedia.org/wiki/Assisted_GNSS) |
| "Teu celular só escuta, e precisa de quatro." (v2) | Sim (mesma conta das quatro incógnitas acima). | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System) |

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Consequência visível | **"Sem internet, e o ponto azul continua andando?"** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Contradição (v1) | "Teu GPS nunca manda nada pro satélite." | 3 | 3 | 2 | 3 | 3 | 14 |
| 3 | Pergunta que incomoda | "Quem conta pro mapa onde você tá?" | 3 | 3 | 3 | 3 | 2 | 14 |
| 4 | Número absurdo | "Teu celular te acha ouvindo relógios a 20 mil km." | 1 | 2 | 1 | 3 | 2 | 9 |
| 5 | Erro comum | "Achou que o GPS precisava de internet? Não precisa." | 2 | 2 | 2 | 2 | 2 | 10 |

- O 1 ganhou porque é o único em que a fala, a imagem e o título dizem a mesma coisa no primeiro segundo, e tudo
  com coisa que a pessoa já viu (o ponto azul, o "sem internet").
- O 2 (o da v1) perde em Concreta: começa no satélite. Virou o `thumb_title`, onde a contradição faz clicar.
- O 3 virou a segunda frase ("Quem conta pra ele onde você tá?").
- O 5 perde em Verdade: com internet o celular usa sim a internet pra achar a primeira posição mais rápido (A-GPS).

`hook.text`: **"O GPS te acha *sem internet*"**. `thumb_title`: **"GPS *não manda nada* pro satélite"** (thumbnail
na cena dos quatro satélites, 7,4 s da cena 2). **Teaser: não.** O quadro 0 é a cena 1 já em movimento.

## Modelos

| Objeto | Tipo | Existe? | Nota | Estado | Plano |
|---|---|---|---|---|---|
| celular com mapa, sem rede | `phone` (`ui: map`, `text`) | sim | 13 | ok | prop (quadro 0, cenas 1, 3, 4, 5), hero (cena 2, pequeno embaixo) |
| satélite de navegação | `satellite` | sim, melhorado pra este episódio | 8 → 13 | ok | low e hero (cena 2), pequeno no canto (cena 3) |
| feixe de sinal | `beam` | sim | 11 | ok | cenas 2 e 3 |

Gramática de escala: "vitrine" em todas as cenas (celular grande flutuando ao lado do Nibble; na cena 2, celular
pequeno embaixo e satélites no céu, sem objeto na mesa).

## Quadro 0 e orçamento de abstração

- Quadro 0 (`--stills --scene 1 --at 0`): celular grande na bancada, mapa com rota ciano, alfinete âmbar, ponto
  azul com halo, "SEM INTERNET" em vermelho, "200 m" em cima; título "O GPS TE ACHA SEM INTERNET". Conferido no
  tamanho do feed (270×480) e em cinza: lê.
- O celular está na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, o relógio): 4,9 s.
- Ciclo aberto: "e precisa de quatro" em 12,4 s (41%), pago na cena 4 ("o quarto acerta o relógio").
- Re-gancho: "E o atraso diz onde você tá" em 16,4 s (54%), volta à pergunta do gancho ("onde você tá?").

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular grande, ponto azul andando no mapa, "SEM INTERNET"; título do gancho |
| 0,1 | "Sem internet, e o *ponto azul*" | pancada na ênfase (1,1) |
| 1,6 | | etiqueta "SEM REDE" no topo do celular |
| 2,2 | "continua andando?" | câmera abre (2,5): Nibble apontando pro celular, confuso |
| 3,9 | "Quem conta pra ele onde você tá?" | rosto do Nibble (3,85) |
| 6,6 | "Ninguém." | mergulho pro céu, câmera baixa no satélite; Nibble leva susto; etiqueta "20.200 KM DE ALTURA" (7,0) |
| 7,6 | "Uns 30 satélites *gritam a hora*" | anéis de sinal descendo (8,7); etiqueta "12:00:00,000" (8,7); feixe até o celular (8,9) |
| 10,9 | "Teu celular só escuta," | plano geral (10,9): celular pequeno embaixo; etiqueta "NADA SAI DAQUI" (11,0) |
| 12,4 | "e precisa de *quatro*." | mais três satélites aparecem (12,5 / 12,9 / 13,3), cada um com o feixe |
| 14,4 | "A hora chega *atrasada*." | celular grande: "saiu 12:00:00,000"; pulso desce do satélite; "chegou 12:00:00,067" em âmbar (15,3) |
| 15,5 | | etiqueta "ATRASO: 0,067 s" |
| 16,4 | "E o atraso diz onde você tá:" | close no Nibble pensando (16,3) |
| 18,3 | "um milésimo, *300 quilômetros*." | volta pro celular (18,2); contador 0 → 300 "km por milésimo de segundo" (18,3 a 19,1) |
| 20,8 | "Três dão o ponto." | mergulho pro chip; três círculos abrem e se cruzam no ponto (20,8 a 21,8); etiquetas "3 SATÉLITES" e "VOCÊ" |
| 22,4 | "O quarto acerta o" | tela: "relógio do celular 12:00:00,003" em vermelho |
| 23,7 | "*relógio do celular*." | o relógio acerta: "12:00:00,000" em verde |
| 25,7 | "Ninguém conta: ele te acha *só escutando*." | sobe pra bancada; Nibble comemora |
| 28,4 | "Nem precisa de internet." | câmera vai pro celular (28,4); etiqueta "MAPA JÁ BAIXADO" (28,7); o ponto chega no alfinete; chicote pro começo |

Maior intervalo sem novidade: 2,7 s. Emenda: "…Nem precisa de internet. / Sem internet, e o ponto azul continua andando?"

## make retention

- v1: **100/100** (28,5 s estimados; 100 também com o áudio da v1, 27,3 s).
- v2, primeira versão: **100/100** (30,4 s), maior intervalo 3,0 s.
- v2 depois de sincronizar a tela com as legendas: **100/100** (30,4 s), maior intervalo 2,7 s.
- O avaliador satura nos dois: a diferença entre v1 e v2 está no que ele não mede (quadro 0 e título, ver acima).
- Correções vindas dos stills: o ponto azul começava atrás da faixa "SEM INTERNET" no quadro 0 (começa mais acima,
  com o halo maior); mais nada estoura nem sai do quadro.

## Riscos

- **Cena 3 (14 a 21 s)** é a mais abstrata (atraso → distância). Tem o celular quase o tempo todo e o Nibble no
  meio; é onde eu esperaria queda, se houver.
- **Duas perguntas seguidas no gancho.** Se a curva cair entre 3 e 6 s, a segunda pergunta é a suspeita.
- **"Três dão o ponto"** é seco: depende do "precisa de quatro" de 8 s antes e da etiqueta "3 SATÉLITES".
- **Mapa baixado:** quem nunca baixou mapa pode achar que basta desligar o 4G. A etiqueta, a descrição e o
  comentário fixado cuidam disso.

## Pra ouvir depois do `make voice` (skill `fala-elevenlabs`)

- A narração da v2 não tem sigla nem unidade (o "GPS" ficou só no título da tela). `make fala` não troca nada.
- **"30 satélites"** e **"300 quilômetros"**: número inteiro, sem regra (o modelo costuma falar "trinta" e
  "trezentos"); confira ouvindo as cenas 2 e 3.
- **"Ninguém."** sozinho no começo da cena 2: tem que sair seco, com ponto final, não emendado.
- **"Quem conta pra ele onde você tá?"**: confira a subida de pergunta no "tá".

## Publicação

- **Título do YouTube:** Como o GPS do celular funciona sem internet?
- **`thumb_title`:** GPS *não manda nada* pro satélite
- **Descrição:**
  Sem internet, o ponto azul continua andando porque ninguém conta pro celular onde você tá: uns 30 satélites
  transmitem a hora lá de cima, e o celular só escuta e calcula a distância pelo atraso. O mapa tem que estar
  baixado antes, e a primeira posição demora mais (com internet, o celular baixa a posição dos satélites e te acha
  em segundos).

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Hashtags:** #GPS #celular #tecnologia #curiosidades
- **Comentário pra fixar:** Você baixa o mapa antes de viajar?
