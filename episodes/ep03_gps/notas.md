# ep03_gps — Como o GPS do celular funciona sem internet

Tema em uma frase: **como o GPS te acha sem internet?** (7 palavras; todo mundo já viu o ponto azul andando no
mapa com o 4G caído).

Resposta do episódio: o GPS nunca fala com o satélite. Uns 30 satélites, a 20 mil km, transmitem a hora sem
parar; o celular escuta, vê o atraso com que a hora chega (cada milésimo de segundo são 300 km), e com quatro
satélites acha o ponto e acerta o próprio relógio. Como só escuta, não precisa de internet.

## O que mudou em relação à lista

- Gancho-semente: "O GPS do teu celular nunca manda nada pro satélite." Ficou **"Teu GPS nunca manda nada pro
  satélite."** (7 palavras). Mantive o "GPS" de propósito: "teu celular nunca manda nada pro satélite" seria
  falso em 2026, porque vários celulares já mandam SOS e mensagem por satélite (de outras redes, não do GPS).
  O receptor de GPS, esse, nunca transmite.
- Os três cuidados da lista entraram: só recebe (gancho e payoff), quatro satélites com o quarto acertando o
  relógio (cena 4), e sem internet funciona mas com o mapa baixado (etiqueta "MAPA JÁ BAIXADO" no payoff,
  descrição e comentário fixado). A primeira posição mais lenta sem internet (A-GPS) ficou na descrição:
  não coube no relógio sem tirar uma camada.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu GPS nunca manda nada pro satélite." | Sim. Os satélites são faróis de mão única; o receptor só escuta. "they are simply beacons, like lighthouses, broadcasting one-way reference signals"; "the government operators of GPS cannot locate your phone/device". E: "It does not require the user to transmit any data". | [gps.gov FAQ](https://www.gps.gov/faq); [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System) |
| "A 20 mil quilômetros" | Sim. Órbita de ~20.200 km (a ficha da Wikipedia diz 20.180 km). | [Navipedia, GPS Space Segment](https://gssc.esa.int/navipedia/index.php/GPS_Space_Segment); [ILRS, GPS III](https://ilrs.gsfc.nasa.gov/missions/satellite_missions/current_missions/gps3_general.html); [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System) |
| "uns 30 satélites" | Sim. 31 operacionais em 2023 (gps.gov) e 32 na apresentação de abril de 2026 da CGSIC; o mínimo garantido é 24. | [gps.gov, Space Segment](https://www.gps.gov/systems/gps/space); [CGSIC, abr. 2026 (gps.gov)](https://www.gps.gov/sites/default/files/2026-04/Mediate%2020260421_CGSIC%20MD%2031_FINAL.pdf) |
| "gritam a hora" | Sim (imagem). Cada satélite transmite sem parar a hora do relógio atômico de bordo e a própria órbita (efeméride). "Gritar" é transmitir pra quem estiver embaixo. | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System); [Wikipedia, Assisted GNSS](https://en.wikipedia.org/wiki/Assisted_GNSS) (efeméride e almanaque) |
| "Teu celular precisa ouvir quatro." | Sim. Quatro incógnitas: três coordenadas e o erro do relógio do receptor. | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System); [Penn State GEOG 862, Biases and Solutions](https://www.e-education.psu.edu/geog862/print/l2.html); [Wikipedia, Pseudorange](https://en.wikipedia.org/wiki/Pseudorange) |
| "A hora chega atrasada. E o atraso diz onde você tá" | Sim. A distância sai do tempo de viagem do sinal (pseudodistância = atraso × velocidade da luz). | mesmas |
| "um milésimo, 300 quilômetros" | Sim. Luz: 299.792,458 km/s, então 1 ms = 299,8 km. O atraso real do satélite até você é de ~67 ms (20.200 km ÷ 299.792 km/s) a ~86 ms perto do horizonte; o "0,067 s" da tela é essa conta. | conta própria (velocidade da luz é definição do SI) |
| "Três dão o ponto. O quarto acerta o relógio do celular." | Sim, com a simplificação de sempre: com relógio perfeito, três distâncias bastam (duas soluções, uma delas longe da Terra e descartada); o relógio do celular é de quartzo e erra, e a quarta medida resolve esse erro. | [Penn State GEOG 862](https://www.e-education.psu.edu/geog862/print/l2.html); [Wikipedia, Pseudorange](https://en.wikipedia.org/wiki/Pseudorange) |
| "Ele sabe onde você tá só escutando. Por isso funciona sem internet." | Sim, pro GPS: "operates independently of any telephone or Internet reception". O mapa é outra coisa: precisa estar baixado (etiqueta "MAPA JÁ BAIXADO" na tela). | [Wikipedia, GPS](https://en.wikipedia.org/wiki/Global_Positioning_System); [Google Maps: baixar áreas e navegar off-line](https://support.google.com/maps/answer/6291838?hl=pt-BR) |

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

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Contradição | **"Teu GPS nunca manda nada pro satélite."** | 3 | 3 | 2 | 3 | 3 | **14** |
| 2 | Erro comum | "Teu GPS funciona sem internet." | 3 | 2 | 3 | 2 | 3 | 13 |
| 3 | Pergunta que incomoda | "Sem internet, como o celular sabe onde você tá?" | 2 | 3 | 3 | 3 | 2 | 13 |
| 4 | Número absurdo | "Teu celular te acha ouvindo relógios a 20 mil km." | 1 | 2 | 1 | 3 | 2 | 9 |
| 5 | Consequência visível | "Sem internet, o GPS demora mais pra te achar." | 2 | 2 | 3 | 3 | 1 | 11 |

- O 1 ganhou porque a imagem já mostra o "sem internet" e a fala sobe a aposta: nem com o satélite ele fala.
  Abre a pergunta que a cena 1 faz em seguida ("então como ele sabe onde você tá?").
- O 2 perde em Verdade (o mapa precisa estar baixado; sem isso o ponto anda num fundo cinza) e em Lacuna
  (muita gente já sabe). Virou o **título na tela**, onde a imagem resolve a dúvida.
- O 3 virou a segunda frase. O 4 e o 5 são bons fatos e fracos como primeira frase.

`hook.text`: **"Teu GPS funciona *sem internet*"** (afirma o que a imagem mostra; a fala contradiz uma coisa maior).
`thumb_title`: **"GPS *não manda nada* pro satélite"** (a contradição; thumbnail na cena dos quatro satélites).
**Teaser: não.** O quadro 0 é a cena 1 já em movimento: o celular sem rede, com o ponto andando.

## Quadro 0 e orçamento de abstração

- Quadro 0 (`--stills --at 0`): celular grande na bancada, mapa escuro com rota ciano, alfinete âmbar, ponto
  andando, "SEM INTERNET" em vermelho embaixo e "200 m" em cima; título "TEU GPS FUNCIONA SEM INTERNET" por
  cima. Conferido no tamanho do feed (270×480) e em cinza: lê.
- O celular está na tela em todas as cenas (no céu ele fica pequeno, embaixo dos satélites, recebendo os feixes).
  Nenhuma linha "(abstrato)" na tabela.
- Cena mais funda (camada 1, o relógio): 4,9 s.
- Re-gancho: "E o atraso diz onde você tá" em 14,4 s = 50% do vídeo (volta à pergunta do gancho com o detalhe novo).
- Ciclo aberto: "Teu celular precisa ouvir quatro." em 9,9 s (34%), pago na cena 4 ("o quarto acerta o relógio").

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular grande, ponto andando no mapa, "SEM INTERNET"; título do gancho |
| 0,1 | "Teu GPS *nunca manda nada*" | pancada na ênfase (0,14) |
| 1,5 | | etiqueta "NADA SAI DAQUI" no topo do celular |
| 2,0 | "pro satélite." | |
| 2,6 | | câmera abre: Nibble apontando pro celular |
| 3,3 | "Então como ele sabe" | |
| 4,1 | "onde você tá?" | rosto do Nibble, confuso |
| 6,0 | "A 20 mil quilômetros," | mergulho pro céu, câmera baixa; Nibble leva susto; etiqueta "20.200 KM DE ALTURA" (6,4) |
| 7,4 | "uns 30 satélites" | anéis de sinal descendo do satélite (7,9) |
| 8,5 | "*gritam a hora*." | etiqueta "12:00:00,000" no satélite (8,4) |
| 9,8 | "Teu celular precisa ouvir quatro." | plano geral; mais três satélites aparecem (9,9 / 10,1 / 10,4); quatro feixes descem até o celular (10,2 a 10,7) |
| 12,3 | "A hora chega" | chicote; celular grande: "saiu 12:00:00,000"; pulso de sinal desce do satélite |
| 13,3 | "*atrasada*." | o pulso chega e a tela mostra "chegou 12:00:00,067" em âmbar (13,3); etiqueta "ATRASO: 0,067 s" (13,6) |
| 14,4 | "E o atraso diz onde você tá:" | Nibble em close, pensando (14,8) |
| 16,5 | "um milésimo," | volta pro celular; contador 0 → 300 "km por milésimo de segundo" (16,7) |
| 17,3 | "*300 quilômetros*." | |
| 18,9 | "Três dão o ponto." | mergulho pro chip; três círculos abrem a partir de três satélites no mapa e se cruzam no ponto (19,0 a 20,0); etiquetas "3 SATÉLITES" (19,2) e "VOCÊ" (20,0) |
| 20,6 | "O quarto acerta o" | tela troca: "relógio do celular 12:00:00,003" em vermelho (20,6) |
| 21,9 | "*relógio do celular*." | o relógio acerta: "12:00:00,000" em verde (21,9) |
| 23,8 | "Ele sabe onde você tá *só escutando*." | sobe pra bancada; Nibble comemora (pulos em 24,0 / 24,5 / 25,1) |
| 26,2 | | câmera vai pro celular; o ponto chega no alfinete |
| 26,6 | "Por isso funciona sem internet." | etiqueta "MAPA JÁ BAIXADO" (27,0); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,0 s. Emenda: "...Por isso funciona sem internet. / Teu GPS nunca manda nada pro satélite."

## make retention

- Primeira versão: **100/100** (29,4 s estimados, sem áudio).
- Depois das correções: **100/100** (29,0 s). A cena 4 tinha 12 palavras (5,2 s, acima do limite de 5 s da
  cena mais funda); "Três satélites dão o ponto" virou "Três dão o ponto", com a etiqueta "3 SATÉLITES" na tela.
- As correções vieram dos stills:
  1. **quadro 0 sem o celular:** com `loop`, o motor começava o vídeo no meio do chicote de entrada, e o
     primeiro quadro era a parede borrada. Mudei o motor: o quadro 0 entra parado (o chicote do loop fica só
     na saída da última cena). Isso também explica parte do quadro 0 do ep02 (o teaser entrava em chicote).
  2. garra do Nibble entrando borrada no canto dos planos fechados (cenas 1, 4 e 5) → Nibble mais pra esquerda;
  3. contador "km de altura" em cima do satélite → virou etiqueta presa no satélite;
  4. etiqueta "ATRASO = DISTÂNCIA" cobrindo os horários na tela → "ATRASO: 0,067 s" ao lado da linha âmbar,
     e o plano geral virou um close do Nibble no re-gancho;
  5. troca de tela sincronizada com a ênfase ("atrasada", "relógio do celular").

## Depois do `make voice`

- Com o áudio real: **96/100** (27,7 s), ritmo 2,69 palavras/s, logo abaixo do mínimo de 2,7. A cena 3 era a mais
  lenta (2,36 p/s: "300 quilômetros" falado por extenso e duas pausas marcadas).
- Tirei as duas pausas marcadas da cena 3 (o ponto final e os dois-pontos já dão o respiro da voz), sem acelerar a
  voz: **100/100** (27,3 s, 2,72 p/s).
- Tempos da tela ajustados à fala real: rosto do Nibble na pergunta (3,45 s), anéis de sinal no "gritam a hora"
  (2,2 s da cena 2), a hora atrasada aparece no "atrasada" (0,75 s da cena 3), close do Nibble no "e o atraso diz
  onde você tá" (1,75 s), relógio verde no "relógio do celular" (2,75 s da cena 4).

## Riscos

- **Cena 3 (12 a 19 s)** é a mais abstrata (atraso → distância). Tem o celular o tempo todo e o Nibble falando
  pra câmera no meio; é onde eu esperaria a queda, se houver.
- **"Três dão o ponto"** é seco: depende do "precisa ouvir quatro" de 9 s antes e da etiqueta "3 SATÉLITES".
- **Payoff de nicho no detalhe:** quem nunca baixou mapa pode achar que é só desligar o 4G. A etiqueta
  e o comentário fixado cuidam disso.

## Pra ouvir depois do `make voice`

- **"GPS"** (cenas 1): tem que sair "gê pê ésse". Se a voz ler em inglês ("dji pi és"), troque por
  "gê pê esse" na narração (a legenda fica por extenso) ou por "o GPS do celular" se ajudar.
- **"20 mil quilômetros"**, **"30 satélites"** e **"300 quilômetros"**: escrevi em número; confira se sai
  "vinte mil", "trinta" e "trezentos".
- **"tá"** no fim da pergunta da cena 1 ("onde você tá?"): confira a entonação de pergunta.

## Publicação

- **Título do YouTube:** Como o GPS do celular funciona sem internet?
- **`thumb_title`:** GPS *não manda nada* pro satélite
- **Descrição:**
  O GPS do teu celular nunca manda nada pro satélite: ele só escuta a hora que uns 30 satélites transmitem
  lá de cima e calcula a distância pelo atraso. Sem internet funciona, mas o mapa tem que estar baixado antes,
  e a primeira posição demora mais (com internet, o celular baixa a posição dos satélites e acha você em segundos).

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Você baixa o mapa antes de viajar?
