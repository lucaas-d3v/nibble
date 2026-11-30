# ep10_bluetooth — Por que o fone bluetooth atrasa o som no jogo

Tema em uma frase: **por que o som do fone atrasa no jogo e no vídeo não?** (11 palavras, mas a pergunta da
pessoa é a curta: "por que o fone atrasa no jogo?").

Resposta do episódio: o som pelo bluetooth chega uns 0,2 s depois (é espremido, mandado pelo ar e aberto de novo
no fone). No vídeo você não percebe porque o app sabe do atraso e segura a imagem pelo mesmo tempo. No jogo a
imagem não pode esperar (o controle ficaria lento), então o som do tiro chega depois. Fone com fio atrasa ~7 ms.

## O que mudou em relação à lista

- Gancho-semente: "Teu fone bluetooth toca o som atrasado." Ficou **"Teu fone bluetooth nunca toca na hora."**
  ("nunca" abre a contradição pro avaliador e continua verdadeiro: até o codec de baixa latência atrasa ~30–40 ms).
- **Quadro 0 trocado do vídeo pro jogo.** A lista sugeria "vídeo no celular com a boca fora de sincronia", mas o
  ponto do episódio é justamente que os apps de vídeo compensam o atraso: mostrar um vídeo dessincronizado como se
  fosse o normal seria enganar. No jogo, o atraso é real e é o que a pessoa sente ("BUM!" na tela, som ainda no
  caminho). O vídeo de boca fora de sincronia aparece na cena 2, com o "sem truque".
- A comparação Android × iOS: os dois informam a latência do fone pros apps (no Android, o relatório de atraso do
  AVDTP chega ao áudio do sistema; no iOS, `outputLatency`), e os players de vídeo usam isso pra atrasar a imagem.
  O vídeo diz "o app de vídeo", sem separar sistema, porque o comportamento é o mesmo.

## Fontes e conferência de cada afirmação

| Frase | Confere? | Fonte / conta |
|---|---|---|
| "Teu fone bluetooth nunca toca na hora." | Sim. SBC (o codec padrão) tem "mais de 100 ms" de atraso, medido entre ~170 e ~250 ms; aptX um pouco menos; aptX Low Latency ~30–40 ms. Com fio: ~7 ms. | [RTINGS, latency](https://www.rtings.com/headphones/learn/research/latency); [RTINGS, SBC vs aptX](https://www.rtings.com/headphones/learn/sbc-aptx-which-bluetooth-codec-is-the-best) |
| "O som chega um quinto de segundo depois." | Sim, como ordem de grandeza: 0,2 s = 200 ms, no meio das medições (SoundGuys mediu ~244–250 ms de média em celulares Android; um fórum da Apple registra AirPods entre 193 e 260 ms). | [SoundGuys](https://soundguys.com/android-bluetooth-latency-22732); [Apple Developer Forums](https://developer.apple.com/forums/thread/679274) |
| "Sem truque, a boca mexe antes da voz." | Sim: player que não compensa (há casos, como o VLC no Android em alguns aparelhos) fica dessincronizado. | [VLC Android, issue 1487](https://code.videolan.org/videolan/vlc-android/-/issues/1487) |
| "Aí o app de vídeo segura a imagem pelo mesmo tempo, e tudo bate." | Sim. Os players usam a latência de saída informada pelo sistema pra decidir quando pintar cada quadro; o Android recebe o atraso do fone pelo AVDTP. | [web.dev, Synchronize audio and video playback](https://web.dev/articles/audio-output-latency); [AOSP, AVDTP delay reports](https://android.googlesource.com/platform/packages/modules/Bluetooth/+/82fc8edc52%5E%21/); [VLC issue](https://code.videolan.org/videolan/vlc-android/-/issues/1487) ("MediaPlayer and ExoPlayer based apps perform A/V sync well") |
| "É o som sendo espremido, mandado pelo ar, e aberto de novo no fone." | Sim, simplificado: codificação (codec), transmissão por rádio e decodificação, mais os buffers do sistema (SoundGuys estima ~100 ms do Android e mais ~100 ms do bluetooth). | [SoundGuys](https://soundguys.com/android-bluetooth-latency-22732) |
| "No jogo a imagem não espera. Por isso o tiro soa atrasado no fone." | Sim. Atrasar a imagem no jogo deixaria o controle atrasado também; o jogo mostra na hora e o som chega depois. | dedução do mecanismo acima |
| "Pra jogar, o fio ainda ganha." | Sim: com fio, ~7 ms no teste da RTINGS. | [RTINGS](https://www.rtings.com/headphones/learn/sbc-aptx-which-bluetooth-codec-is-the-best) |

Simplificações assumidas (pode, não inventa):
- "Um quinto de segundo" é o típico; varia de ~0,1 a ~0,3 s conforme fone, codec e celular.
- "Espremido" = comprimido pelo codec.
- Fones e modos de baixa latência (modo jogo, aptX LL, LE Audio) diminuem o atraso; não cabem no vídeo, vão na descrição.

## Ganchos (0 a 3 por critério)

| # | Alavanca | Frase | Curta | Lacuna | Concreta | Verdade | Imagem | Total |
|---|---|---|---|---|---|---|---|---|
| **1** | Erro comum | **"Teu fone bluetooth nunca toca na hora."** | 3 | 3 | 3 | 3 | 3 | **15** |
| 2 | Erro comum (semente) | "Teu fone bluetooth toca o som atrasado." | 3 | 2 | 3 | 3 | 3 | 14 |
| 3 | Pergunta que incomoda | "Por que o som atrasa no jogo e não no vídeo?" | 1 | 3 | 3 | 3 | 2 | 12 |
| 4 | Número absurdo | "Teu fone ouve tudo um quinto de segundo atrasado." | 2 | 2 | 3 | 3 | 2 | 12 |
| 5 | Consequência visível | "É por isso que o tiro do jogo chega atrasado." | 1 | 2 | 3 | 3 | 3 | 12 |

- O 1 ganhou; o 3 virou a segunda frase ("Então por que o vídeo bate com a boca?"), e o 5 virou o payoff.

`hook.text`: **"Teu fone *toca atrasado*"**. `thumb_title`: **"Teu fone *atrasa* o som"**.
**Teaser: não.** O quadro 0 é o "BUM!" no celular com o fone ainda quieto.

## Quadro 0 e orçamento de abstração

- Quadro 0: celular com o alvo e "BUM!", o fone com estojo ao lado, ainda sem som; título "TEU FONE TOCA
  ATRASADO". Logo em seguida a onda do som sai do celular e chega no fone (0,6 s), que acende.
- Celular ou fone na tela em todas as cenas. A cena 4 (o caminho) é a mais abstrata, mas tem o celular e o fone.
- Cena mais funda (camada 1, o caminho): 4,9 s.
- Re-gancho: "Aí o app de vídeo segura a imagem" em 10,9 s (39%), ênfase em 11,9 s (43%). Ficou um pouco antes da
  faixa de 45–55% porque a voz saiu rápida.
- Ciclo aberto: "Sem truque, a boca mexe antes da voz." em 7,9 s (28%), pago na cena 3 (o truque).

## Encenação (tempos do vídeo, com o áudio real)

| Tempo | Fala | O que muda na tela |
|---|---|---|
| 0,0 | (quadro 0) | celular com o alvo e "BUM!"; fone quieto; título |
| 0,1 | "Teu fone bluetooth nunca toca na hora." | a onda do som sai do celular (0,0 a 0,55); etiqueta "SOM AINDA NO CAMINHO" (0,3); o fone acende (0,6) |
| 2,6 | "Então por que o vídeo bate com a boca?" | a tela troca pra um rosto falando; a boca abre junto com o "OI!" (3,0); rosto do Nibble (3,8) |
| 5,1 | "O som chega *um quinto de segundo* depois." | mergulho pro estúdio; Nibble leva susto; contador 0 → 200 "milissegundos de atraso" (5,8) |
| 7,9 | "Sem truque, a boca mexe antes da voz." | o rosto abre a boca e o "OI!" vem 0,25 s depois (8,5); etiqueta "VOZ DEPOIS DA BOCA" (8,7) |
| 10,8 | "Aí o app de vídeo *segura a imagem*" | bancada; etiqueta "IMAGEM ESPERA 0,2 s" (11,8); boca e "OI!" juntos (12,2) |
| 12,9 | "pelo mesmo tempo, e tudo bate." | plano geral (13,8) |
| 15,4 | "É o som sendo *espremido*," | mergulho pro chip; pacote "SOM" encolhe saindo do celular (15,8 a 16,6); etiqueta "ESPREMIDO" (16,1) |
| 16,8 | "mandado pelo ar," | feixe do celular ao fone (16,6); etiqueta "PELO AR" (16,9) |
| 18,0 | "e aberto de novo no fone." | o fone acende (18,2) |
| 20,2 | "No jogo a imagem não espera." | bancada; Nibble comemora; o "BUM!" no celular (21,0) |
| 22,8 | "Por isso o tiro soa *atrasado* no fone." | a onda chega no fone (21,6); etiqueta "SOM ATRASADO" (23,5); plano geral (24,5) |
| 25,7 | "Pra jogar, o fio ainda ganha." | rosto do Nibble (25,6); contador 200 → 7 "milissegundos com fio" (25,8); chicote de volta pro começo (loop) |

Maior intervalo sem novidade: 2,3 s. Emenda: "...Pra jogar, o fio ainda ganha. / Teu fone bluetooth nunca toca na hora."

## make retention

- Sem áudio: **100/100** (30,0 s).
- Com o áudio real: **100/100**, mas com **23,6 s**: a voz saiu rápida (3,4 palavras/s), abaixo dos 25 s da tarefa.
- Acrescentei conteúdo que vale (o fone "abre o som de novo" na camada 4 e a dica do fio no fim), gerei as duas
  cenas de novo e preenchi o fim com o contador 200 → 7: **100/100** (28,0 s, 3,17 p/s).
- Correções vindas dos stills: contador da cena 2 em cima da legenda e depois da tela (foi pro alto), etiqueta da
  cena 3 tapando a boca do rosto (desceu), etiqueta "SOM ATRASADO" ficando no close do fim (sai antes).

## Riscos

- **A virada da cena 3 ("o app segura a imagem")** é a ideia menos óbvia do vídeo; se a pessoa não pegar, o payoff
  do jogo perde força. O rosto com boca e "OI!" sincronizando de novo é o que segura.
- **"Nunca toca na hora"**: quem tem fone com modo jogo pode comentar que no dele "não atrasa". Atrasa menos.

## Pra ouvir (a voz já foi gerada)

- **"bluetooth"**: "blutufe".
- **"um quinto de segundo"** com ênfase.
- **"espremido"**.

## Publicação

- **Título do YouTube:** Por que o fone bluetooth atrasa o som no jogo?
- **`thumb_title`:** Teu fone *atrasa* o som
- **Descrição:**
  Todo fone bluetooth toca o som uns 0,2 segundo depois: o som é espremido, mandado pelo ar e aberto de novo no
  fone. No vídeo você não percebe porque o app segura a imagem pelo mesmo tempo. No jogo a imagem não pode esperar,
  então o som chega atrasado. Modo jogo e codecs de baixa latência ajudam; fone com fio atrasa quase nada.

  Camada Zero: o que acontece de verdade dentro do computador, do app até o silício. Quem apresenta é o
  Nibble, um tatu-bola que se enrola quando o assunto aperta.
- **Comentário pra fixar:** Tu sente o atraso jogando de fone bluetooth?
