# ep08_pixel — Como a tela do celular faz 16 milhões de cores

Tema em uma frase: **como a tela faz todas as cores?** (6 palavras; todo mundo já viu os pontinhos coloridos
quando cai uma gota d'água na tela).

Resposta do episódio: a tela só tem luzinhas de três cores, vermelho, verde e azul. Nenhuma é amarela: o amarelo
é vermelho e verde acesos juntos, com o azul apagado. Cada luzinha tem 256 níveis de brilho, e 256 × 256 × 256 dá
16.777.216 misturas. Quem faz o amarelo é o olho, somando as duas.

## O que mudou em relação à lista

- **Gancho-semente reescrito.** "Cada pixel da tua tela são três luzes" vale pra LCD (tirinhas vermelha, verde e
  azul em cada pixel), mas "quase todas" as telas OLED de aparelho portátil usam o arranjo PenTile, com dois
  subpixels por pixel em média (um verde e um vermelho ou azul, alternando). Como muito celular médio e caro hoje é
  OLED, a frase seria falsa pra boa parte de quem assiste
  ([Wikipedia, PenTile matrix family](https://en.wikipedia.org/wiki/PenTile_matrix_family);
  [IEEE Spectrum, Displays of a different stripe](https://spectrum.ieee.org/displays-of-a-different-stripe)).
- A versão verdadeira em qualquer tela comum (LCD ou OLED) é a das **três cores**, não a dos três por pixel:
  **"Tua tela faz 16 milhões de cores com três."** (número absurdo).
- Os subpixels do vídeo estão no arranjo "diamante" (o do OLED de celular), e a fala diz "pontinho", sem contar
  quantos por pixel.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Tua tela faz 16 milhões de cores com três." | Sim. Com 8 bits por cor, cada uma tem 256 níveis: 256³ = 16.777.216. As três são vermelho, verde e azul. | [Wikipedia, RGB color model](https://en.wikipedia.org/wiki/RGB_color_model); [Electronics360](https://electronics360.globalspec.com/article/10403/how-your-computer-actually-creates-color) |
| "Chega mais perto: cada pontinho é vermelho, verde ou azul. Nenhum é amarelo." | Sim pras telas de celular, notebook e quase toda TV. Exceções raras: TVs RGBY (com subpixel amarelo, já saíram de linha) e as OLED de TV com subpixel branco. | [Wikipedia, RGBY](https://en.wikipedia.org/wiki/RGBY); [Wikipedia, PenTile](https://en.wikipedia.org/wiki/PenTile_matrix_family) |
| "O amarelo é vermelho e verde acesos juntos. O azul fica apagado." | Sim. Pra um amarelo forte, vermelho e verde abertos e azul fechado. | [Electronics360](https://electronics360.globalspec.com/article/10403/how-your-computer-actually-creates-color); [UNSW, colour mixing](https://animations.physics.unsw.edu.au/jw/light/colour-mixing.htm) |
| "Cada um tem 256 brilhos: dá 16 milhões de misturas." | Sim (conta acima). Muita tela nova tem 10 bits (1024 níveis, ~1 bilhão de cores), mas o conteúdo comum é de 8 bits. | mesmas |
| "A tela só acende vermelho e verde. Quem faz o amarelo é teu olho." | Sim. Não sai luz de comprimento de onda amarelo (~580 nm) da tela; o cérebro lê os cones vermelho e verde estimulados juntos como amarelo. | [UNSW, colour mixing](https://animations.physics.unsw.edu.au/jw/light/colour-mixing.htm) |

Simplificações assumidas (pode, não inventa):
- "Pontinho" = subpixel. O "16 milhões" é o das cores de 8 bits; não falo de 10 bits nem de HDR.
- O arranjo diamante do vídeo é desenhado, não copiado de um aparelho real.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Número absurdo | **"Tua tela faz 16 milhões de cores com três."** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Contradição | "Tua tela não tem nenhuma luz amarela." | 3 | 3 | 3 | 3 | 2 | 14 |
| 3 | Número absurdo (semente) | "Cada pixel da tua tela são três luzes." | 3 | 2 | 3 | 1 | 3 | 12 |
| 4 | Pergunta que incomoda | "De onde a tela tira o amarelo?" | 3 | 3 | 3 | 3 | 2 | 14 |
| 5 | Consequência visível | "É por isso que a gota d'água na tela mostra pontinhos coloridos." | 1 | 2 | 3 | 3 | 2 | 11 |

- O 1 ficou com a fala; o 2 virou o **título na tela**: "Tua tela não tem *amarelo*" (com o sol amarelo bem no
  meio da foto do quadro 0, o título vira uma contradição que dá pra ver).
- O 3 (semente) perde em Verdade (PenTile).
- Contradições da semana até aqui: ep03 e ep05 (o título deste é contradição, a primeira frase não).

`thumb_title`: **"O amarelo da tela *não existe*"**. **Teaser: não.** O quadro 0 é a foto de sol amarelo no celular.

## Quadro 0 e orçamento de abstração

- Quadro 0: celular grande com uma foto de cores puras (céu azul, sol amarelo, morro verde, casinha vermelha);
  título "TUA TELA NÃO TEM AMARELO". O sol amarelo no centro é a contradição na imagem.
- O mergulho da cena 1 pra cena 2 é o "zoom": dali em diante a tela de perto (os subpixels) é a própria tela do
  celular. Cenas 2, 3 e 4 mostram só os subpixels; marquei a 4 como a mais abstrata. Sem duas linhas seguidas
  sem objeto: os subpixels são a tela do celular, e a cena 5 volta pro celular inteiro.
- Cena mais funda (camada 1, o brilho): 4,3 s.
- Re-gancho: "O amarelo é vermelho e verde acesos juntos" em 11,9 s = 43% (responde o "cadê o amarelo").
- Ciclo aberto: "Nenhum é amarelo." em 10,3 s (38%), pago na cena 3 e no payoff.

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular com a foto do sol; título do gancho |
| 0,1 | "Tua tela faz 16 milhões de cores" | a câmera aproxima |
| 2,8 | "*com três*." | pancada na ênfase |
| 3,5 | | etiqueta "AMARELO?" no sol |
| 4,0 | "Então cadê o amarelo?" | rosto do Nibble, pensando (4,4) |
| 6,0 | "Chega mais perto:" | mergulho (o zoom) pros subpixels: a borda do sol (amarelo) e o céu (azul); Nibble aponta |
| 7,3 | "cada pontinho é *vermelho, verde ou azul*." | etiquetas "VERMELHO" (7,5), "VERDE" (8,0), "AZUL" (8,5) |
| 10,3 | "Nenhum é amarelo." | close no Nibble (10,6) |
| 11,9 | "O amarelo é vermelho" | os subpixels começam apagados; os vermelhos acendem (12,4) |
| 13,3 | "e verde *acesos juntos*." | os verdes acendem (13,4); "vermelho + verde = amarelo" se escreve (14,0) |
| 15,3 | "O azul fica apagado." | etiqueta "AZUL APAGADO" (15,4) |
| 17,0 | "Cada um tem 256 brilhos:" | mergulho pro chip; três pixels de perto; o vermelho sobe de brilho e o contador vai de 0 a 255 (17,3) |
| 19,0 | "dá *16 milhões*" | "256 × 256 × 256 = 16.777.216" se escreve (19,2); os pixels trocam de mistura (19,2 / 19,8 / 20,4) |
| 20,1 | "de misturas." | |
| 21,4 | "A tela só acende vermelho e verde." | sobe pra bancada; Nibble comemora; câmera vai pro celular (22,3); etiqueta "VERMELHO + VERDE" no sol (23,1) |
| 24,5 | "Quem faz o amarelo é *teu olho*." | rosto do Nibble (25,3); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,9 s. Emenda: "...é teu olho. / Tua tela faz 16 milhões de cores com três."

## make retention

- Primeira versão: **96/100**. A primeira frase tinha 10 palavras ("com só três").
- Depois: **100/100** (27,3 s). "com só três" virou "*com três*" (9 palavras, e ganhou a ênfase).
- Correções vindas dos stills:
  1. subpixels lavados de branco pelo brilho (o bloom misturava as cores) → cores mais puras e brilho mais baixo;
  2. o contador de "16 milhões" no gancho cobria a foto na tela → saiu (título e fala já dizem);
  3. a conta "vermelho + verde = amarelo" e o contador da cena 1 estavam na faixa da legenda → subiram.

## Depois do `make voice`

- Com o áudio real: **95/100** (29,3 s), ritmo 2,37 palavras/s e um trecho parado de 3,1 s. A voz arrastou nas
  cenas 2 e 3 ("Chega mais perto:" levou 1,6 s; "O azul fica apagado." levou 3 s).
- Enxuguei sem tirar ideia: "De perto, cada pontinho é…", a cena 3 virou uma frase só ("O amarelo é vermelho e
  verde acesos juntos, com o azul apagado."), "256" foi por extenso e saíram pausas marcadas. Resultado:
  **100/100** (25,8 s, 2,80 p/s).
- Tempos da tela ajustados à fala real (verdes acendem no "e verde", "AZUL APAGADO" no "com o azul apagado", a
  conta 256³ no "dá 16 milhões").

## Riscos

- **Cenas 2 a 4 (6 a 21 s)** são todas subpixel: é o trecho mais longe do mundo da pessoa. O mergulho como zoom e
  as etiquetas seguram, mas é onde eu esperaria a queda.
- **"Teu olho"** no payoff é uma virada de ideia (a cor está no olho, não na tela). Se a pessoa não pegar, o loop
  segura pela imagem do sol.

## Pra ouvir depois do `make voice`

- **"16 milhões"**: "dezesseis milhões".
- **"256"** (duas vezes na cena 4): "duzentos e cinquenta e seis".
- **"vermelho, verde ou azul"** com ênfase: confira se a voz não corre a lista.

## Publicação

- **Título do YouTube:** Como a tela do celular faz 16 milhões de cores?
- **`thumb_title`:** O amarelo da tela *não existe*
- **Descrição:**
  A tela só tem luzinhas vermelhas, verdes e azuis. O amarelo que você vê é vermelho e verde acesos juntos; quem
  junta é o teu olho. Com 256 níveis de brilho em cada uma, dá 16.777.216 misturas.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Já viu os pontinhos da tela com uma gota d'água?
