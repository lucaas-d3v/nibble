# ep06_armazenamento — Por que o HD de 1 TB aparece com 931 GB

Tema em uma frase: **cadê os gigas que sumiram do meu HD?** (8 palavras; quem já ligou um HD de 1 tera no
Windows viu "931 GB").

Resposta do episódio: ninguém levou nada. Na caixa (e no celular), 1 giga é 1 bilhão de bytes. O Windows conta
de 1024 em 1024, e o giga dele tem 1.073.741.824 bytes, 7% a mais. Os mesmos ~1 trilhão de bytes, divididos por
um giga maior, dão 931. Os 69 tão lá, medidos com outra régua.

## O que mudou em relação à lista (e por quê)

- **Objeto trocado: do celular de 128 GB pro HD externo de 1 TB no Windows.** O cuidado da lista era conferir o
  que iPhone e Android mostram hoje. Os dois já usam o giga decimal, igual ao da caixa:
  - Apple: o iOS 10 e anteriores mostravam a capacidade em binário; os atuais usam 1 GB = 1 bilhão de bytes
    ([Apple, How storage capacity is measured](https://support.apple.com/102119)).
  - Android: desde o Android 8 (O), `Formatter.formatFileSize` usa unidades do SI (kB = 1000 bytes), e o app de
    Configurações tem a própria cópia com 1000 ([Android Developers, Formatter](https://developer.android.com/reference/android/text/format/Formatter);
    [AOSP Settings, FileSizeFormatter](https://git.replicant.us/replicant-next/packages_apps_Settings/plain/src/com/android/settings/utils/FileSizeFormatter.java)).
  - Então, no celular, o que falta dos 128 é o sistema, não a régua. O binário só aparece no PC (Windows), como
    a lista previa.
- **Por que HD e não pendrive:** pendrive de 128 GB deveria dar 119 GB no Windows, mas muitos aparecem com
  114–115 GB, porque têm menos bytes que o rótulo (um SanDisk de 128 medido: 123.014.742.016 bytes). Aí a
  conta não fecha e o vídeo ficaria meio certo. HD (e SSD) segue o padrão IDEMA de contagem de setores: o de
  1 TB tem 1.000.204.886.016 bytes e o Windows mostra 931 GB, todo HD de 1 TB, sem exceção conhecida.
  ([SanDisk forum, 114 GB](https://forums.sandisk.com/t/128gb-thumb-drive-only-shows-114gb-is-that-correct/244372);
  [Tom's Hardware, 128 GB → 119 GB](https://forums.tomshardware.com/threads/my-128gb-ssd-showed-119gb-why.1940249/page-2))
- Gancho-semente ("Teu celular de 128 GB não tem 128 GB") virou **"Teu HD de 1 tera aparece com 931 gigas.
  Sumiram 69. Quem levou?"** (número absurdo, sem contradição: a semana tem só 2 até aqui).

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu HD de 1 tera aparece com 931 gigas." | Sim. 1.000.204.886.016 bytes ÷ 1.073.741.824 = 931,5; o Windows arredonda pra 931 GB. | padrão IDEMA (LBA = 97.696.368 + 1.953.504 × (GB − 50)) × 512 bytes; [Puget Systems, Disk Space Discrepancy](https://www.pugetsystems.com/support/guides/disk-space-discrepancy-2285/) |
| "Sumiram 69." | Sim: 1000 − 931 = 69 (no rótulo, 1 TB = 1000 GB). | conta própria |
| "Na caixa, um giga é um bilhão de bytes." | Sim. É a nota de rodapé de todo fabricante ("1 GB = 1 billion bytes"). | [Apple](https://support.apple.com/102119); [Verbatim, capacity](https://www.verbatim-europe.com/en/article/capacity) |
| "Já o Windows conta de 1024 em 1024: o giga dele é 7% maior." | Sim. No Windows, 1 GB = 1024³ = 1.073.741.824 bytes; 1.073.741.824 ÷ 1.000.000.000 = 1,074. | [Tom's Hardware](https://forums.tomshardware.com/threads/my-128gb-ssd-showed-119gb-why.1940249/page-2); [ScienceABC](https://www.scienceabc.com/innovation/why-do-hard-drivesusb-drives-show-less-space-than-advertised-when-plugged-in) |
| "Mil bilhões de bytes, em giga maior, dão só 931." | Sim (conta acima). | conta própria |
| "Ninguém levou nada: os 69 gigas tão lá, medidos com outra régua." | Sim pro HD: todos os bytes do rótulo estão lá. O sistema de arquivos ocupa um pouco ao formatar, mas é MB, não GB. | mesmas |

Simplificações assumidas (pode, não inventa):
- "Windows" e não "o PC": o Mac usa o giga decimal desde 2009 e mostraria "1 TB". Falar "o PC" seria errado pra quem usa Mac.
- O "giga do Windows" tem nome oficial (gibibyte, GiB); o vídeo não entra nisso.
- "No celular também" (giga da caixa no celular) saiu da narração pra caber o re-gancho no meio; ficou na descrição.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Número absurdo | **"Teu HD de 1 tera aparece com 931 gigas."** | 2 | 3 | 3 | 3 | 3 | **14** |
| 2 | Erro comum | "Ninguém roubou 69 gigas do teu HD." | 3 | 3 | 3 | 3 | 2 | 14 |
| 3 | Pergunta que incomoda | "Cadê os 69 gigas do teu HD?" | 3 | 3 | 3 | 3 | 2 | 14 |
| 4 | Contradição (semente) | "Teu celular de 128 GB não tem 128 GB." | 2 | 3 | 3 | 1 | 2 | 11 |
| 5 | Consequência visível | "É por isso que teu pendrive de 128 mostra 119." | 1 | 2 | 3 | 1 | 2 | 9 |

- Empate de 14 entre os três primeiros. O 1 ficou com a fala porque descreve o quadro 0 com os dois números
  ("1 TB" no HD, "931 GB" na tela); o 3 virou o **título na tela**, e o 2 virou o payoff ("Ninguém levou nada").
- O 4 e o 5 perdem em Verdade (ver "O que mudou").

`hook.text`: **"Cadê os *69 gigas* do teu HD?"**. `thumb_title`: **"Sumiram *69 GB* do teu HD"**.
**Teaser: não.** O quadro 0 é a cena 1 já em movimento: o HD flutuando com o LED piscando.

## Quadro 0 e orçamento de abstração

- Quadro 0: monitor com "HD externo (E:) 931 GB" e "1.000.204.886.016 bytes", o HD com "1 TB" ao lado;
  título "CADÊ OS 69 GIGAS DO TEU HD?". Na primeira versão o HD tapava o "931"; o número foi pra esquerda e o HD
  pra direita.
- O HD (ou o monitor com ele) está na tela em todas as cenas. Nenhuma linha "(abstrato)".
- Cena mais funda (camada 1, a conta): 4,5 s.
- Re-gancho: "o giga dele é 7% maior" em 14,6 s = 54% (é o motivo dos 69 sumidos).
- Ciclo aberto: "Guarda esse número." em 9,4 s (35%), pago na conta da cena 4.

## Encenação (tempos do vídeo, estimados sem áudio)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | monitor com "931 GB", HD "1 TB" flutuando, LED piscando; título do gancho |
| 0,1 | "Teu HD de 1 tera aparece" | etiqueta "NA CAIXA" no HD (0,9) |
| 1,9 | "com *931 gigas*." | pancada na ênfase |
| 3,5 | "Sumiram 69." | contador 0 → 69 "gigas sumidos" (3,6) |
| 4,7 | "Quem levou?" | rosto do Nibble, desconfiado |
| 6,0 | "Na caixa, *um giga*" | mergulho pro estúdio; HD grande flutuando; Nibble aponta; contador 0 → 1.000.000.000 "bytes num giga da caixa" (6,9) |
| 7,5 | "é um bilhão de bytes." | |
| 9,4 | "Guarda esse número." | close no Nibble (9,6) |
| 11,2 | "Já o Windows conta" | bancada, câmera na tela: "1 giga no Windows / 1024 × 1024 × 1024" |
| 12,9 | "de *1024 em 1024*:" | a tela troca pra "1.073.741.824 bytes" em âmbar (13,3) |
| 14,6 | "o giga dele é *7% maior*." | plano geral (14,7); etiqueta "7% MAIOR" (15,7) |
| 17,0 | "Mil bilhões de bytes," | mergulho pro chip; a conta se escreve: "1.000.204.886.016 ÷ 1.073.741.824" (17,3) |
| 18,9 | "em giga maior," | |
| 20,2 | "dão só *931*." | contador 0 → 931 "gigas no Windows" (20,1) |
| 21,5 | "Ninguém levou nada:" | sobe pra bancada; Nibble comemora |
| 23,1 | "os 69 gigas tão lá," | câmera volta pro monitor com o HD (23,9) |
| 24,7 | "medidos com *outra régua*." | etiqueta "OS MESMOS BYTES" no HD (24,5); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,8 s. Emenda: "...medidos com outra régua. / Teu HD de 1 tera aparece com 931 gigas."

## make retention

- Primeira versão: **100/100** (26,1 s), mas o re-gancho caía em 56% e "No celular também" ocupava 1,5 s.
- Depois: **100/100** (26,8 s). Saiu "No celular também", entrou "7% maior" (re-gancho em 54%) e "Guarda esse
  número." (ciclo aberto em 35%).
- Correções vindas dos stills:
  1. o HD tapava o "931" no quadro 0 → a janela ganhou `icon: false` (número encostado à esquerda) e o HD foi pra direita;
  2. etiqueta "NO PC" em cima do número → saiu (o número e a pílula já dizem);
  3. contador da cena 2 em cima do HD → desceu pra direita.

## Depois do `make voice`

- Com o áudio real: **96/100** (28,5 s), ritmo 2,37 palavras/s. O avaliador conta palavra escrita, e o roteiro tem
  muito número em algarismo ("931" vira "novecentos e trinta e um" na voz).
- Escrevi por extenso os números que ficam legíveis na legenda ("sessenta e nove", "sete por cento", e o
  "novecentos e trinta e um" da cena 4, onde o contador grande mostra 931) e tirei as pausas marcadas de vírgula e
  de dois-pontos das cenas 3 a 5. O "931" da primeira frase e o "1024 em 1024" ficaram em algarismo. Resultado:
  **100/100** (28,1 s, 2,78 p/s).
- Tempos da tela ajustados à fala real.

## Riscos

- **Pra quem usa Mac**, o vídeo não acontece ("aqui aparece 1 TB"). É minoria no Brasil e a fala diz "Windows".
- **Cena 4 (a conta)** é número puro: 4,5 s com a divisão escrita e o contador. É a mais abstrata.
- **"1024 em 1024"** é comprido de falar ("mil e vinte e quatro em mil e vinte e quatro"). Se a voz atropelar,
  troque a frase por "Já o Windows conta em 1024".

## Pra ouvir depois do `make voice`

- **"1 tera"**: "um tera". **"931"**: "novecentos e trinta e um". **"69"**: "sessenta e nove".
- **"1024 em 1024"**: ver Riscos.
- **"7%"**: "sete por cento".
- **"HD"**: "agá dê".

## Publicação

- **Título do YouTube:** Por que o HD de 1 TB aparece com 931 GB?
- **`thumb_title`:** Sumiram *69 GB* do teu HD
- **Descrição:**
  Na caixa (e no celular), 1 giga é 1 bilhão de bytes. O Windows conta de 1024 em 1024, e o giga dele é 7% maior:
  o mesmo trilhão de bytes vira 931 GB. Pendrive às vezes mostra ainda menos (114 em vez de 119 no de 128) porque
  vem com menos bytes que o rótulo; aí já é coisa do fabricante.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Quanto aparece no teu HD ou pendrive?
